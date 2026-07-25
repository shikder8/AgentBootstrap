import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

const ignoredDirectories = new Set([
  '.git',
  '.agent-bootstrap',
  'node_modules',
  'dist',
  'build',
  'coverage',
]);
const secretNames = /(^|\/)\.?env(?:\.|$)|id_rsa|credential|secret|\.pem$/i;
const stackMarkers: Record<string, string> = {
  'package.json': 'Node.js / JavaScript or TypeScript',
  'pyproject.toml': 'Python',
  'requirements.txt': 'Python',
  'go.mod': 'Go',
  'Cargo.toml': 'Rust',
  'pom.xml': 'Java',
  'composer.json': 'PHP',
};

export type RepositoryAssessment = {
  filesScanned: number;
  ignoredSecrets: number;
  stackSignals: string[];
  documentation: string[];
};

export async function assessRepository(root: string): Promise<RepositoryAssessment> {
  const assessment: RepositoryAssessment = {
    filesScanned: 0,
    ignoredSecrets: 0,
    stackSignals: [],
    documentation: [],
  };

  async function walk(directory: string, relative = ''): Promise<void> {
    const entries = await readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      const entryRelative = relative ? `${relative}/${entry.name}` : entry.name;
      if (secretNames.test(entryRelative)) {
        assessment.ignoredSecrets += 1;
        continue;
      }
      if (entry.isDirectory()) {
        if (!ignoredDirectories.has(entry.name))
          await walk(join(directory, entry.name), entryRelative);
        continue;
      }
      if (!entry.isFile()) continue;
      assessment.filesScanned += 1;
      const stack = stackMarkers[entry.name];
      if (stack && !assessment.stackSignals.includes(stack)) assessment.stackSignals.push(stack);
      if (/^(readme|contributing|architecture|adr).*\.md$/i.test(entry.name)) {
        assessment.documentation.push(entryRelative);
      }
    }
  }

  await walk(root);
  return assessment;
}

export function assessmentMarkdown(assessment: RepositoryAssessment): string {
  const stacks = assessment.stackSignals.length
    ? assessment.stackSignals.join(', ')
    : 'No stack markers found';
  const docs = assessment.documentation.length
    ? assessment.documentation.map((doc) => `- ${doc}`).join('\n')
    : '- No common documentation files found';
  return `# Read-only Repository Assessment\n\n- Files scanned: ${assessment.filesScanned}\n- Potential secret files skipped: ${assessment.ignoredSecrets}\n- Stack signals: ${stacks}\n\n## Documentation found\n\n${docs}\n\n## Next step\n\nReview this assessment and explicitly approve any proposed AgentBootstrap setup before writing project files.\n`;
}
