# Contributing to AgentBootstrap

Thanks for taking the time to contribute. This document covers everything you need to get started.

## Development requirements

- Node.js 22 or newer
- npm 10 or newer

## Setup

```bash
git clone https://github.com/shikder8/AgentBootstrap.git
cd AgentBootstrap
npm install
```

## Workflow

Before opening a pull request, make sure all of these pass locally:

```bash
npm run format:check   # Prettier formatting
npm run lint           # ESLint
npm run check          # TypeScript type checking
npm test               # Vitest unit and integration tests
npm run build          # Compile to dist/
```

You can auto-fix formatting with `npm run format`.

## Project structure

```
src/
  cli.ts                 Entry point and command definitions
  core/
    adapters.ts          Codex, Claude Code, and generic adapter generators
    discovery.ts         Interactive and non-interactive discovery interview
    project-store.ts     Local filesystem persistence (manifest, state, artifacts)
    repository-assessment.ts  Static, read-only repository scanner
  domain/
    schemas.ts           Zod schemas for all structured data
```

## Coding conventions

- TypeScript strict mode is enforced (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`).
- All new modules must have corresponding tests in `src/**/*.test.ts`.
- Public functions exported from `core/` and `domain/` must be covered by unit or integration tests.
- Do not add network calls, database servers, native addons, or telemetry — AgentBootstrap is local-first by design.
- Do not read, log, or store secrets or environment variables.

## Pull request guidelines

- Keep each PR focused on a single concern.
- Describe what the change does and how you tested it.
- Reference any relevant issue numbers.
- All CI checks must pass before a PR can be merged.

## Reporting issues

Open an issue and include:

- AgentBootstrap version (`agentbootstrap --version`)
- Node.js version (`node --version`)
- Operating system
- The exact command you ran and the full error output

## Licence

By contributing, you agree that your contributions will be licensed under the Apache-2.0 licence.
