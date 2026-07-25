#!/usr/bin/env node

import { Command } from 'commander';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { ProjectModeSchema, ProjectSourceSchema, WorkflowPhaseSchema } from './domain/schemas.js';
import {
  initialiseProject,
  loadProject,
  ProjectAlreadyInitialisedError,
  ProjectNotInitialisedError,
  saveDiscovery,
  saveAdapterFile,
  saveWorkflowState,
} from './core/project-store.js';
import { answersFromInput, discoveryMarkdown, runDiscovery } from './core/discovery.js';
import { assessRepository, assessmentMarkdown } from './core/repository-assessment.js';
import { adapterFiles } from './core/adapters.js';

const TOOL_VERSION = '0.1.0';
const program = new Command();

program
  .name('agentbootstrap')
  .description('Local-first project initialisation for AI coding agents.')
  .version(TOOL_VERSION);

program
  .command('init')
  .description('Create a private AgentBootstrap workspace in the current project.')
  .requiredOption('--name <name>', 'Project name')
  .option('--mode <mode>', 'guided, fast-start, or strict', 'guided')
  .option('--source <source>', 'greenfield or adopted', 'greenfield')
  .option('--directory <directory>', 'Project directory', '.')
  .action(async (options) => {
    const mode = ProjectModeSchema.parse(options.mode);
    const source = ProjectSourceSchema.parse(options.source);
    const projectRoot = resolve(options.directory);
    const snapshot = await initialiseProject(projectRoot, {
      projectName: options.name,
      mode,
      source,
      toolVersion: TOOL_VERSION,
    });
    console.log(`Initialised ${snapshot.manifest.projectName} in ${projectRoot}.`);
    console.log('Next: run agentbootstrap discover.');
  });

program
  .command('generate-adapters')
  .description('Generate private Codex, Claude Code, and generic adapter packs.')
  .option('--directory <directory>', 'Project directory', '.')
  .action(async (options) => {
    const projectRoot = resolve(options.directory);
    const snapshot = await loadProject(projectRoot);
    const adapters = adapterFiles(snapshot);
    for (const [adapter, files] of Object.entries(adapters)) {
      for (const [filename, content] of Object.entries(files)) {
        await saveAdapterFile(projectRoot, adapter, filename, content);
      }
    }
    console.log('Generated private adapter packs for Codex, Claude Code, and generic agents.');
  });

program
  .command('approve')
  .description('Record an explicit local approval and advance the matching workflow gate.')
  .requiredOption(
    '--gate <phase>',
    'discovery, architecture, data-model, implementation, optimisation, or testing',
  )
  .option('--directory <directory>', 'Project directory', '.')
  .action(async (options) => {
    const projectRoot = resolve(options.directory);
    const snapshot = await loadProject(projectRoot);
    const gate = WorkflowPhaseSchema.parse(options.gate);
    const phases = [
      'discovery',
      'architecture',
      'data-model',
      'implementation',
      'optimisation',
      'testing',
      'production',
    ] as const;
    const currentIndex = phases.indexOf(gate);
    if (snapshot.state.currentPhase !== gate) {
      throw new Error(
        `Cannot approve ${gate} while the active phase is ${snapshot.state.currentPhase}. Complete phases in order.`,
      );
    }
    const nextPhase = phases[Math.min(currentIndex + 1, phases.length - 1)]!;
    await saveWorkflowState(projectRoot, {
      ...snapshot.state,
      currentPhase: nextPhase,
      approvals: [
        ...snapshot.state.approvals,
        {
          id: randomUUID(),
          gate,
          artifactIds: [],
          approvedAt: new Date().toISOString(),
          method: 'command',
        },
      ],
    });
    console.log(`Approved ${gate}; workflow advanced to ${nextPhase}.`);
  });

program
  .command('assess')
  .description('Perform a static, read-only repository assessment. No project files are changed.')
  .option('--directory <directory>', 'Repository directory', '.')
  .action(async (options) => {
    const assessment = await assessRepository(resolve(options.directory));
    console.log(assessmentMarkdown(assessment));
  });

program
  .command('discover')
  .description('Run a local product-discovery interview and record the answers privately.')
  .option('--directory <directory>', 'Project directory', '.')
  .option('--problem <text>', 'Problem being solved')
  .option('--users <text>', 'Primary users')
  .option('--outcome <text>', 'Desired user outcome')
  .option('--scope <text>', 'Smallest useful first release')
  .option('--constraints <text>', 'Constraints, risks, or non-negotiables')
  .action(async (options) => {
    const projectRoot = resolve(options.directory);
    const snapshot = await loadProject(projectRoot);
    const answers =
      answersFromInput(snapshot.manifest.mode, options) ??
      (await runDiscovery(snapshot.manifest.mode));
    const confidence = snapshot.manifest.mode === 'fast-start' ? 80 : 90;
    await saveDiscovery(projectRoot, discoveryMarkdown(answers, confidence));
    await saveWorkflowState(projectRoot, { ...snapshot.state, confidence });
    console.log(`Discovery saved privately with ${confidence}% confidence.`);
    console.log('Next: review the discovery and approve architecture before implementation.');
  });

program
  .command('status')
  .description('Show local workflow status without modifying the project.')
  .option('--directory <directory>', 'Project directory', '.')
  .action(async (options) => {
    const snapshot = await loadProject(resolve(options.directory));
    console.log(`Project: ${snapshot.manifest.projectName}`);
    console.log(`Mode: ${snapshot.manifest.mode}`);
    console.log(`Source: ${snapshot.manifest.source}`);
    console.log(`Phase: ${snapshot.state.currentPhase}`);
    console.log(`Confidence: ${snapshot.state.confidence}%`);
  });

program.showSuggestionAfterError();
program.parseAsync().catch((error: unknown) => {
  if (
    error instanceof ProjectAlreadyInitialisedError ||
    error instanceof ProjectNotInitialisedError
  ) {
    console.error(error.message);
    process.exitCode = 2;
    return;
  }
  if (error instanceof Error) console.error(error.message);
  else console.error('An unexpected error occurred.');
  process.exitCode = 1;
});
