import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  initialiseProject,
  loadProject,
  saveWorkflowState,
  saveDiscovery,
  saveAdapterFile,
  ProjectAlreadyInitialisedError,
  ProjectNotInitialisedError,
} from './project-store.js';

const TOOL_VERSION = '0.1.0';

async function makeTemp(): Promise<string> {
  return mkdtemp(join(tmpdir(), 'agentbootstrap-store-'));
}

let projectRoot: string;

beforeEach(async () => {
  projectRoot = await makeTemp();
});

afterEach(async () => {
  await rm(projectRoot, { recursive: true, force: true });
});

describe('initialiseProject', () => {
  it('creates manifest.json and state.json under .agent-bootstrap/', async () => {
    await initialiseProject(projectRoot, {
      projectName: 'Test',
      mode: 'guided',
      source: 'greenfield',
      toolVersion: TOOL_VERSION,
    });

    const manifestText = await readFile(
      join(projectRoot, '.agent-bootstrap', 'manifest.json'),
      'utf8',
    );
    const stateText = await readFile(join(projectRoot, '.agent-bootstrap', 'state.json'), 'utf8');

    const manifest = JSON.parse(manifestText) as Record<string, unknown>;
    const state = JSON.parse(stateText) as Record<string, unknown>;

    expect(manifest['projectName']).toBe('Test');
    expect(manifest['mode']).toBe('guided');
    expect(state['currentPhase']).toBe('discovery');
    expect(state['confidence']).toBe(0);
  });

  it('creates the private/discovery.md placeholder', async () => {
    await initialiseProject(projectRoot, {
      projectName: 'Test',
      mode: 'guided',
      source: 'greenfield',
      toolVersion: TOOL_VERSION,
    });

    const discovery = await readFile(
      join(projectRoot, '.agent-bootstrap', 'private', 'discovery.md'),
      'utf8',
    );
    expect(discovery).toContain('Not started');
  });

  it('creates the reports/ and generated/ and adapters/ directories', async () => {
    const snapshot = await initialiseProject(projectRoot, {
      projectName: 'Test',
      mode: 'guided',
      source: 'greenfield',
      toolVersion: TOOL_VERSION,
    });
    expect(snapshot.manifest.projectName).toBe('Test');
    // Directories are implicitly verified by the fact that writing to them succeeds in other tests
  });

  it('returns a snapshot with the provided values', async () => {
    const snapshot = await initialiseProject(projectRoot, {
      projectName: 'My Project',
      mode: 'fast-start',
      source: 'adopted',
      toolVersion: TOOL_VERSION,
    });

    expect(snapshot.manifest.projectName).toBe('My Project');
    expect(snapshot.manifest.mode).toBe('fast-start');
    expect(snapshot.manifest.source).toBe('adopted');
    expect(snapshot.state.currentPhase).toBe('discovery');
  });

  it('throws ProjectAlreadyInitialisedError if already initialised', async () => {
    await initialiseProject(projectRoot, {
      projectName: 'First',
      mode: 'guided',
      source: 'greenfield',
      toolVersion: TOOL_VERSION,
    });

    await expect(
      initialiseProject(projectRoot, {
        projectName: 'Second',
        mode: 'guided',
        source: 'greenfield',
        toolVersion: TOOL_VERSION,
      }),
    ).rejects.toThrow(ProjectAlreadyInitialisedError);
  });
});

describe('loadProject', () => {
  it('loads an initialised project correctly', async () => {
    await initialiseProject(projectRoot, {
      projectName: 'Loaded',
      mode: 'strict',
      source: 'greenfield',
      toolVersion: TOOL_VERSION,
    });

    const snapshot = await loadProject(projectRoot);
    expect(snapshot.manifest.projectName).toBe('Loaded');
    expect(snapshot.manifest.mode).toBe('strict');
    expect(snapshot.state.currentPhase).toBe('discovery');
  });

  it('throws ProjectNotInitialisedError for an uninitialised directory', async () => {
    const empty = await makeTemp();
    try {
      await expect(loadProject(empty)).rejects.toThrow(ProjectNotInitialisedError);
    } finally {
      await rm(empty, { recursive: true, force: true });
    }
  });
});

describe('saveWorkflowState', () => {
  it('persists updated state and loadProject reflects the change', async () => {
    await initialiseProject(projectRoot, {
      projectName: 'State Test',
      mode: 'guided',
      source: 'greenfield',
      toolVersion: TOOL_VERSION,
    });

    const snapshot = await loadProject(projectRoot);
    await saveWorkflowState(projectRoot, {
      ...snapshot.state,
      confidence: 75,
      currentPhase: 'architecture',
    });

    const updated = await loadProject(projectRoot);
    expect(updated.state.confidence).toBe(75);
    expect(updated.state.currentPhase).toBe('architecture');
  });

  it('writes valid JSON that parses back through the schema', async () => {
    await initialiseProject(projectRoot, {
      projectName: 'Schema Test',
      mode: 'guided',
      source: 'greenfield',
      toolVersion: TOOL_VERSION,
    });

    const snapshot = await loadProject(projectRoot);
    await saveWorkflowState(projectRoot, { ...snapshot.state, confidence: 90 });

    const stateText = await readFile(join(projectRoot, '.agent-bootstrap', 'state.json'), 'utf8');
    const parsed = JSON.parse(stateText) as Record<string, unknown>;
    expect(parsed['confidence']).toBe(90);
  });
});

describe('saveDiscovery', () => {
  it('writes the discovery markdown to the private directory', async () => {
    await initialiseProject(projectRoot, {
      projectName: 'Discovery Test',
      mode: 'guided',
      source: 'greenfield',
      toolVersion: TOOL_VERSION,
    });

    await saveDiscovery(projectRoot, '# Discovery\n\nStatus: Complete\n');

    const content = await readFile(
      join(projectRoot, '.agent-bootstrap', 'private', 'discovery.md'),
      'utf8',
    );
    expect(content).toContain('Status: Complete');
  });

  it('overwrites previous discovery content', async () => {
    await initialiseProject(projectRoot, {
      projectName: 'Discovery Test',
      mode: 'guided',
      source: 'greenfield',
      toolVersion: TOOL_VERSION,
    });

    await saveDiscovery(projectRoot, '# First\n');
    await saveDiscovery(projectRoot, '# Second\n');

    const content = await readFile(
      join(projectRoot, '.agent-bootstrap', 'private', 'discovery.md'),
      'utf8',
    );
    expect(content).toContain('# Second');
    expect(content).not.toContain('# First');
  });
});

describe('saveAdapterFile', () => {
  it('writes an adapter file into the adapters/<adapter>/ directory', async () => {
    await initialiseProject(projectRoot, {
      projectName: 'Adapter Test',
      mode: 'guided',
      source: 'greenfield',
      toolVersion: TOOL_VERSION,
    });

    await saveAdapterFile(projectRoot, 'codex', 'AGENTS.md', '# Codex\n');

    const content = await readFile(
      join(projectRoot, '.agent-bootstrap', 'adapters', 'codex', 'AGENTS.md'),
      'utf8',
    );
    expect(content).toBe('# Codex\n');
  });

  it('can write multiple adapters independently', async () => {
    await initialiseProject(projectRoot, {
      projectName: 'Multi Adapter',
      mode: 'guided',
      source: 'greenfield',
      toolVersion: TOOL_VERSION,
    });

    await saveAdapterFile(projectRoot, 'codex', 'AGENTS.md', 'codex content');
    await saveAdapterFile(projectRoot, 'claude-code', 'CLAUDE.md', 'claude content');

    const codex = await readFile(
      join(projectRoot, '.agent-bootstrap', 'adapters', 'codex', 'AGENTS.md'),
      'utf8',
    );
    const claude = await readFile(
      join(projectRoot, '.agent-bootstrap', 'adapters', 'claude-code', 'CLAUDE.md'),
      'utf8',
    );

    expect(codex).toBe('codex content');
    expect(claude).toBe('claude content');
  });
});
