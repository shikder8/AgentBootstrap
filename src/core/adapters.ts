import type { ProjectSnapshot } from './project-store.js';

function sharedInstructions(snapshot: ProjectSnapshot): string {
  return `# ${snapshot.manifest.projectName} — Agent Instructions

This project uses AgentBootstrap in **${snapshot.manifest.mode}** mode.

- Read .agent-bootstrap/private/discovery.md before proposing implementation work.
- Treat .agent-bootstrap/ as private local project memory; do not commit or upload it unless the user explicitly exports approved artifacts.
- Do not execute repository code during assessment.
- Do not read secrets, credentials, or environment files.
- Respect the current workflow phase: **${snapshot.state.currentPhase}**.
- Record material decisions and assumptions before advancing phases.
`;
}

export function adapterFiles(snapshot: ProjectSnapshot): Record<string, Record<string, string>> {
  const shared = sharedInstructions(snapshot);
  return {
    codex: {
      'AGENTS.md': `${shared}\n## Codex workflow\n\nUse agentbootstrap status before work and request explicit approval at phase gates.\n`,
    },
    'claude-code': {
      'CLAUDE.md': `${shared}\n## Claude Code workflow\n\nUse agentbootstrap status before work and request explicit approval at phase gates.\n`,
    },
    generic: {
      'AGENTS.md': `${shared}\n## Portable workflow\n\nUse the generated documents as the project source of truth.\n`,
    },
  };
}
