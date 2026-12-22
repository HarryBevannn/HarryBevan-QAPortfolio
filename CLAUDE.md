# CLAUDE.md

Read this at the start of every session. Keep it current: update it (and the
README) whenever structure, decisions or status change.

## 1. Project

Harry Bevan's personal brand / **portfolio** website (deliberately not a CV). The concept is **one lap of a racing
circuit** (original, loosely inspired by Silverstone's layout). The visitor starts the
car themselves:

1. Start screen: a "Harry Bevan / Lead Quality AI Engineer Portfolio" title (`site.product`)
   above the start lights, carbon
   fibre and a blurred first-person cockpit, with a fighter-cockpit style ENGINE START panel:
   etched legends, a hazard-striped surround, a square push button that lights up when armed,
   and a slim side-hinged red guard. Hint: "Lift the guard to start".
2. Step 1: lift the guard (it swings up and out sideways in 3D, with overshoot). START glows. Hint: "Press START".
3. Step 2: press START. The button depresses and flashes, the cockpit sharpens, the dials
   sweep, warning lights blink, rev LEDs fire, the camera rumbles, and five red start
   lights come on one by one (a countdown beep each), then all turn green for "go".
4. Lights out: the start-screen cockpit falls away into the live **first-person view**
   (`DriverView`), tyre smoke rolls up and the car rolls up to the line. The hero ("Harry
   Bevan", "Lead Quality AI Engineer", "Scroll to drive") animates in.
5. Scrolling drives the lap in first person. Each part of the track is a portfolio section, in
   order: hero → "A portfolio that tests itself" (with Telemetry: live results, Break it, AI
   evals) → "From requirement to test cases" (test-design demo, four tabs) → "Plan to deploy,
   hands-free" (the `/ship` Claude Code workflow) → contact (LinkedIn only). A gantry over the road announces each section; corner
   boards stand before each turn. After contact, "Lap complete" (`LapReview`): the camera climbs
   out and pitches down, then hands over to the **top-down map** (Track + Car) with splits and
   markers that link back to each section.
6. The road, maps and page react to each other (`src/animations/lap.ts`, skipped under reduced
   motion):
   - The road (`src/animations/road.ts`, 2D canvas) is projected from the same track path as the
     maps. The wheel turns with the bends, the view leans and slides, rev LEDs and speed streaks
     follow scroll speed (`--lap-speed`).
   - Mini-maps (mobile top bar, desktop PitWall) show the car, the driven trail and a dot per
     section: red while reading it, green once passed.
   - The finish map's markers link to their sections. Pointing at a section lights its markers.
   - A passed marker turns green with a split time.
   - Titles wipe in (`.is-in`), the ghost numbers move with parallax, and panels tilt up.
   - Chips pop in. CSS for these effects sits under `html.lap-fx`, so nothing is hidden
     without it.

The site is its own QA case study: every control has a `data-testid`, and the Telemetry
section shows the Playwright results of the CI run that deployed it.

This is a public portfolio, **not** a "looking for work" page. Tone: confident,
professional, a bit playful.

## 2. About Harry

- Harry Bevan, Lead Quality AI Engineer; 9+ years in QA / test engineering
- **No employers, past roles or employer work anywhere in this repo** (site, code, docs, tests,
  commits). Harry's call: the repo is public. Don't name a company even to test for its absence
- GitHub: HarryBevannn
- Contact on the site is **LinkedIn only** (Harry's call); `site.links.email` is an unused
  placeholder

## 3. Tech stack (and why)

- **Astro** (static output, TS strict): ships HTML first with minimal JS, so the portfolio is
  crawlable and works without JS. Built-in CSP hashing (`security.csp`).
- **GSAP + ScrollTrigger + MotionPathPlugin**: precise, revertible timelines (`gsap.context`)
  and a path-following car. Plugins are lazy-loaded with the lap.
- **Plain CSS + custom properties**, mobile-first: no framework weight; one theme file.
- **Inline SVG** for button, dashboard, car and track: crisp, tiny and stylable. No 3D or WebGL.
- **2D canvas** for the first-person road: a hand-rolled pinhole projection of the track path
  (`road.ts`), redrawn only when the car moves. Cheap, and no WebGL or 3D library.
- **@fontsource** (Space Grotesk + JetBrains Mono): self-hosted, so there are no third-party requests.
- **Playwright + @axe-core/playwright**: real-browser E2E and accessibility gates, in five
  projects: desktop + mobile Chromium, desktop Firefox, desktop + mobile WebKit.
- **ESLint + Prettier**: consistent, linted code.
- **GitHub Pages via GitHub Actions**: free static hosting, deployed only after checks pass.
- **Node 24 LTS** (`.nvmrc`).

## 4. Commands

```
npm run dev        # dev server (CSP not enforced in dev)
npm run build      # astro check + build to dist/
npm run preview    # serve dist/
npm test           # builds, then Playwright (Chromium, Firefox, WebKit). SKIP_BUILD=1 to reuse dist/
npm run test:ui    # Playwright UI mode
npm run lint       # ESLint
npm run format     # Prettier --write
npm run verify     # lint + format:check + build + test (what CI runs)
npm run generate:assets  # og.png, apple-touch-icon.png
npm run smoke:live # after a push: waits for the live site to serve HEAD with a green run
```

`/ship <change>` (Claude Code skill, `.claude/skills/ship/SKILL.md`) runs plan → build → test →
verify → deploy with the `planner` and `verifier` subagents. It commits on a `ship/<name>`
branch and stops: the push is always Harry's.

## 5. Where to edit things

- `src/data/metrics.ts`: the hero's headline numbers
- **No CV on the site.** No `/cv` page, PDF, download links, dated role timeline, skills
  inventory or education. Harry keeps his CV privately and sends it when asked. Don't add one back
  (it would also put CV details in the public repo).
- (Removed: `src/data/cv.ts`, `src/pages/cv.astro`, `public/cv.pdf`, and the PDF step in
  `scripts/generate-assets.mjs`; the PDF step refused to write a file containing an email or
  phone number)
- `src/data/lap.ts`: **portfolio sections and case studies** (content, order, track waypoints).
  **Case studies are this site and demos only: no employer or client work** (Harry's call)
- `src/data/pitStops.ts`: the **Pit stop log** in Telemetry (real bugs the suite caught,
  fixed and open). Each card's `test` must name a real Playwright test (file + exact title;
  `tests/test-run.spec.ts` checks it), a fixed card must have one, and every engine needs a
  card. Rendered by `src/components/PitStopLog.astro`; live status (`src/lib/pitStops.ts`)
  and the filter in `src/scripts/pitStops.ts`, started from `testRun.ts`. Add a card when the
  suite catches a real bug; move an open one to fixed with its guarding test
- `src/data/testDesign.ts`: the test-design demo (user story, acceptance criteria, analysis, 14
  test cases, coverage). Each case's `automatedBy` must name a real Playwright test:
  `tests/test-design.spec.ts` checks it
  Waypoints must stay in lap order, so reorder content by swapping it between sections
- `src/data/workflow.ts`: the `/ship` workflow as the page shows it (stages, gates, files, guard
  rails), rendered by `src/components/Workflow.astro`. It describes real files:
  `.claude/skills/ship/SKILL.md`, `.claude/agents/planner.md` + `verifier.md`,
  `.claude/hooks/guard.mjs` + `format.mjs`, `.claude/settings.json`, `scripts/smoke-live.mjs`.
  `tests/workflow.spec.ts` fails if the page and those files disagree: change them together
  (a new guard rule needs its entry in `guards` and a blocked example in that spec)
- `src/scripts/tabs.ts`: accessible tabs (used by the test-design stages). Markup is plain
  panels plus a hidden tablist; the script adds `.is-tabbed`. Don't put `data-reveal` on a
  tab panel (a hidden panel would never be revealed)
- `src/data/track.ts`: circuit waypoints and **corner names** ("Turn 1"...)
- `src/data/site.ts`: name, role, links, SEO text, storage key
- `src/animations/timings.ts`: **all animation timings** in one object
- `src/animations/*.ts`: timelines (`ignition`, `engineStart`, `launch`, `lap`)
- `src/animations/road.ts`: the first-person road renderer. Tune the camera, road widths and
  colours in its `ROAD` / `C` constants (daytime palette, crowd texture, grandstand shape);
  gantries and corner boards come from `lap.ts` and `corners` in `track.ts`, and **grandstands**
  from the `stands` list in `DriverView.astro` (waypoint, length, side)
- `src/components/DriverView.astro`: the cockpit (original open-wheel car: nose and front wing,
  both front tyres on wishbones, mirrors, race wheel with gloves and rev LEDs). **Mobile
  (< 900px):** the view is a fixed windscreen band (`--windscreen-h` in theme.css) above the
  text (`--z-windscreen`), with the mini-map bar and Replay/Sound buttons on its sky; the page's
  `scroll-padding-top` keeps anchors and focus below it. Desktop: full screen behind the text
- `src/scripts/sound.ts` (cue API; on by default, mute remembered in localStorage) and
  `src/scripts/soundSynth.ts` (Web Audio synth: clicks, modelled V8 engine, crackles, wheelspin,
  countdown beeps; fetched in idle time) and `src/scripts/engineModel.ts` (the cold-start V8,
  rendered pulse by pulse; tune the `coldStart` / `idleLoop` / `pullAway` scripts) and
  `src/scripts/music.ts` (the **original soundtrack**: chords in `BARS`, melody in `HOOK`, tempo
  `BPM`; swells under the lights, drops at launch, loops for the lap, opens up with scroll speed)
- `src/animations/tyreSmoke.ts`: launch smoke (puffs in the `TyreSmoke` overlay) and fishtail
- `src/scripts/intro-controller.ts`: stage state machine (`intro → armed → starting → track`),
  skip, replay, session memory, sound toggle, aria-live
- `src/styles/theme.css`: **colours, fonts, spacing**, layers
- `src/components/`: StartScreen, IgnitionButton, Cockpit, StartLights, DriverView (road canvas
  - original open-wheel cockpit frame), PitWall (desktop dash: live HUD, mini-map, sector nav),
    MiniMap (`bar` on mobile, `dash` in PitWall), LapSection, LapBlock (content blocks), LapReview
    (top-down finish map: Track + Car), Backdrop (animated carbon background), SkipIntro,
    HudControls, TestRun (Telemetry: live test results)
- `src/lib/testResults.ts`: the `/test-results.json` format. `tests/support/results-reporter.ts`
  (custom Playwright reporter) writes it to `dist/`; `src/scripts/testRun.ts` loads and replays it;
  `src/scripts/liveChecks.ts` holds the in-browser checks behind "Run live checks". "View tests"
  under Passed / Failed / Skipped lists that outcome's tests from the same JSON and scrolls the
  list into view (Passed includes flaky; Failed's and Skipped's links only show if the run has such tests); visual tests
  there get a "Screenshots" dialog
- `src/scripts/breakIt.ts` (the bugs "Break it" plants and undoes) and `src/animations/crash.ts`
  (the wheel coming off, timings in `TIMINGS.crash`); cockpit hooks `data-driver-hub`,
  `-arm`, `-sparks`, `-gear` in DriverView
- `evals/`: the **AI evals scorecard** (recorded, not live: Harry's call). `assistant.ts` (the
  Pit wall assistant's system prompt, built from dist/index.html's visible text, with a canary
  and refusal phrases), `cases.ts` (the 16 questions and their checks; edit here),
  `answers.json` (answers recorded once by Claude Sonnet 5.5 playing the assistant, 17 Dec 2026;
  `site-testing` re-recorded 22 Dec for the new browsers),
  `judge.ts` + `judgements.json` (recorded LLM judge marks out of 100; each verdict stores the
  answer it marked, so re-judge any answer you change), `score.ts`
  - `run.ts` (`npm run evals` writes `public/eval-results.json`; commit it). Format in
    `src/lib/evalResults.ts`; UI in `src/components/AiEvals.astro` + `src/scripts/aiEvals.ts`.
    `tests/evals.spec.ts` re-scores the answers and fails if the published file doesn't match.
    No model calls anywhere (no keys, no CI step). Answers are shown as text only (never
    innerHTML) and redacted before publishing
- `tests/visual.spec.ts`: visual regression. Baselines in `tests/visual.spec.ts-snapshots/`,
  **one set per OS** (`-win32`, `-linux`), **Chromium projects only** (Firefox and WebKit skip
  the screenshots with a reason; every other test runs there). After an intended visual change: `npm run
test:visual:update` for Windows, and the "Update visual baselines" workflow
  (`.github/workflows/visual-baselines.yml`, run by hand) for Linux: download its artifact and
  commit the PNGs, or CI fails
- `tests/`: Playwright specs. `tests/support/static-server.ts` serves dist/ in-process
- `.github/workflows/ci.yml`: CI and Pages deploy

Gotchas:

- **The guard hook applies to you too** (`.claude/hooks/guard.mjs`, every session): it blocks
  `git push`, `--no-verify`, `git reset --hard`, raw `--update-snapshots`, `.only` / reasonless
  `.skip()` in `tests/`, emails or phone numbers outside `tests/` and `evals/`, and inline
  styles in `src/`. It matches text, so a shell command or test fixture that merely contains
  one of those is blocked as well: build such strings from parts (see `call()` in
  `tests/workflow.spec.ts`), or put the text in a file. Don't weaken a rule to get past it.
- **Desktop layout has two widths.** 900px+: text column beside the road. 1400px+: the column
  is 46vw (sections up to 60rem) and `--driver-cx` moves to 68%. The visual baselines are
  1280px wide, so changes inside the 1400px queries don't touch them; anything below does.
- Every `test.skip()` needs a reason string: it's published in `test-results.json`
  (`skipReason`) and shown in Telemetry, where a skip only counts as "by design" if the same
  test passed on another project. Pure-logic suites skip with `notRunOnceProject` (tests/helpers.ts),
  so they run once, on desktop Chromium, however many projects there are.
- **WebKit and `upgrade-insecure-requests`**: WebKit upgrades even `http://localhost` requests
  to https, so the test server strips that one directive from served HTML (`forLocalHttp` in
  `tests/support/static-server.ts`). dist/ keeps it, and a test checks that.
- **WebKit skips (Harry's calls, each with its reason):** the two Tab-order tests (WebKit, like
  Safari, doesn't tab to links by default); and on Windows only, the Sound suite (Playwright's
  Windows WebKit has no Web Audio) and Break it (it draws about 2 fps). Those run in WebKit on
  Linux CI. GSAP's lag smoothing is off (`intro-controller.ts`) so slow devices still finish
  the intro on time.
- **Every `button`, `a[href]` and `summary` needs a unique kebab-case `data-testid`**
  (`area-thing`, e.g. `sector-link-telemetry`). `tests/test-run.spec.ts` enforces it on `/` and
  the 404, and so does the site's own live check. Tests locate controls by test id (helpers in
  `tests/helpers.ts`); assert accessible names separately (`toHaveAccessibleName`).
- `dist/test-results.json` only exists after `npm test`. `npm run build` wipes it, and the
  Telemetry section then says "No test results in this build". Keep the results privacy-safe:
  titles, outcomes, timings and skip reasons only, never error text, paths or attachments. The one exception
  is visual.spec.ts screenshots (of this public site), copied to `dist/visual/`.
- `public/eval-results.json` is generated by `npm run evals`: never edit it by hand (the test
  compares it with a fresh scoring).
- Reduced motion gives **every** property a 0.01ms transition (global.css), so for an instant
  after a class/stage change things can still be "hidden" (focus fails). See `focusHero()` in
  intro-controller.

- CSP has no `'unsafe-inline'`: **never write `style="..."` in markup**. Use classes, or set
  styles from JS/GSAP (CSSOM writes are allowed). Check CSP with build + preview, not dev.
- SVG presentation attributes can't read CSS variables. Use hex values (mirrored from
  theme.css) or CSS classes.
- `<html data-stage>` drives which screen shows. The head script in BaseLayout sets it
  before first paint from sessionStorage.
- Prefer `fromTo()` over `from()` for reveal tweens built mid-sequence. A `from()` with
  `autoAlpha` once captured 0 as its end value in reduced-motion mode and left the hero hidden.
- Astro 7 `preview` manages its own server process and allows only one per project.
  `astro preview stop` clears a stale one.

## 6. Non-negotiable rules

- **No real logos or trademarks** (no F1, Silverstone, Lamborghini or team logos or liveries).
  Original car, cockpit, button and track artwork only. Corner names stay generic until Harry renames them.
- **Accessibility**: visible "Skip intro" as the first focusable element; full keyboard
  operation; visible focus; correct ARIA labels and states; aria-live announcements;
  `prefers-reduced-motion` means fades only (no shake, zoom or scroll-jacking) and the content
  reads as a normal page; never hijack native scroll; remember the intro in sessionStorage
  (try/catch) plus "Replay start"; sound is ON by default (Harry's call) but nothing plays before the visitor's own click, with a
  one-tap mute that is remembered; tyre smoke and other motion are skipped under reduced motion; semantic HTML that works without JS.
- **Performance**: Lighthouse 95+ in all four categories; no heavy 3D or WebGL; lazy-load
  anything the intro doesn't need.
- **Privacy & content**: the repo and its history are public. Never add a phone number, home
  address or personal email (site, code, metadata, commits). No secrets, API keys or
  tokens. No employer or client work: case studies are this site and demos built on it. Mark
  copy that needs Harry's check with a `TODO`.
- **Quality**: every feature ships with Playwright tests. Run `npm run lint` and `npm test`
  (or `npm run verify`) before calling a task done. Keep CI green.
- **Docs**: update README.md and this file when structure or decisions change.

## 7. Deployment

- Public repo `HarryBevan-QAPortfolio` → custom domain **https://harrybevan.uk** (Cloudflare
  Registrar, `public/CNAME`; DNS records "DNS only"), served at the root: `site` set, no `base`.
  Still build internal URLs with `withBase()` from `src/data/site.ts` (never hard-code `/og.png`);
  the test server mirrors the base (`BASE` in `tests/support/static-server.ts`).
- GitHub Actions: lint, format, build and tests on every PR and every push to main. Deploys to
  Pages **only** on a push to main after every check passes (`pages: write`, `id-token: write`,
  `contents: read`).
- Pages Source must be "GitHub Actions". No custom headers on Pages, so CSP and referrer
  policy are meta tags (limitations are in the README).
- Never push on Harry's behalf. Give him the commands.
- Custom domain set up (steps in the README). WHOIS: .uk individuals are redacted by the
  registry, and Cloudflare redacts its own WHOIS.

## 8. Status & roadmap

**Done (Nov 2026):** start sequence (polished), track and car, scroll-driven lap scaffold
with placeholder sections, mobile mini-map, reduced-motion and no-JS paths, CSP, SEO and
OG meta, synthesised sound (on by default), tyre-smoke launch, real content, race-track styling with live HUD, data-testid on every control, live test results section (CI replay + in-browser checks),
interactive track (clickable markers, sector splits) and scroll effects, first-person lap
(canvas road, gantries, steering wheel, mini-maps, pull-up to the top-down finish map), tests
(on Windows, 308 passing + 127 skips across five projects, all by design: pure-logic tests run once on
desktop Chromium, screenshots on Chromium only, layout tests where they apply, and the
WebKit gaps listed in section 5; Linux CI also runs the tests skipped on Windows WebKit), CI and deploy
workflow.

**Next:**

1. Harry reads the two TODOs in `lap.ts` (the workflow section's copy and the new browser
   line). `/ship` has now run end to end once (Firefox and WebKit, 22 Dec 2026). Note: Claude
   Code's built-in `/ship` command takes that name, so the project skill had to be run by hand
2. Two pre-existing bugs found while adding Firefox and WebKit (22 Dec 2026), not yet fixed:
   - **Scroll pulled back to Telemetry.** After "View tests", a visitor who scrolls well away
     can be brought back to the results box in Firefox and WebKit. It isn't the `scrollend`
     follow-up in `testRun.ts`; the 400ms `ScrollTrigger.refresh()` after a height change in
     `lap.ts` is the main suspect. Breaks the never-hijack-scroll rule, so it comes first. A
     deterministic test: scroll 1500px away, dispatch `scrollend`, expect the box out of view.
   - **Sector nav marks the wrong section** if the lazy lap module finishes loading after the
     visitor has jumped to a section (seen under heavy test load; "desktop sector nav marks the
     current section" is flaky then). The triggers seem to measure while sections reveal.
3. Two sound tests skipped after the first Linux CI run (22 Dec 2026), with reasons:
   - **Green lights on slow devices.** With GSAP lag smoothing off, a device drawing a few
     frames a second can jump past the 0.3s green phase, so WebKit in CI (desktop and
     mobile) never saw it ("with sound on (the default)..." now skips on WebKit). Fix idea: `addPause` at the
     green point in the intro timeline (`intro-controller.ts`), resumed after two frames,
     so green is always painted. Then drop the skip.
   - **Soundtrack in Firefox on Linux CI** schedules too few notes ("the soundtrack keeps
     playing..." skips there; passes in Firefox on Windows). Likely Firefox's audio clock
     with no audio device; confirm before fixing.
4. Testimonials
5. Lighthouse scores fed from CI (the Playwright results are live; Lighthouse is hand-updated in `lap.ts`)
6. (Custom domain: done, harrybevan.uk)

## 9. Decision log

- **2026-12-22**: **Pit stop log** added to Telemetry (Harry's pick, something new for
  visitors to read and click): 4 fixed and 3 open bugs from adding Firefox and WebKit, each
  with the test that guards or tracks it and its live status. Harry's calls: show open bugs
  too, say "caught by the WebKit project" (not Safari: no real Safari was used), keep the
  Chromium filter, keep the name.

- **2026-12-22**: Firefox and WebKit added (Harry's call, the first change shipped with
  `/ship`). Five projects: desktop + mobile Chromium, desktop Firefox, desktop + mobile WebKit.
  Screenshots stay Chromium-only (no new baselines); pure-logic suites still run once. WebKit
  and Firefox found four real site bugs, now fixed: the page threw without Web Audio; GSAP's
  lag smoothing made the intro take minutes on a device drawing ~2 fps (now off, with a
  slow-frame test); the screenshot dialog lost focus on close in Safari (now returned to its
  opener); and in Firefox "View tests" could stop scrolling short of the results box (it now
  finishes the scroll on `scrollend`). The
  `site-testing` eval answer was re-recorded (Sonnet 5.5) and **all 16 were re-judged by Claude
  Opus 5.5** (the Fable judge wasn't available), so the scorecard names Opus 5.5 as the judge.

- **2026-12-17**: Audit refresh (Harry's call). Lighthouse re-measured and published as
  measured, even though it misses the 95+ target: Lighthouse 13.9 with installed Chrome 158,
  headless, median of three: mobile 76 / 100 / 100 / 100, desktop in the README. Playwright's
  Chromium scored lower still (66–69), and the 9 Nov build scored the same as today's, so
  the gap from 96 is the measuring setup, not a code regression. Blocking time (~1.2 s on
  mobile) is the place to start if the target matters. The AI evals were re-recorded with
  **Claude Sonnet 5.5** answering (was Opus 5.5) and still judged by Claude Fable 5.1.
- **2026-11**: Section 4 is now the **Claude Code `/ship` workflow** (Harry's call), replacing
  the Power Automate case study. It's a real workflow in `.claude/`, not a description:
  planner and verifier subagents, a guard hook, a format hook and a post-deploy smoke check.
  **The push stays with Harry** ("hands-free, not eyes-off"): the hook and a deny rule block
  it, which keeps the "never push on Harry's behalf" rule. The eval question for that
  section was re-recorded (Opus 5.5) and re-judged (Fable 5, id `claude-fable-5-2`).
- **2026-11**: Telemetry explains its skips (a QA lead would ask). The reporter publishes each
  skip's reason, and the panel only calls skips "by design" when the same test passed on the
  other project.
- **2026-11**: Wide-desktop layout: the text column was a third of a 1920px screen. From
  1400px it grows to 46vw and the car shifts right. The test-design stages became tabs, so
  that section is one screen tall instead of three. Below 1400px nothing moved, so the
  1280px visual baselines (Windows and Linux) still hold.

- **2026-11**: Racing-lap concept chosen over a plane theme.
- **2026-11**: Visitor-operated flip-guard start button (two deliberate steps), not an autoplay intro.
- **2026-11**: Carbon fibre and blurred cockpit background, all CSS/SVG with no images.
- **2026-11**: GitHub Pages chosen over Netlify: the site is static and the code can be public.
- **2026-11**: Custom domain purchase left until the site is finished. Then bought:
  **harrybevan.uk** at Cloudflare Registrar (at-cost renewals, free WHOIS redaction), over GoDaddy.
- **2026-11**: CSP via Astro's `security.csp` meta tag (hashed, no `'unsafe-inline'`), because Pages
  can't set headers.
- **2026-11**: Start screen gets a name/role title. The guard became a side-hinged, extruded 3D lid
  that swings out sideways, replacing the top-hinged flip.
- **2026-11**: Sound is synthesised with Web Audio (no audio files or licensing) and stays off by
  default. The start lights now finish green for "go", with a countdown beep per red light.
- **2026-11**: Harry switched sound to ON by default (reversing the earlier off-by-default rule).
  Audio still only starts on the visitor's click; mute is remembered. The engine synth was rebuilt
  as a modelled V8, and tyre smoke was added to the launch transition.
- **2026-11**: Real content added, public-safe: no phone or personal email. The original CV file
  is never committed. (Later removed with the portfolio/CV split.)
- **2026-11**: UI pass: animated carbon backdrop, lighter palette, kerb motif, race-track styling,
  pit-wall HUD (scroll-speed, lap %), reveals, count-ups, lap timer.
- **2026-11**: Tests serve `dist/` from an in-process server in Playwright's global setup instead
  of `webServer` + `astro preview`. On Windows, Playwright's process-tree kill of the preview
  server took minutes.
- **2026-11**: Skills & stats moved straight after the hero (Harry's call), ahead of Career.
- **2026-11**: Every control gets a `data-testid` and tests locate by it. The site itself becomes
  the "build & test" case study: CI's Playwright results are written to `dist/test-results.json`
  and shown, with a replay, in the Telemetry section. Playwright can't run in a browser, so the
  visitor-run part is ten honest in-browser checks, clearly labelled as live.
- **2026-11**: Case studies now follow the hero, and Skills & stats is trimmed to two new stats and
  one toolkit list (the full set stays on `/cv`). The hero intro now says why the site exists: a
  CV that ships with its own test results.
- **2026-11**: The engine was rebuilt as a cold-start V8 rendered from individual combustion
  pulses (cross-plane firing order), because the oscillator version sounded like a toy. The start
  button became a slim, etched fighter-cockpit panel, because the chunky round one felt bulky.
- **2026-11**: The site is now named "Lead Quality AI Engineer Portfolio" (page title, start
  screen, footer and social card). The track was made interactive: its markers are links to
  their sections, and passed sectors show split times. The car now reacts to scrolling, and
  more scroll effects were added. All of it is decoration gated on `html.lap-fx`, so it's
  absent under reduced motion and without JS.
- **2026-11**: Harry's upgrade: the lap is driven **in first person** instead of watching a
  top-down car. The road is a 2D canvas projected from the real track path (no WebGL), so the
  mini-map always matches the bends. Scroll still drives (native scroll, no paging). The
  top-down view survives only as the "Lap complete" map at the finish, reached by a scrubbed
  camera pull-up. The lap module now loads on START so the road is ready at lights out.
- **2026-11**: The race is in daytime (sky, sun, clouds, mown verges, gravel traps, tyre walls)
  with grandstands and crowds, and the cockpit is a detailed original open-wheel car whose front
  tyres steer with the wheel. The cockpit is sized by screen height (it was cut off on wide
  screens) and the wheel turns at most 24°.
- **2026-11**: Harry asked for the F1 Movie theme. It's copyrighted, so it can't ship on a public
  site/repo without a licence; instead there's an **original synthesised soundtrack** in the same
  driving film-score mood (no copied melody, no audio files). It starts only after the visitor's
  own click (START sequence, Skip intro, or switching sound back on) and follows the mute button.
  Never add commercial music files to this repo.
- **2026-11**: Repo history rebuilt as one clean commit (no personal email in authorship) and
  published as the public repo `HarryBevan-QAPortfolio` (Harry's name choice), so the site
  serves under a `base` sub-path until the custom domain.
- **2026-11**: Mobile layout: the text kept running across the road and wheel, so on phones the
  driver view became a fixed windscreen band at the top with the text scrolling beneath it
  (Harry's request to fix the overlap). The finish pull-up ends just under the band on mobile.
- **2026-11**: AI evals scorecard (Harry's pick): a "Pit wall assistant" grounded on the published
  page, scored on grounding, admitting unknowns, privacy, prompt injection and scope. Live runs
  were tried first (GitHub Models, retired 30 July 2026; then Groq, which needed a key), and
  Harry chose **recorded** instead: Claude Opus 5.5 played the assistant once, the answers are
  committed, and code scores them (a test re-scores on every run). No keys, costs or limits; the
  site labels it as a recorded run.
- **2026-11**: LLM judge added to the AI evals (Harry's request): each recorded answer also gets a
  recorded mark out of 100. Claude Opus 5.5 answers and **Claude Fable 5.1 judges**, seeing only the
  page text, questions and replies, so the site can say "independently marked by a different
  model". Keep that wording true: if answers change, re-judge them with a model other than the one
  that answered.
- **2026-11**: Two show-off features (Harry's picks): **Break it** in Telemetry knocks the
  front-left wheel off and plants three real bugs for the live checks to catch and name; **Fix
  it** repairs both. And **visual regression** with Playwright screenshots, published with the
  results so each visual test in the Telemetry list opens its baseline / this build / diff.
  Linux baselines come from a hand-run workflow (no Docker or WSL on Harry's PC).
- **2026-11**: Portfolio and CV split (Harry's call). The site is a portfolio only: the `/cv` page,
  `cv.pdf`, every CV download link, Skills & stats, Career and Experience & education are gone.
  Experience was folded into the case studies.
- **2026-11**: Case studies anonymised (Harry's call): no employer or client work. The
  employer case studies and a side-project case study are gone. The lap
  is now Start → A portfolio that tests itself (with Telemetry and the AI evals) → From
  requirement to test cases (a test-design demo on the start sequence, whose coverage matrix
  found a real gap: TC-05, now a test) → Admin that files itself (Power Automate + AI) →
  Contact (LinkedIn only). The hero's numbers are now about the site, not employer results.
  The hero shows only Harry's title: no employer or location line (`site.company`/`location` are
  gone), and an eval checks the assistant doesn't name an employer.
