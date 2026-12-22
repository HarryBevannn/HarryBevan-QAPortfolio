/**
 * The Pit stop log (Telemetry): real bugs this site's own test suite caught,
 * one card each. Fixed ones name the Playwright test that now guards them;
 * open ones name the test that tracks them, if there is one. Rendered by
 * src/components/PitStopLog.astro, with live status from /test-results.json
 * (src/scripts/pitStops.ts).
 *
 * `test` must name a real Playwright test (file in tests/, exact title):
 * tests/test-run.spec.ts checks it. Every engine needs at least one card, so
 * no browser filter is ever empty.
 *
 * TODO(Harry): read the copy. It is drafted from what happened on 22 Dec 2026,
 * when Firefox and WebKit joined the suite.
 */
export type Engine = 'chromium' | 'firefox' | 'webkit';

export const ENGINES: { key: Engine; label: string }[] = [
  { key: 'chromium', label: 'Chromium' },
  { key: 'firefox', label: 'Firefox' },
  { key: 'webkit', label: 'WebKit' },
];

export interface PitStop {
  /** Kebab-case, unique: used in test ids. */
  id: string;
  title: string;
  /** The Playwright projects' engines that caught it. */
  caughtBy: Engine[];
  state: 'fixed' | 'open';
  /** What a visitor would have seen. */
  symptom: string;
  cause: string;
  /** Fixed: the fix. Open: the next step. */
  fix: string;
  /** Fixed: the test that guards it. Open: the test that tracks it, if any. */
  test?: { file: string; title: string };
}

export const pitStops: PitStop[] = [
  {
    id: 'no-web-audio',
    title: 'No sound card, no page',
    caughtBy: ['webkit'],
    state: 'fixed',
    symptom: 'In a browser without Web Audio, the start sequence stopped with an error.',
    cause: 'The synth created an AudioContext without checking the browser had one.',
    fix: 'Sound checks for Web Audio first, and quietly does nothing without it.',
    test: {
      file: 'start-sequence.spec.ts',
      title: 'without Web Audio, the sequence still runs with no errors',
    },
  },
  {
    id: 'slow-frames',
    title: 'A seven-second intro that took minutes',
    caughtBy: ['webkit'],
    state: 'fixed',
    symptom: 'On a device drawing about two frames a second, the start lights never went out.',
    cause:
      'The animation library’s lag smoothing treated each slow frame as a hiccup and moved the intro on by only 33ms.',
    fix: 'The animations follow the real clock, so a slow device jumps but finishes on time.',
    test: {
      file: 'start-sequence.spec.ts',
      title: 'on a slow device the lights still go out on time',
    },
  },
  {
    id: 'dialog-focus',
    title: 'Focus lost behind a closed dialog',
    caughtBy: ['webkit'],
    state: 'fixed',
    symptom: 'Closing the screenshots dialog left keyboard focus nowhere.',
    cause:
      'WebKit doesn’t focus a button when it is clicked, so the browser had no opener to return focus to.',
    fix: 'The dialog sends focus back to the button that opened it, however it is closed.',
    test: {
      file: 'test-run.spec.ts',
      title: 'visual tests open their screenshots from the test list',
    },
  },
  {
    id: 'scroll-stops-short',
    title: '“View tests” stopped short',
    caughtBy: ['firefox'],
    state: 'fixed',
    symptom: 'Asking to see the test list could leave the results box half off the screen.',
    cause:
      'Firefox fixes a smooth scroll’s target when it starts, and the section was still settling.',
    fix: 'When that scroll ends, the page finishes the job once, and never touches your scrolling later.',
    test: {
      file: 'test-run.spec.ts',
      title: 'viewing tests scrolls the whole results box into view',
    },
  },
  {
    id: 'green-light-skipped',
    title: 'The green light that never showed',
    caughtBy: ['webkit'],
    state: 'open',
    symptom:
      'On a very slow device, the start lights can go from red to gone without showing green.',
    cause:
      'The intro now follows the real clock (the fix above), so a long frame can jump right over the 0.3s green phase.',
    fix: 'Hold the intro on green until it has been drawn. Until then, the check skips in WebKit.',
    test: {
      file: 'start-sequence.spec.ts',
      title: 'with sound on (the default), the sequence plays audio without errors',
    },
  },
  {
    id: 'scroll-pulled-back',
    title: 'Pulled back to the results',
    caughtBy: ['firefox', 'webkit'],
    state: 'open',
    symptom: 'After “View tests”, scrolling well away can bring you back to the results box.',
    cause:
      'Not the fix above: something else re-measures the page and moves it. The main suspect is a refresh after the page changes height.',
    fix: 'Find what moves the page, then add a test that scrolls away and checks it stays put.',
  },
  {
    id: 'sector-nav-late',
    title: 'The wrong sector, lit',
    caughtBy: ['chromium'],
    state: 'open',
    symptom:
      'Jump to a section before the lap has loaded, and the sector nav can mark the one before it.',
    cause:
      'The lap code loads lazily, and seems to measure the sections while they are still sliding in.',
    fix: 'Measure once the sections have settled. Seen only under heavy test load, so far.',
    test: {
      file: 'start-sequence.spec.ts',
      title: 'desktop sector nav marks the current section',
    },
  },
];
