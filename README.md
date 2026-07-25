# AgentBootstrap

A local-first project-initialisation system for AI coding agents.

AgentBootstrap turns a greenfield idea or an unfamiliar existing repository into an approved product foundation: structured discovery, requirements, architecture, a delivery roadmap, durable project memory, and agent-specific setup files — all stored privately on your machine.

## Features

- **Private by default** — all project data lives in `.agent-bootstrap/`, which is Git-ignored out of the box. Nothing leaves your machine in v1.
- **Three operating modes** — `guided` (adaptive discovery), `fast-start` (short intake with declared assumptions), and `strict` (blocks only AgentBootstrap's own phase artifacts until required approvals are recorded).
- **Explicit approval gates** — phases advance only when you confirm them; out-of-order approvals are rejected.
- **Adapter generation** — writes ready-to-use `AGENTS.md` / `CLAUDE.md` instruction packs for Codex, Claude Code, and any generic `AGENTS.md`-compatible agent.
- **Safe repository assessment** — static, read-only scan of an existing repo; skips common secret-file patterns and never executes code.
- **No setup overhead** — no account, database, cloud service, native dependency, or telemetry.

## Requirements

- Node.js 22 or newer
- npm 10 or newer

## Installation

```bash
npm install -g agentbootstrap
```

Or run without installing:

```bash
npx agentbootstrap --help
```

## Quick start

### New project (greenfield)

```bash
# 1. Initialise a workspace in the current directory
agentbootstrap init --name "My App"

# 2. Run guided discovery (interactive terminal interview)
agentbootstrap discover

# 3. Review .agent-bootstrap/private/discovery.md, then approve to advance
agentbootstrap approve --gate discovery

# 4. Generate adapter instruction files for your AI coding agent
agentbootstrap generate-adapters

# 5. Check current status at any time
agentbootstrap status
```

### Existing repository

```bash
# Static read-only assessment — safe on any repo
agentbootstrap assess --directory /path/to/repo

# Then initialise AgentBootstrap in that repo
agentbootstrap init --name "Existing App" --source adopted --directory /path/to/repo
```

### Non-interactive (CI / agent use)

All discovery answers can be passed as flags to skip the terminal interview:

```bash
agentbootstrap discover \
  --problem "Teams lose context between agent sessions" \
  --users "Individual developers and small teams" \
  --outcome "A single approved product brief that survives agent restarts" \
  --scope "CLI that runs discovery and generates adapter files" \
  --constraints "Local only, no cloud, no telemetry"
```

## Commands

| Command             | Description                                                               |
| ------------------- | ------------------------------------------------------------------------- |
| `init`              | Create a private `.agent-bootstrap/` workspace. Requires `--name`.        |
| `discover`          | Run the product-discovery interview and save answers privately.           |
| `status`            | Print project name, mode, source, phase, and confidence.                  |
| `approve`           | Record a local approval and advance to the next phase. Requires `--gate`. |
| `assess`            | Static read-only repository scan. Safe to run on any directory.           |
| `generate-adapters` | Write Codex, Claude Code, and generic adapter packs.                      |

### Common options

All commands accept `--directory <path>` to target a project outside the current working directory.

### `init`

```
--name <name>        Project name (required)
--mode <mode>        guided | fast-start | strict  (default: guided)
--source <source>    greenfield | adopted           (default: greenfield)
--directory <path>   Target directory               (default: .)
```

### `discover`

```
--problem <text>     Problem being solved
--users <text>       Primary users
--outcome <text>     Desired user outcome
--scope <text>       Smallest useful first release
--constraints <text> Constraints, risks, or non-negotiables
--directory <path>   Target directory  (default: .)
```

All five flags are required for `guided` and `strict` modes; `fast-start` requires the first four. If any are missing, AgentBootstrap starts an interactive terminal interview instead.

### `approve`

```
--gate <phase>       discovery | architecture | data-model |
                     implementation | optimisation | testing
--directory <path>   Target directory  (default: .)
```

Phases must be approved in order.

## Project layout

After `init`, AgentBootstrap creates:

```
.agent-bootstrap/
  manifest.json          Project identity and settings
  state.json             Current phase, confidence, approvals, artifacts
  private/
    discovery.md         Discovery interview answers (private)
  reports/               Assessment reports
  generated/             Product brief, requirements, architecture, roadmap
  adapters/
    codex/               AGENTS.md for Codex
    claude-code/         CLAUDE.md for Claude Code
    generic/             AGENTS.md for any agent
```

The entire `.agent-bootstrap/` directory is Git-ignored by default. To share artifacts with collaborators, use an explicit export step (planned for v1.1).

## Privacy and security

- No data is sent over the network.
- No telemetry or analytics.
- Secret-file patterns (`.env`, `id_rsa`, `.pem`, etc.) are skipped during repository assessment.
- Repository code is never executed during assessment.
- Artifact paths are validated to prevent directory traversal.

## Development

```bash
git clone https://github.com/shikder8/AgentBootstrap.git
cd AgentBootstrap
npm install
npm test          # Run all tests
npm run build     # Compile to dist/
npm run dev -- init --name "Test"   # Run from source via tsx
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full contribution guide.

## Licence

Apache-2.0 — see [LICENSE](LICENSE).
