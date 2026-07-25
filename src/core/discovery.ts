import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import type { ProjectMode } from '../domain/schemas.js';

type DiscoveryAnswer = { label: string; value: string; required: boolean };

const guidedQuestions = [
  ['Problem', 'What problem are you solving?'],
  ['Users', 'Who are the primary users?'],
  ['Outcome', 'What outcome should users achieve?'],
  ['Scope', 'What is the smallest useful first release?'],
  ['Constraints', 'What constraints, risks, or non-negotiables apply?'],
] as const;

export type DiscoveryInput = {
  problem?: string;
  users?: string;
  outcome?: string;
  scope?: string;
  constraints?: string;
};

export function answersFromInput(
  mode: ProjectMode,
  input: DiscoveryInput,
): DiscoveryAnswer[] | undefined {
  const values = [input.problem, input.users, input.outcome, input.scope, input.constraints];
  const expectedCount = mode === 'fast-start' ? 4 : 5;
  if (values.slice(0, expectedCount).some((value) => !value?.trim())) return undefined;
  return guidedQuestions.slice(0, expectedCount).map(([label], index) => ({
    label,
    value: values[index]!.trim(),
    required: true,
  }));
}

export async function runDiscovery(mode: ProjectMode): Promise<DiscoveryAnswer[]> {
  if (!stdin.isTTY) {
    throw new Error(
      'Interactive discovery requires a terminal. Provide all discovery options instead.',
    );
  }
  const questions = mode === 'fast-start' ? guidedQuestions.slice(0, 4) : guidedQuestions;
  const answers: DiscoveryAnswer[] = [];
  const readline = createInterface({ input: stdin, output: stdout });
  try {
    for (const [label, question] of questions) {
      let value = '';
      while (!value) value = (await readline.question(`${question}\n> `)).trim();
      answers.push({ label, value, required: true });
    }
  } finally {
    readline.close();
  }
  return answers;
}

export function discoveryMarkdown(answers: DiscoveryAnswer[], confidence: number): string {
  const sections = answers.map((answer) => `## ${answer.label}\n\n${answer.value}`).join('\n\n');
  return `# Discovery\n\nStatus: Complete\n\nConfidence: ${confidence}%\n\n${sections}\n`;
}
