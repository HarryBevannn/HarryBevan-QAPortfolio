/**
 * The Pit stop log's live status: how a card's test did in the run that
 * shipped this build. Pure functions, so they're tested without a browser.
 */
import type { PitStop } from '../data/pitStops';
import type { TestResult } from './testResults';

/** Every run of the card's test: one per project. Matched by file and title. */
export const runsOf = (tests: TestResult[], test: NonNullable<PitStop['test']>): TestResult[] =>
  tests.filter((t) => t.file === test.file && t.title === test.title);

export interface PitStopStatus {
  status: 'passed' | 'failed' | 'skipped' | 'missing';
  text: string;
}

const projects = (n: number) => `${n} ${n === 1 ? 'project' : 'projects'}`;

/**
 * One line for the card. Any failure wins; otherwise it passed if it passed
 * (or passed on a retry) anywhere, and the skips are counted alongside.
 */
export function statusOf(runs: TestResult[]): PitStopStatus {
  if (runs.length === 0) return { status: 'missing', text: 'Not in this deploy’s test run.' };
  const passed = runs.filter((r) => r.status === 'passed' || r.status === 'flaky').length;
  const failed = runs.filter((r) => r.status === 'failed').length;
  const skipped = runs.filter((r) => r.status === 'skipped').length;
  const skips = skipped ? `, skipped on ${skipped}` : '';
  if (failed) {
    return { status: 'failed', text: `Failed on ${projects(failed)} in this deploy${skips}.` };
  }
  if (passed) {
    return { status: 'passed', text: `Passed on ${projects(passed)} in this deploy${skips}.` };
  }
  return { status: 'skipped', text: `Skipped on all ${projects(skipped)} in this deploy.` };
}
