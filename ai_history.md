# AgentBootstrap — Project History

## Project snapshot

- **Project:** AgentBootstrap
- **Status:** v1.0 complete — released as v0.1.0 on GitHub
- **Product:** An open-source, local-first project-initialisation system for AI coding agents.
- **Licence:** Apache-2.0
- **Primary platforms (v1):** macOS and Windows

## Approved product direction

AgentBootstrap helps users turn a greenfield idea or an unfamiliar existing repository into an approved product foundation: discovery, requirements, architecture, delivery roadmap, durable project memory, and agent-specific setup guidance.

It differentiates itself from general spec-driven-development frameworks through adaptive, product-first discovery; plain-language founder support; explicit approval gates; private, local-first memory; and safe existing-project adoption.

## Approved operating modes

| Mode       | Behaviour                                                                                |
| ---------- | ---------------------------------------------------------------------------------------- |
| Guided     | Default. Adaptive discovery with recommendations and visible confidence/progress.        |
| Fast Start | Short intake with declared assumptions and a cap on follow-up questions.                 |
| Strict     | Blocks only AgentBootstrap's next-phase artifacts until required approvals are recorded. |

## Approved v1 scope

- TypeScript CLI on Node.js 22+; no native dependencies, database server, cloud service, account, telemetry, or network access by default.
- First-class adapters: Codex, Claude Code, and a generic `AGENTS.md`/Markdown pack.
- Greenfield projects and read-only-first adoption of existing repositories.
- Markdown artifacts plus small JSON state/manifest files.
- Private project data stored in `.agent-bootstrap/`, Git-ignored by default; explicit export is required for collaboration artifacts.
- No v1 provisioning, application scaffolding, database setup, or CI setup.
- Spec Kit/OpenSpec interoperability is deferred to v1.1.

## Current milestone

### 2026-07-26 — Discovery and architecture approved

- Completed guided discovery covering audience, business model, user experience, privacy, security, technical approach, quality, and roadmap.
- Approved the architecture proposal as the source of truth for Phase 2 onward.
- Initialised project tracking files.
- Environment setup identified a TypeScript 7 / `typescript-eslint` peer-dependency incompatibility; pinned TypeScript 6.0.3 instead of forcing an unsupported installation.

### 2026-07-26 — Environment setup complete

- Created the TypeScript/Node.js workspace configuration, package manifest, lockfile, formatter, linter, and test runner baseline.
- Downloaded and checksum-verified a project-local Node.js 22.22.3 runtime for development without changing the system Node installation.
- Installed pinned dependencies and verified formatting.
- Completed a production-dependency audit with no high-severity vulnerabilities.

### 2026-07-26 — Local data model complete

- Implemented strict schemas for private manifests, workflow state, approvals, artifacts, assumptions, risks, and migrations.
- Added safeguards for export configuration and artifact-path traversal.
- Verified formatting, static type checking, and linting.

### 2026-07-26 — Core CLI complete

- Implemented local project initialisation, status reporting, adaptive terminal discovery, and non-interactive discovery inputs for agent and CI use.
- Implemented durable workflow-state updates and explicit local approval records.
- Implemented static, read-only repository assessment that skips common secret-file patterns and never executes repository code.
- Verified the complete workflow against a temporary fixture repository.

### 2026-07-26 — Adapter generation complete

- Implemented private adapter-pack generation for Codex, Claude Code, and generic `AGENTS.md`-compatible agents.
- Adapter instructions embed the current workflow mode and phase while preserving private-by-default project memory.
- Verified adapter output from a clean temporary project.

### 2026-07-26 — Optimisation and hardening complete

- Added guarded, chronological approval transitions that reject skipped or out-of-order phases.
- Added clear missing-project errors for commands that require initialised state.
- Documented the current command workflow and safety guarantees.
- Verified error paths and normal status behaviour against temporary projects.

### 2026-07-26 — Testing complete (Phase 8)

- Wrote 77 tests across 5 test files covering all modules: schemas, discovery, adapters, repository assessment, and project store.
- Unit tests: Zod schema validation, enum guards, cross-field rules, path traversal guard, confidence range.
- Integration tests: full init/load/save lifecycle against real temp directories; error paths for double-init and uninitialised project.
- Snapshot tests: locked adapter output format for Codex, Claude Code, and generic packs.
- Added `vitest.config.ts` scoping tests to `src/**/*.test.ts`.
- All tests pass; zero type errors; zero lint errors.

### 2026-07-26 — Production complete and v0.1.0 released (Phase 9)

- Added full Apache-2.0 `LICENSE` file.
- Wrote `CONTRIBUTING.md` with setup instructions, quality-check workflow, coding conventions, and PR guidelines.
- Wrote `CHANGELOG.md` in Keep a Changelog format documenting all v0.1.0 additions and design decisions.
- Updated `package.json`: removed `private: true`; added `files`, `keywords`, `repository`, `homepage`, and `bugs` fields for npm publish readiness.
- Rewrote `README.md` with feature summary, installation, quick-start for greenfield and adopted repos, non-interactive usage, full command reference, project layout diagram, and privacy/security callouts.
- Added `.github/workflows/ci.yml` running format check, lint, type check, test, and build on macOS and Windows with Node.js 22.
- Updated all URLs to the live repository: https://github.com/shikder8/AgentBootstrap
- Tagged and published **v0.1.0 — Initial Release** on GitHub.

## Chronological execution plan

1. **Phase 2 — Project tracking:** Maintain this file and `ai_database.md`. (Completed)
2. **Phase 3 — Environment setup:** Establish the TypeScript/Node workspace, quality tooling, and platform support baseline. (Completed)
3. **Phase 4 — Data model:** Define and validate local manifest/state/artifact schemas. (Completed)
4. **Phase 5 — Core backend/CLI:** Implement workflow engine, discovery, approval gates, persistence, and safe repository assessment. (Completed)
5. **Phase 6 — Adapters:** Implement Codex, Claude Code, and generic output generators. (Completed)
6. **Phase 7 — Optimisation:** Improve workflow safeguards, error handling, migration behaviour, and UX. (Completed)
7. **Phase 8 — Testing:** Complete unit, integration, fixture, snapshot, and macOS/Windows CI verification. (Completed)
8. **Phase 9 — Production:** Publish documentation, governance files, release workflow, and v1.0. (Completed)

## Decisions ledger

| ID      | Decision                                                                        | Status   |
| ------- | ------------------------------------------------------------------------------- | -------- |
| ADR-001 | Use a local-first TypeScript CLI on Node.js 22+.                                | Approved |
| ADR-002 | Support macOS and Windows in v1.                                                | Approved |
| ADR-003 | Use Markdown for user-owned knowledge and JSON only for small machine state.    | Approved |
| ADR-004 | Keep generated data private and Git-ignored by default.                         | Approved |
| ADR-005 | Use explicit approval gates; Strict mode governs only AgentBootstrap artifacts. | Approved |
| ADR-006 | Provide Codex, Claude Code, and generic `AGENTS.md` adapters first.             | Approved |
| ADR-007 | Analyse existing repositories read-only until the user approves changes.        | Approved |
| ADR-008 | Use Apache-2.0 and open-source governance defaults.                             | Approved |

## Dead Ends & Landmines Avoided

- Do not claim a single universal plugin format; use a portable core with thin agent adapters.
- Do not compete directly with Spec Kit, OpenSpec, or BMAD by rebuilding their full workflows; focus on initialisation and later provide optional interoperability.
- Do not execute repository code or inspect secret files during existing-project adoption.
- Do not make private planning artifacts Git-tracked by default.
- Do not add a hosted service, telemetry, a database server, or native dependencies to v1.
- Do not force incompatible dependency versions; use supported version ranges and record the reason.
- Do not let Strict mode attempt to control a user's editor, terminal, or third-party agent.

## Update protocol

- Read this file and `ai_database.md` before implementation work.
- Update the current milestone, decisions ledger, and risks after each successful milestone.
- Record rejected approaches in **Dead Ends & Landmines Avoided**.
- When `/archive` is requested, append a concise handoff summary and recommend starting a clean chat to reduce context use.
