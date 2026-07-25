import { z } from 'zod';

export const SchemaVersionSchema = z.string().regex(/^\d+\.\d+\.\d+$/, {
  message: 'Schema version must use semantic versioning.',
});

export const IsoDateTimeSchema = z.iso.datetime({ offset: true });

export const ProjectModeSchema = z.enum(['guided', 'fast-start', 'strict']);
export type ProjectMode = z.infer<typeof ProjectModeSchema>;

export const ProjectSourceSchema = z.enum(['greenfield', 'adopted']);
export type ProjectSource = z.infer<typeof ProjectSourceSchema>;

export const WorkflowPhaseSchema = z.enum([
  'discovery',
  'architecture',
  'data-model',
  'implementation',
  'optimisation',
  'testing',
  'production',
]);
export type WorkflowPhase = z.infer<typeof WorkflowPhaseSchema>;

export const GitExportSchema = z.object({
  enabled: z.boolean(),
  destination: z.string().min(1).optional(),
});

export const ProjectManifestSchema = z
  .object({
    schemaVersion: SchemaVersionSchema,
    toolVersion: z.string().min(1),
    projectId: z.uuid(),
    projectName: z.string().trim().min(1).max(120),
    mode: ProjectModeSchema,
    source: ProjectSourceSchema,
    createdAt: IsoDateTimeSchema,
    updatedAt: IsoDateTimeSchema,
    gitExport: GitExportSchema,
  })
  .strict()
  .superRefine((manifest, context) => {
    if (manifest.gitExport.enabled && !manifest.gitExport.destination) {
      context.addIssue({
        code: 'custom',
        path: ['gitExport', 'destination'],
        message: 'An export destination is required when Git export is enabled.',
      });
    }
  });
export type ProjectManifest = z.infer<typeof ProjectManifestSchema>;

export const ApprovalMethodSchema = z.enum(['interactive', 'command', 'imported']);
export const ApprovalRecordSchema = z
  .object({
    id: z.uuid(),
    gate: z.string().trim().min(1),
    artifactIds: z.array(z.string().trim().min(1)).default([]),
    approvedAt: IsoDateTimeSchema,
    method: ApprovalMethodSchema,
  })
  .strict();
export type ApprovalRecord = z.infer<typeof ApprovalRecordSchema>;

export const ArtifactStatusSchema = z.enum([
  'draft',
  'review',
  'approved',
  'superseded',
  'archived',
]);

export const ArtifactMetadataSchema = z
  .object({
    id: z.string().trim().min(1),
    status: ArtifactStatusSchema,
    path: z.string().trim().min(1),
    templateVersion: z.string().trim().min(1),
    contentHash: z.string().regex(/^[a-f0-9]{64}$/i, {
      message: 'Content hash must be a SHA-256 hexadecimal digest.',
    }),
    updatedAt: IsoDateTimeSchema,
  })
  .strict()
  .superRefine((artifact, context) => {
    if (artifact.path.startsWith('/') || artifact.path.includes('..')) {
      context.addIssue({
        code: 'custom',
        path: ['path'],
        message: 'Artifact paths must be relative and cannot traverse parent directories.',
      });
    }
  });
export type ArtifactMetadata = z.infer<typeof ArtifactMetadataSchema>;

export const AssumptionStatusSchema = z.enum(['open', 'validated', 'rejected']);
export const AssumptionSchema = z
  .object({
    id: z.string().trim().min(1),
    statement: z.string().trim().min(1),
    owner: z.string().trim().min(1).optional(),
    status: AssumptionStatusSchema,
  })
  .strict();

export const RiskSeveritySchema = z.enum(['low', 'medium', 'high', 'critical']);
export const RiskStatusSchema = z.enum(['open', 'mitigated', 'accepted', 'closed']);
export const RiskSchema = z
  .object({
    id: z.string().trim().min(1),
    summary: z.string().trim().min(1),
    severity: RiskSeveritySchema,
    mitigation: z.string().trim().min(1),
    status: RiskStatusSchema,
  })
  .strict();

export const MigrationStateSchema = z
  .object({
    lastMigration: SchemaVersionSchema.optional(),
    pendingMigration: SchemaVersionSchema.optional(),
  })
  .strict();

export const WorkflowStateSchema = z
  .object({
    currentPhase: WorkflowPhaseSchema,
    confidence: z.number().min(0).max(100),
    approvals: z.array(ApprovalRecordSchema).default([]),
    artifacts: z.array(ArtifactMetadataSchema).default([]),
    assumptions: z.array(AssumptionSchema).default([]),
    risks: z.array(RiskSchema).default([]),
    migration: MigrationStateSchema,
  })
  .strict();
export type WorkflowState = z.infer<typeof WorkflowStateSchema>;
