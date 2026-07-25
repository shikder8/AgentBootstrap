# AgentBootstrap — Local Data Design

## Purpose

AgentBootstrap has no external database in v1. This document defines the versioned, local filesystem data model used by the CLI and generated project artifacts.

## Storage principles

- Local-only and offline by default.
- Human-readable Markdown is the durable source of product and technical knowledge.
- JSON stores only structured state required for validation, workflow progression, and safe upgrades.
- All project data is private and ignored by Git by default.
- No secrets, environment variables, credentials, or repository code execution are stored or required.

## Proposed project layout

```text
.agent-bootstrap/
  manifest.json
  state.json
  private/
    discovery.md
    decisions.md
    risks.md
    milestones.md
  reports/
    adoption-assessment.md
  generated/
    product-brief.md
    requirements.md
    architecture.md
    roadmap.md
    security-review.md
  adapters/
    codex/
    claude-code/
    generic/
```

## Structured entities

### Project manifest (`manifest.json`)

| Field           | Type            | Notes                                                        |
| --------------- | --------------- | ------------------------------------------------------------ |
| `schemaVersion` | string          | Schema migration key.                                        |
| `toolVersion`   | string          | AgentBootstrap version that last wrote the project.          |
| `projectId`     | UUID            | Local project identifier; never sent externally in v1.       |
| `projectName`   | string          | User-confirmed name.                                         |
| `mode`          | enum            | `guided`, `fast-start`, or `strict`.                         |
| `createdAt`     | ISO-8601 string | Creation timestamp.                                          |
| `updatedAt`     | ISO-8601 string | Latest safe update timestamp.                                |
| `source`        | enum            | `greenfield` or `adopted`.                                   |
| `gitExport`     | object          | Explicit user export preference and destination, if enabled. |

### Workflow state (`state.json`)

| Field          | Type   | Notes                                                                                |
| -------------- | ------ | ------------------------------------------------------------------------------------ |
| `currentPhase` | enum   | Discovery, architecture, data, implementation, optimisation, testing, or production. |
| `confidence`   | number | 0–100 calculated confidence score.                                                   |
| `approvals`    | array  | Immutable entries for each explicit user approval.                                   |
| `artifacts`    | object | Artifact identifier, status, path, and source version.                               |
| `assumptions`  | array  | Open assumptions with owner/status.                                                  |
| `risks`        | array  | Risk ID, severity, mitigation, and status.                                           |
| `migration`    | object | Last migration and pending migration preview, if any.                                |

### Approval record

| Field         | Type            | Notes                                    |
| ------------- | --------------- | ---------------------------------------- |
| `id`          | UUID            | Stable audit reference.                  |
| `gate`        | string          | The approval gate being satisfied.       |
| `artifactIds` | string[]        | Artifacts approved by the user.          |
| `approvedAt`  | ISO-8601 string | Timestamp.                               |
| `method`      | enum            | `interactive`, `command`, or `imported`. |

### Artifact metadata

| Field             | Type            | Notes                                                       |
| ----------------- | --------------- | ----------------------------------------------------------- |
| `id`              | string          | Stable logical artifact identifier.                         |
| `status`          | enum            | `draft`, `review`, `approved`, `superseded`, or `archived`. |
| `path`            | relative path   | Must remain within the project boundary.                    |
| `templateVersion` | string          | Enables safe regeneration proposals.                        |
| `contentHash`     | string          | Detects user edits and prevents unsafe overwrite.           |
| `updatedAt`       | ISO-8601 string | Last write timestamp.                                       |

## Relationships

```text
Manifest (1) ── (1) Workflow State
Workflow State (1) ── (*) Approval Records
Workflow State (1) ── (*) Artifact Metadata
Workflow State (1) ── (*) Assumptions
Workflow State (1) ── (*) Risks
Artifact Metadata (1) ── (1) Markdown Artifact
```

## Write and migration rules

1. All writes must be previewed before execution.
2. The CLI must validate JSON against its schema before and after each write.
3. A changed user-authored artifact must never be overwritten automatically.
4. Schema upgrades create a migration preview; the user must approve it before state changes.
5. Exported collaboration documents must be a copy of approved artifacts, never the private working state.
6. Existing-project adoption remains read-only until the user approves the plan.

## Security classification

| Data class                    | Location                   | Git default | External transfer    |
| ----------------------------- | -------------------------- | ----------- | -------------------- |
| Workflow state                | `.agent-bootstrap/`        | Ignored     | Never in v1          |
| Product/architecture drafts   | `.agent-bootstrap/`        | Ignored     | Never in v1          |
| Approved collaboration export | User-selected `docs/` path | User opt-in | User-controlled only |
| Secrets/credentials           | Not stored                 | N/A         | Never                |

## Deferred data capabilities

- Shared cloud memory and team approval services
- Organisation policy packs and SSO
- Telemetry or analytics
- Hosted artifact sync
- Spec Kit/OpenSpec import/export metadata
