import { describe, it, expect } from 'vitest';
import { answersFromInput, discoveryMarkdown } from './discovery.js';

describe('answersFromInput', () => {
  const full = {
    problem: 'No project init tool',
    users: 'AI developers',
    outcome: 'Faster project setup',
    scope: 'CLI with discovery',
    constraints: 'Local only',
  };

  it('returns answers when all five fields are provided for guided mode', () => {
    const answers = answersFromInput('guided', full);
    expect(answers).toHaveLength(5);
    expect(answers![0]!.label).toBe('Problem');
    expect(answers![0]!.value).toBe('No project init tool');
  });

  it('returns answers when four fields are provided for fast-start mode', () => {
    const answers = answersFromInput('fast-start', {
      problem: 'Issue',
      users: 'Devs',
      outcome: 'Speed',
      scope: 'MVP',
    });
    expect(answers).toHaveLength(4);
  });

  it('returns undefined when a required field is missing in guided mode', () => {
    expect(
      answersFromInput('guided', {
        problem: full.problem,
        users: full.users,
        outcome: full.outcome,
        scope: full.scope,
        // constraints intentionally omitted
      }),
    ).toBeUndefined();
  });

  it('returns undefined when a required field is missing in fast-start mode', () => {
    expect(answersFromInput('fast-start', { problem: 'p', users: 'u' })).toBeUndefined();
  });

  it('trims whitespace from values', () => {
    const answers = answersFromInput('guided', {
      problem: '  trimmed  ',
      users: 'u',
      outcome: 'o',
      scope: 's',
      constraints: 'c',
    });
    expect(answers![0]!.value).toBe('trimmed');
  });

  it('returns undefined when a value is only whitespace', () => {
    expect(
      answersFromInput('guided', {
        problem: '   ',
        users: 'u',
        outcome: 'o',
        scope: 's',
        constraints: 'c',
      }),
    ).toBeUndefined();
  });

  it('ignores constraints field in fast-start mode', () => {
    // fast-start only needs 4 answers; constraints should not be required
    const answers = answersFromInput('fast-start', {
      problem: 'p',
      users: 'u',
      outcome: 'o',
      scope: 's',
    });
    expect(answers).toHaveLength(4);
  });
});

describe('discoveryMarkdown', () => {
  it('produces a markdown document with all sections', () => {
    const answers = [
      { label: 'Problem', value: 'No init tool', required: true },
      { label: 'Users', value: 'Developers', required: true },
    ];
    const md = discoveryMarkdown(answers, 85);
    expect(md).toContain('# Discovery');
    expect(md).toContain('Confidence: 85%');
    expect(md).toContain('## Problem');
    expect(md).toContain('No init tool');
    expect(md).toContain('## Users');
    expect(md).toContain('Developers');
  });

  it('includes the status line', () => {
    const md = discoveryMarkdown([], 0);
    expect(md).toContain('Status: Complete');
  });

  it('handles zero answers gracefully', () => {
    const md = discoveryMarkdown([], 50);
    expect(md).toContain('# Discovery');
    expect(md).toContain('Confidence: 50%');
  });
});
