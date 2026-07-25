import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { assessRepository, assessmentMarkdown } from './repository-assessment.js';

let fixtureRoot: string;

beforeAll(async () => {
  fixtureRoot = await mkdtemp(join(tmpdir(), 'agentbootstrap-assess-'));

  // Markdown docs
  await writeFile(join(fixtureRoot, 'README.md'), '# My Repo\n');
  await writeFile(join(fixtureRoot, 'CONTRIBUTING.md'), '# Contributing\n');

  // Stack markers
  await writeFile(join(fixtureRoot, 'package.json'), '{}');
  await writeFile(join(fixtureRoot, 'go.mod'), 'module example.com/app\n');

  // Secret files — should be skipped
  await writeFile(join(fixtureRoot, '.env'), 'SECRET=value\n');
  await writeFile(join(fixtureRoot, '.env.local'), 'KEY=val\n');
  await writeFile(join(fixtureRoot, 'id_rsa'), 'fake key\n');

  // Ignored directories — should not be scanned
  await mkdir(join(fixtureRoot, 'node_modules', 'some-pkg'), { recursive: true });
  await writeFile(join(fixtureRoot, 'node_modules', 'some-pkg', 'index.js'), 'module.exports={}');

  await mkdir(join(fixtureRoot, '.git'), { recursive: true });
  await writeFile(join(fixtureRoot, '.git', 'config'), '[core]\n\trepositoryformatversion=0\n');

  // A subdirectory with a normal file
  await mkdir(join(fixtureRoot, 'src'), { recursive: true });
  await writeFile(join(fixtureRoot, 'src', 'index.ts'), 'export {};\n');
});

afterAll(async () => {
  await rm(fixtureRoot, { recursive: true, force: true });
});

describe('assessRepository', () => {
  it('counts scanned files, excluding secrets and ignored directories', async () => {
    const result = await assessRepository(fixtureRoot);
    // Expected: README.md, CONTRIBUTING.md, package.json, go.mod, src/index.ts = 5
    expect(result.filesScanned).toBe(5);
  });

  it('counts skipped secret files', async () => {
    const result = await assessRepository(fixtureRoot);
    // .env, .env.local, id_rsa = 3
    expect(result.ignoredSecrets).toBe(3);
  });

  it('detects stack signals from marker files', async () => {
    const result = await assessRepository(fixtureRoot);
    expect(result.stackSignals).toContain('Node.js / JavaScript or TypeScript');
    expect(result.stackSignals).toContain('Go');
  });

  it('does not include non-stack files as stack signals', async () => {
    const result = await assessRepository(fixtureRoot);
    expect(result.stackSignals).not.toContain('src/index.ts');
  });

  it('finds documentation markdown files', async () => {
    const result = await assessRepository(fixtureRoot);
    expect(result.documentation).toContain('README.md');
    expect(result.documentation).toContain('CONTRIBUTING.md');
  });

  it('does not include non-doc markdown files in documentation list', async () => {
    const result = await assessRepository(fixtureRoot);
    // src/index.ts is not a doc
    expect(result.documentation).not.toContain('src/index.ts');
  });

  it('does not scan node_modules', async () => {
    const result = await assessRepository(fixtureRoot);
    // node_modules/some-pkg/index.js should not be counted
    const hasNodeModules = result.stackSignals.some((s) => s.includes('node_modules'));
    expect(hasNodeModules).toBe(false);
  });

  it('does not scan .git directory', async () => {
    const result = await assessRepository(fixtureRoot);
    expect(result.documentation).not.toContain('.git/config');
  });
});

describe('assessmentMarkdown', () => {
  it('produces a markdown report with expected sections', async () => {
    const assessment = await assessRepository(fixtureRoot);
    const md = assessmentMarkdown(assessment);
    expect(md).toContain('# Read-only Repository Assessment');
    expect(md).toContain('Files scanned:');
    expect(md).toContain('Potential secret files skipped:');
    expect(md).toContain('Stack signals:');
    expect(md).toContain('## Documentation found');
    expect(md).toContain('## Next step');
  });

  it('lists detected stack signals', async () => {
    const assessment = await assessRepository(fixtureRoot);
    const md = assessmentMarkdown(assessment);
    expect(md).toContain('Node.js / JavaScript or TypeScript');
  });

  it('lists documentation files as bullet points', async () => {
    const assessment = await assessRepository(fixtureRoot);
    const md = assessmentMarkdown(assessment);
    expect(md).toContain('- README.md');
  });

  it('shows fallback message when no stack markers found', () => {
    const md = assessmentMarkdown({
      filesScanned: 1,
      ignoredSecrets: 0,
      stackSignals: [],
      documentation: [],
    });
    expect(md).toContain('No stack markers found');
  });

  it('shows fallback message when no documentation files found', () => {
    const md = assessmentMarkdown({
      filesScanned: 1,
      ignoredSecrets: 0,
      stackSignals: [],
      documentation: [],
    });
    expect(md).toContain('No common documentation files found');
  });
});
