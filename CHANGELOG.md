# Changelog

All notable changes to AgentBootstrap are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
AgentBootstrap uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] — 2026-07-26

### Added

- `agentbootstrap init` — initialises a private `.agent-bootstrap/` workspace in any project directory with a manifest and workflow state.
- `agentbootstrap discover` — runs an adaptive, local product-discovery interview (guided, fast-start, or strict mode) and saves answers privately.
- `agentbootstrap status` — prints the current project name, mode, source, phase, and confidence without modifying any files.
- `agentbootstrap approve` — records an explicit local approval and advances the workflow to the next phase in order; out-of-order approvals are rejected.
- `agentbootstrap assess` — performs a static, read-only scan of any repository to detect stack signals and documentation; skips common secret-file patterns and never executes repository code.
- `agentbootstrap generate-adapters` — writes private Codex, Claude Code, and generic `AGENTS.md`-compatible adapter packs into `.agent-bootstrap/adapters/`.
- Local data model with strict Zod schemas for manifest, workflow state, approvals, artifacts, assumptions, risks, and schema migrations.
- `--directory` flag on all commands to target a project outside the current working directory.
- Non-interactive discovery via `--problem`, `--users`, `--outcome`, `--scope`, and `--constraints` flags for agent and CI use.
- Full unit and integration test suite (77 tests) with Vitest.
- GitHub Actions CI workflow covering lint, type check, test, and build on macOS and Windows with Node.js 22.

### Design decisions

- Local-first and offline by default — no telemetry, network access, database server, or account required.
- Private project data stored in `.agent-bootstrap/`, Git-ignored by default.
- Explicit approval gates; `strict` mode governs only AgentBootstrap's own phase artifacts.
- Apache-2.0 licence.

[Unreleased]: https://github.com/shikder8/AgentBootstrap/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/shikder8/AgentBootstrap/releases/tag/v0.1.0
