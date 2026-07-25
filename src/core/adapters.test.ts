import { describe, it, expect } from 'vitest';
import { adapterFiles } from './adapters.js';
import type { ProjectSnapshot } from './project-store.js';

const snapshot: ProjectSnapshot = {
  manifest: {
    schemaVersion: '1.0.0',
    toolVersion: '0.1.0',
    projectId: '00000000-0000-0000-0000-000000000000',
    projectName: 'My App',
    mode: 'guided',
    source: 'greenfield',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    gitExport: { enabled: false },
  },
  state: {
    currentPhase: 'discovery',
    confidence: 0,
    approvals: [],
    artifacts: [],
    assumptions: [],
    risks: [],
    migration: {},
  },
};

describe('adapterFiles', () => {
  it('returns three adapter packs: codex, claude-code, generic', () => {
    const files = adapterFiles(snapshot);
    expect(Object.keys(files)).toEqual(expect.arrayContaining(['codex', 'claude-code', 'generic']));
  });

  it('codex pack contains AGENTS.md', () => {
    const files = adapterFiles(snapshot);
    expect(files['codex']).toHaveProperty('AGENTS.md');
  });

  it('claude-code pack contains CLAUDE.md', () => {
    const files = adapterFiles(snapshot);
    expect(files['claude-code']).toHaveProperty('CLAUDE.md');
  });

  it('generic pack contains AGENTS.md', () => {
    const files = adapterFiles(snapshot);
    expect(files['generic']).toHaveProperty('AGENTS.md');
  });

  it('adapter content includes the project name', () => {
    const files = adapterFiles(snapshot);
    expect(files['codex']!['AGENTS.md']).toContain('My App');
  });

  it('adapter content includes the current workflow mode', () => {
    const files = adapterFiles(snapshot);
    expect(files['codex']!['AGENTS.md']).toContain('guided');
  });

  it('adapter content includes the current phase', () => {
    const files = adapterFiles(snapshot);
    expect(files['codex']!['AGENTS.md']).toContain('discovery');
  });

  it('adapter content warns against committing private data', () => {
    const files = adapterFiles(snapshot);
    const content = files['codex']!['AGENTS.md']!;
    expect(content).toContain('.agent-bootstrap/');
  });

  it('produces different content for each adapter', () => {
    const files = adapterFiles(snapshot);
    expect(files['codex']!['AGENTS.md']).not.toBe(files['claude-code']!['CLAUDE.md']);
    expect(files['codex']!['AGENTS.md']).not.toBe(files['generic']!['AGENTS.md']);
  });

  it('snapshot: codex AGENTS.md content', () => {
    const content = adapterFiles(snapshot)['codex']!['AGENTS.md']!;
    expect(content).toMatchSnapshot();
  });

  it('snapshot: claude-code CLAUDE.md content', () => {
    const content = adapterFiles(snapshot)['claude-code']!['CLAUDE.md']!;
    expect(content).toMatchSnapshot();
  });

  it('snapshot: generic AGENTS.md content', () => {
    const content = adapterFiles(snapshot)['generic']!['AGENTS.md']!;
    expect(content).toMatchSnapshot();
  });
});
