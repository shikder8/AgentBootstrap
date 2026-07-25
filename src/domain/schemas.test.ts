import { describe, it, expect } from 'vitest';
import {
  ProjectManifestSchema,
  WorkflowStateSchema,
  ArtifactMetadataSchema,
  ProjectModeSchema,
  ProjectSourceSchema,
  WorkflowPhaseSchema,
} from './schemas.js';

const baseManifest = {
  schemaVersion: '1.0.0',
  toolVersion: '0.1.0',
  projectId: '00000000-0000-0000-0000-000000000000',
  projectName: 'Test Project',
  mode: 'guided',
  source: 'greenfield',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  gitExport: { enabled: false },
} as const;

const baseState = {
  currentPhase: 'discovery',
  confidence: 0,
  approvals: [],
  artifacts: [],
  assumptions: [],
  risks: [],
  migration: {},
} as const;

describe('ProjectModeSchema', () => {
  it('accepts valid modes', () => {
    expect(ProjectModeSchema.parse('guided')).toBe('guided');
    expect(ProjectModeSchema.parse('fast-start')).toBe('fast-start');
    expect(ProjectModeSchema.parse('strict')).toBe('strict');
  });

  it('rejects unknown mode', () => {
    expect(() => ProjectModeSchema.parse('unknown')).toThrow();
  });
});

describe('ProjectSourceSchema', () => {
  it('accepts valid sources', () => {
    expect(ProjectSourceSchema.parse('greenfield')).toBe('greenfield');
    expect(ProjectSourceSchema.parse('adopted')).toBe('adopted');
  });

  it('rejects unknown source', () => {
    expect(() => ProjectSourceSchema.parse('other')).toThrow();
  });
});

describe('WorkflowPhaseSchema', () => {
  const phases = [
    'discovery',
    'architecture',
    'data-model',
    'implementation',
    'optimisation',
    'testing',
    'production',
  ];
  it.each(phases)('accepts phase %s', (phase) => {
    expect(WorkflowPhaseSchema.parse(phase)).toBe(phase);
  });

  it('rejects unknown phase', () => {
    expect(() => WorkflowPhaseSchema.parse('deployment')).toThrow();
  });
});

describe('ProjectManifestSchema', () => {
  it('parses a valid manifest', () => {
    const result = ProjectManifestSchema.parse(baseManifest);
    expect(result.projectName).toBe('Test Project');
    expect(result.mode).toBe('guided');
  });

  it('rejects an invalid schema version', () => {
    expect(() => ProjectManifestSchema.parse({ ...baseManifest, schemaVersion: 'v1' })).toThrow();
  });

  it('rejects an invalid UUID', () => {
    expect(() =>
      ProjectManifestSchema.parse({ ...baseManifest, projectId: 'not-a-uuid' }),
    ).toThrow();
  });

  it('rejects empty project name', () => {
    expect(() => ProjectManifestSchema.parse({ ...baseManifest, projectName: '   ' })).toThrow();
  });

  it('rejects project name longer than 120 characters', () => {
    expect(() =>
      ProjectManifestSchema.parse({ ...baseManifest, projectName: 'x'.repeat(121) }),
    ).toThrow();
  });

  it('rejects gitExport enabled without destination', () => {
    expect(() =>
      ProjectManifestSchema.parse({
        ...baseManifest,
        gitExport: { enabled: true },
      }),
    ).toThrow('An export destination is required');
  });

  it('accepts gitExport enabled with destination', () => {
    const result = ProjectManifestSchema.parse({
      ...baseManifest,
      gitExport: { enabled: true, destination: 'docs/export' },
    });
    expect(result.gitExport.enabled).toBe(true);
    expect(result.gitExport.destination).toBe('docs/export');
  });

  it('rejects extra fields (strict)', () => {
    expect(() => ProjectManifestSchema.parse({ ...baseManifest, extra: 'field' })).toThrow();
  });
});

describe('WorkflowStateSchema', () => {
  it('parses a valid state', () => {
    const result = WorkflowStateSchema.parse(baseState);
    expect(result.currentPhase).toBe('discovery');
    expect(result.confidence).toBe(0);
  });

  it('rejects confidence below 0', () => {
    expect(() => WorkflowStateSchema.parse({ ...baseState, confidence: -1 })).toThrow();
  });

  it('rejects confidence above 100', () => {
    expect(() => WorkflowStateSchema.parse({ ...baseState, confidence: 101 })).toThrow();
  });

  it('defaults approvals, artifacts, assumptions, and risks to empty arrays', () => {
    const result = WorkflowStateSchema.parse({
      currentPhase: 'discovery',
      confidence: 50,
      migration: {},
    });
    expect(result.approvals).toEqual([]);
    expect(result.artifacts).toEqual([]);
    expect(result.assumptions).toEqual([]);
    expect(result.risks).toEqual([]);
  });
});

describe('ArtifactMetadataSchema', () => {
  const validArtifact = {
    id: 'artifact-001',
    status: 'draft',
    path: 'generated/requirements.md',
    templateVersion: '1.0.0',
    contentHash: 'a'.repeat(64),
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  it('parses a valid artifact', () => {
    expect(ArtifactMetadataSchema.parse(validArtifact).id).toBe('artifact-001');
  });

  it('rejects an absolute path', () => {
    expect(() =>
      ArtifactMetadataSchema.parse({ ...validArtifact, path: '/absolute/path.md' }),
    ).toThrow('relative');
  });

  it('rejects a path with parent traversal', () => {
    expect(() => ArtifactMetadataSchema.parse({ ...validArtifact, path: '../outside.md' })).toThrow(
      'relative',
    );
  });

  it('rejects a content hash that is not 64 hex characters', () => {
    expect(() =>
      ArtifactMetadataSchema.parse({ ...validArtifact, contentHash: 'abc123' }),
    ).toThrow();
  });

  it('accepts all valid artifact statuses', () => {
    const statuses = ['draft', 'review', 'approved', 'superseded', 'archived'] as const;
    for (const status of statuses) {
      expect(ArtifactMetadataSchema.parse({ ...validArtifact, status }).status).toBe(status);
    }
  });
});
