import { randomUUID } from 'node:crypto';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import { join, resolve } from 'node:path';
import type { ProjectMode, ProjectSource, WorkflowState } from '../domain/schemas.js';
import { ProjectManifestSchema, WorkflowStateSchema } from '../domain/schemas.js';

const PRIVATE_DIRECTORY = '.agent-bootstrap';
const MANIFEST_FILE = 'manifest.json';
const STATE_FILE = 'state.json';

export class ProjectAlreadyInitialisedError extends Error {
  constructor(projectRoot: string) {
    super(`AgentBootstrap is already initialised in ${projectRoot}.`);
  }
}

export class ProjectNotInitialisedError extends Error {
  constructor(projectRoot: string) {
    super(`No AgentBootstrap project was found in ${projectRoot}. Run agentbootstrap init first.`);
  }
}

export type InitialiseProjectInput = {
  projectName: string;
  mode: ProjectMode;
  source: ProjectSource;
  toolVersion: string;
};

export type ProjectSnapshot = {
  manifest: ReturnType<typeof ProjectManifestSchema.parse>;
  state: WorkflowState;
};

function paths(projectRoot: string) {
  const directory = join(resolve(projectRoot), PRIVATE_DIRECTORY);
  return {
    directory,
    manifest: join(directory, MANIFEST_FILE),
    state: join(directory, STATE_FILE),
  };
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

async function writeJson(path: string, value: unknown): Promise<void> {
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

export async function initialiseProject(
  projectRoot: string,
  input: InitialiseProjectInput,
): Promise<ProjectSnapshot> {
  const projectPaths = paths(projectRoot);
  if (await exists(projectPaths.manifest)) {
    throw new ProjectAlreadyInitialisedError(resolve(projectRoot));
  }

  const now = new Date().toISOString();
  const manifest = ProjectManifestSchema.parse({
    schemaVersion: '1.0.0',
    toolVersion: input.toolVersion,
    projectId: randomUUID(),
    projectName: input.projectName,
    mode: input.mode,
    source: input.source,
    createdAt: now,
    updatedAt: now,
    gitExport: { enabled: false },
  });
  const state = WorkflowStateSchema.parse({
    currentPhase: 'discovery',
    confidence: 0,
    approvals: [],
    artifacts: [],
    assumptions: [],
    risks: [],
    migration: {},
  });

  await mkdir(join(projectPaths.directory, 'private'), { recursive: true });
  await mkdir(join(projectPaths.directory, 'reports'), { recursive: true });
  await mkdir(join(projectPaths.directory, 'generated'), { recursive: true });
  await mkdir(join(projectPaths.directory, 'adapters'), { recursive: true });
  await writeJson(projectPaths.manifest, manifest);
  await writeJson(projectPaths.state, state);
  await writeFile(
    join(projectPaths.directory, 'private', 'discovery.md'),
    '# Discovery\n\nStatus: Not started\n\nRun `agentbootstrap discover` to begin.\n',
    'utf8',
  );

  return { manifest, state };
}

export async function loadProject(projectRoot: string): Promise<ProjectSnapshot> {
  const projectPaths = paths(projectRoot);
  let manifestText: string;
  let stateText: string;
  try {
    [manifestText, stateText] = await Promise.all([
      readFile(projectPaths.manifest, 'utf8'),
      readFile(projectPaths.state, 'utf8'),
    ]);
  } catch (error: unknown) {
    if (typeof error === 'object' && error && 'code' in error && error.code === 'ENOENT') {
      throw new ProjectNotInitialisedError(resolve(projectRoot));
    }
    throw error;
  }
  return {
    manifest: ProjectManifestSchema.parse(JSON.parse(manifestText)),
    state: WorkflowStateSchema.parse(JSON.parse(stateText)),
  };
}

export async function saveWorkflowState(projectRoot: string, state: WorkflowState): Promise<void> {
  await writeJson(paths(projectRoot).state, WorkflowStateSchema.parse(state));
}

export async function saveDiscovery(projectRoot: string, markdown: string): Promise<void> {
  await writeFile(join(paths(projectRoot).directory, 'private', 'discovery.md'), markdown, 'utf8');
}

export async function saveAdapterFile(
  projectRoot: string,
  adapter: string,
  filename: string,
  content: string,
): Promise<void> {
  const directory = join(paths(projectRoot).directory, 'adapters', adapter);
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, filename), content, 'utf8');
}
