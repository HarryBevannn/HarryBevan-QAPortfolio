/**
 * The Pit stop log in Telemetry (src/components/PitStopLog.astro):
 *   - the filter shows the bugs one browser engine caught, and says so;
 *   - once the results of this deploy have loaded (testRun.ts calls
 *     setResults), each card's test shows its status, and "Show its runs"
 *     lists that test's runs in the results box.
 */
import { pitStops, ENGINES, type PitStop } from '../data/pitStops';
import { runsOf, statusOf } from '../lib/pitStops';
import type { TestResult, TestResultsSummary } from '../lib/testResults';
import { announce } from './announcer';

export interface PitStopLog {
  /** The loaded results, or null if this build has none. */
  setResults(results: TestResultsSummary | null): void;
}

export function initPitStops(
  root: HTMLElement,
  showRuns: (runs: TestResult[], stop: PitStop) => void,
): PitStopLog | null {
  const log = root.querySelector<HTMLElement>('[data-pit-log]');
  if (!log) return null;
  const cards = [...log.querySelectorAll<HTMLElement>('[data-pit-stop]')];
  const filters = [...log.querySelectorAll<HTMLButtonElement>('[data-pit-filter]')];

  filters.forEach((button) =>
    button.addEventListener('click', () => {
      const key = button.dataset.pitFilter ?? 'all';
      filters.forEach((f) => f.setAttribute('aria-pressed', String(f === button)));
      let shown = 0;
      cards.forEach((card) => {
        const match = key === 'all' || (card.dataset.engines ?? '').split(' ').includes(key);
        card.hidden = !match;
        if (match) shown++;
      });
      const engine = ENGINES.find((e) => e.key === key)?.label;
      const what = `${shown} ${shown === 1 ? 'pit stop' : 'pit stops'}`;
      announce(engine ? `Showing ${what} caught by ${engine}.` : `Showing all ${what}.`);
    }),
  );

  return {
    setResults(results) {
      for (const card of cards) {
        const stop = pitStops.find((p) => p.id === card.dataset.pitStop);
        const status = card.querySelector<HTMLElement>('[data-pit-stop-status]');
        const runsButton = card.querySelector<HTMLButtonElement>('[data-pit-runs]');
        if (!stop?.test || !status || !runsButton) continue;
        if (!results) {
          status.dataset.status = 'missing';
          status.textContent = 'No test results in this build.';
          runsButton.disabled = true;
          continue;
        }
        const runs = runsOf(results.tests, stop.test);
        const { status: state, text } = statusOf(runs);
        status.dataset.status = state;
        status.textContent = text;
        runsButton.disabled = runs.length === 0;
        runsButton.onclick = () => showRuns(runs, stop);
      }
    },
  };
}
