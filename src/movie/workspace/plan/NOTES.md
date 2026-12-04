# Build notes: Everything on a bagel

## Builder A (engine, data, scenes 0 to 5)

Files: `src/page.html` (document, CSS, cards, notes), `src/engine.js` (API documented at the top), `src/scenes-a.js`, `src/scenes-b.js` (placeholders for B), `build.py` (writes `index.tpl.html` and `test.html`; asserts no em or en dashes). Screens: `shoot.py <scenes> <WxH,...> <light|dark>` writes `shots/`; scene names accept `cut:0.5` for scrub progress.

### Decisions
- **Aaron's answers applied.** Part starts 12:09, 1:28:11, 2:10:02, so the ring has four segments: opening (minutes 1 to 12, gray `--open`), Part 1 (13 to 88), Part 2 (89 to 130), Part 3 (131 to 139). Ticks outside the ring carry the timestamps; About the numbers says they are from Aaron's own viewing and approximate. Blog post linked from the end card. "Happy laundry and taxes!" sign-off. American spelling.
- **Part tints made ordinal** (light to dark in reading order) instead of the plan's 50/30/80: light `#a77eff` / `#720eec` / `#3c087e`, dark `#873eff` / `#b999ff` / `#e1d7ff`. Both pass the dataviz validator in `--ordinal` mode (monotone L, step gaps, light-end contrast).
- **One quote only** (end card). The awards card paraphrases "small and stupid" in Aaron's words (from his post: "Insignificance is a gift").
- **Centered layout everywhere.** Cards are sticky at `max(H*.5 (wide) or .56 (narrow), H - cardHeight - 16)`; the stage is everything above the active card. Tall cards on short phones get longer steps (set in `placeCards`) so they stay readable.
- **Dots travel, never cut.** One pool of 720 dots with stable ids; each scene sets targets every frame; the engine tweens from a snapshot taken at the scene change (cubic ease, 280ms angular stagger). Ring-to-ring scenes use `polar: true` so the hero drum unwinds along the ring instead of cutting across it. Hidden dots fade in place; new dots pop in or spawn from a point (`from`). Field fades in and out with the 4x4 Bayer dither.
- **Cut scene.** 31 cut minutes are interleaved evenly in a 170-dot ring (which minutes were cut is not public; card and hover say so). They are ink, fall into the hole and dither away; then the ring closes. 38 shooting-day ticks on an inner arc (hover for the day). No cut count anywhere.
- **Pull** is shared as `PULL` (`tick(st, dt, el, strength)`, `draw`, `hit`, `longest`) so B's "here" can reuse the same distractions and timer with a strength that fades while holding. Spring physics, seeded random, pointer within 60px makes a distraction pull harder. Reduced motion: no pulls, readout says so.
- **Jump.** 139 minute dots become the four frame outlines at true proportions (equal height). You hop every 2s by itself; tap a frame or press the card button (real `<button id="jump-btn">`, announces in `#jump-out`) to jump. Auto jumps pause 4.5s after a user jump.
- **Team.** 493 shots in five sunflower clusters around five ink squares (people), 7 bagel shots in a pulsing ring around you; the seventh is dithered because the source says "6 or 7". Shots spawn from their person's square.
- Measured 60fps in pull and team at 1440x900 (worst frame 16.8ms). No console errors at 1440x900, 390x844, 360x640, light, dark and reduced motion.

### For Builder B
- Replace `src/scenes-b.js` entirely. Pool ids 0..138 are the minutes; reuse them for the box office bars so the ring "unrolls" (dots travel automatically). Use `polar: true` for the re-roll in `cycle`.
- `DATA.box.weeks` rows are `[week, start, gross, cinemas, running total]`; weeks 29 to 44 are missing (draw "no data" with `dither()`).
- Field scenes: set `field: true` (bagel, here, end). `txt()` switches to on-field ink automatically when the field shows.
- `#hold-btn` exists in the here card, unwired.

### For Builder C
- Card copy is a first draft. The awards card heading and the minutes card numbers (76, 42, 9 minutes) follow Aaron's timestamps.
- Canvas text never goes below 13px. On narrow stages the minutes ring shows one-word part labels and the cut arc reads "38 days".
- The site build (`/home/claude/assemble.py`) does not know this page yet; folder `/everything-on-a-bagel/`, placeholder `{MOVIE}`, `data-story="movie"`. The nav already treats `bagel` and `here` as field scenes.

## Builder C (copy, accessibility, mobile, QA)

### Decisions
- **Theme order follows Aaron's post**: minutes (greeting, structure), pull (fragmented attention), cut (editing is choosing attention), jump (verse-jumping, lost in thought), team (absurdism: hot dog fingers, 30+ bagel versions, "don't take it too seriously"), slowburn (connection: people telling each other, Jobu wanting to be seen), cycle (laundry and taxes), awards (choosing compassion: Ke Huy Quan won for Waymond, Aaron's favourite character), bagel (bagel vs googly eye, then acceptance), here (being in the moment), end (quote, his closing lines, link, "Happy laundry and taxes!"). Absurdism moved from awards to team so the order holds; awards heading is now "Won seven Oscars, one for kindness".
- **One film quote only** (end card). "Nothing matters" is written without quotation marks; Waymond's laundry line is paraphrased, not quoted. Two exclamation marks on the page: "Hi there!" and the sign-off.
- **Card budget**: every card fits the space below the stage at 390x844 and 360x640 (measured with `tools/measure.py`: card top + height + 16 <= H). That capped cards at about 45 to 65 words. Short phones (max-width 599, max-height 740) get a tighter card: 15px body, 19px heading, 13px small text, smaller googly eye. Nothing below 13px.
- **Headings**: h1 title, h2 for the three part openers (with "Part 1:" in visually hidden text, replacing aria-label on a div), h3 for card headings.
- **Text equivalents**: each card ends with a `.sr` "The picture: ..." paragraph (same pattern as the impact page). The slowburn card carries a visually hidden table of all 39 reported weeks plus a "29 to 44, not reported" row, generated from research.json.
- **About the numbers** rewritten: every figure with its source link, ranges called out (budget $14M to $25M, worldwide about $143M to $145M, awards tally, part timestamps, podcast minute numbering), illustrative list, "Not affiliated with A24 or the filmmakers."
- The cut card drops the "nobody has published a cut count" line for space; About the numbers says it instead.
- Here card: the hold works on the picture and the button, so the copy says "hold" without naming the button; `#hold-out` is a static note (not live). B's `aria-pressed` and reduced-motion toggle ("Stay here" / "Let go") checked by keyboard.

### QA (final pass, C)
- Numbers audited against research.json: 139/12/76/42/9 minutes (from Aaron's 12:09, 1:28:11, 2:10:02), 170 and 31, 38 days, almost 500 shots, 5 people, 6 or 7 bagel shots, 30+ versions, 10 to 2,220 cinemas, biggest weekend = weekend 4, budget $14M to $25M passed in week 5 ($29.9M), US total $77,169,474 (BOM $77,191,785), worldwide about $143M to $145M, returns in weeks 19/45/52 (1,490/1,400/1,633 cinemas), 11 nominations / 7 wins, 343 of 684. The sr table rows are generated from research.json.
- Keyboard: Tab reaches nav, `#jump-btn` (Enter and Space jump, `#jump-out` announces), `#hold-btn` (Space held = hold; reduced motion = toggle), the blog link. Focus ring 3px on all. Buttons 44px.
- Contrast: muted on card 7.3 (light) / 6.8 (dark); on-field text 12.0 / 9.4; bit on dark field 6.6.
- No horizontal overflow and no text under 13px at 1440x900, 390x844, 360x640; no console errors in light, dark or reduced motion.

### For Builder B (from C, canvas only, seen in screenshots)
- 360x640 slowburn: x-axis "Jan 2023" and "Apr" overlap at the right end.
- 360x640 cycle: "Mar 2022 to Apr 2023" runs into the inner ring dots, and the "$5M"/"$10M" labels sit inside the dithered no-data band.
- here (1440 and 360): the "press and hold" readout was drawn across the eye in my screenshot rather than at the top of the stage, and its second line was missing. Maybe mid-transition; worth a look.
- awards 1440x900: "Stephanie Hsu" label touches the caption line under the chart.

## Builder B (scenes 6 to 11: slowburn, cycle, awards, bagel, here, end)

File: `src/scenes-b.js` only. No engine or page.html edits. Checks: `probe_b.py WxH light|dark [reduce]` (mid-transition frames, hovers, hold by mouse and keyboard, reduced-motion toggle, frame times) writes `shots/pb_*`.

### Decisions
- **One mapping for the centerpiece.** `bendPos(G, slot, value, bend, turn)` places any point of the box office chart at any bend between straight (0) and ring (1). Dots, stems, gridlines, the baseline and the no-data band all go through it, so the chart curls as one object.
- **slowburn (scrubbed).** p 0 to .1: the ring of 55 weeks (ids 0..54, id = week - 1) moves to the left end of the baseline. p .1 to .76: it rolls right like a tape, laying one week per slot, and shrinks as it goes (radius proportional to weeks left, so dot spacing matches the slots and there is no slip). Each week rises 2.4 slots after it lands. A short camera pan keeps the roll on screen on phones. You ride in the hub and end at the right end of the axis. Weeks 29 to 44 are dithered dots on the axis plus a dithered band ("no data", never zero). Lollipop bars: value at the dot's center.
- **No second y-axis.** Cinemas are a separate strip under the axis (own scale, hidden when the stage is under 330px tall; numbers stay in tooltips). The running total is a separate bullet bar at the top, 0 to $80M, with the budget drawn as a dithered $14M to $25M range band. Hovering a week shows that week's running total there.
- **cycle.** Entered from slowburn: the straight chart bends into the radial (1.4s, middle-anchored so it stays on stage), then turns once over 7s like a drum and stops. Week 1 sits just left of the bottom seam ("start" tick), weeks run clockwise. Bar length is linear in gross (not sqrt), so the three returns are honest small spikes, each labeled. Scrolling back up unbends it (and unwinds the turn). From any other scene it arrives by normal polar travel.
- **awards.** 11 Oscar dots on the ring (filled = won, hollow = nominated, legend with counts on top; category labels on desktop, tooltips everywhere; Hsu's tooltip notes Curtis won that category; Quan's says "For playing Waymond"). Inside, a sunflower of 684 dots, 343 lit, captioned "Wikipedia's running tally, approximate". The center hole holds you.
- **bagel (scrubbed).** All 720 dots: a dense dark ring with random light seeds around a light center. Scrubbing pulls the ring inward (radial, with a slight twist) into a dark pupil while the light center grows into the sclera; the seeds gather into the pupil's glint. Scale underneath: "bagel" to "googly eye", you riding it. Googly pupil: springs toward the pointer, falls to the bottom by gravity, jiggles when you scroll. No device tilt (iOS permission prompt not worth it).
- **here.** The same eye at PULL's size, PULL distractions with strength `HOLD.s` (0.6 free, eases to 0 in 380ms when holding, back over 1.7s when released: no failure state). The pupil looks at you; holding settles you in the pupil. Readout sits inside the eye and flips to light where the pupil passes over it (clip trick). Hold: pointer on #hold-btn or the canvas (mouse at once, touch after 160ms; any scroll cancels, nothing calls preventDefault on touch), Space/Enter keydown to keyup on the button, blur releases. Reduced motion: click or Enter toggles; button text becomes "Stay here" / "Let go". `aria-pressed` reflects state in both modes. Timer uses performance.now (RM redraws are throttled).
- **end.** Eye blinks once (650 to 1070ms), then minute dots 0..138 spiral out to the hero drum while the eye dithers away; drum keeps turning.
- Measured: slowburn scrub at 1440x900 and 390x844, median 16.7ms, max 16.8ms. No console errors at 1440x900, 390x844 (dark), 360x640, reduced motion.

### Re: For Builder B (from C)
- 360 axis overlap: month labels now skip when they would collide ("Apr" drops at 360).
- 360 cycle center: the date range shows only if it fits inside the inner ring (else two lines, else hidden). Grid labels moved out of the no-data band to weeks 22 to 28, where the bars are near zero.
- here readout: intentionally inside the eye (the top of the stage collides with the orbiting distraction labels). It now inverts over the pupil; the second line shows when the eye radius is over 78px.
- awards: more room under the ring on desktop; caption anchored to the stage bottom.
- `#hold-out` is untouched (no live updates from me). If you want announcements, I can write "You stayed 4.2s" into it on release.

### Round 1 fixes (C)
- Hero: `.hero-in` is `pointer-events:none`, only its text children take the pointer, so hover and tap on the ring work ("You. More exactly, your attention." on tap at 390).
- Sideways scroll at 390/360 came from the hidden weekly table: `.sr` on a `<table>` does not shrink it. It is now wrapped in `<div class="sr">`. scrollWidth equals the viewport at every size.
- Slowburn: "By its fourth weekend it was in 2,220, and that weekend was its biggest." Jump: "My verse-jumps are...".
- Reduced motion and touch wording: `.v-full`/`.v-calm` spans swap under `prefers-reduced-motion` (here heading becomes "Tap to stay. That's it.", pull note says the pulls stay still); `.v-ptr`/`.v-tch` swap under `(hover:none)` ("Tap near one"). Do not use `.mo` for this: it is the More stories band.
- Short phones hide three `.small.opt` notes that About the numbers repeats (minutes timestamps, team split, slowburn budget), so the chart gets more room.
- Hero lines fade out as they reach the nav (small scroll script in page.html).
- `#hold-out` is `aria-live="polite"` again. For B: please write "You stayed 4.2s." there on release.
- Theme patch applied: page `:root` maps work/open/p1..p3/quiet/shadow to the shared theme roles; build.py adds themes.css, theme-head and `data-story="movie"` on `<html>` to test.html. `themes.py --check` passes. Toggle repaints the canvas through the engine's existing `data-theme` MutationObserver; the `themechange` hook in engine.js is still Builder A's or the coordinator's to apply.

## Round 1 review fixes (Builder B, also covering A's list)
Engine (two small hooks, logged here): `measure()` now switches to the step after a `.part` opener once the opener's middle passes the middle of the screen, so the next scene arrives behind it; `hit()` may return `below: true` to put the tooltip under the pointer.
scenes-a: pull readout moved to `over` with a paper halo and frozen at its last value when fading (no more 999996.9s); distraction labels sit on the outer side of their dot, clamped to the stage; resting ring is p1 at 42% (visible in dark); jump frames keep 22px apart and 18px from the edge on phones, "hot dog fingers" sublabel on phones, counter seated above the top row in `over`; hero wobble scales with radius; minutes tooltips for top-of-ring dots open below the pointer.
scenes-b: slowburn rolls until p = .84 and every week has fully risen by about .9, so the total ends on $77,169,474 ($77.2M); phones: bullet bar first with a muted label, then "Weekly US gross" on the $10M gridline, bottom margin for the card's eye, cinema strip kept on short stages; no-data band is a quarter of the chart (inner ring band in cycle) at 2/16 dither and labeled; milestone callouts as weeks land (two pass, three returns stay; three on phones); awards labels on phones (short words) and one pattern on desktop (category, then who); tooltips name the Daniels for Director and Screenplay (not in research.json; from the accolades page, please audit); bagel rim in `bit`; clean pupil edge and glint; end clears the eye by 60% of the morph; cycle uses more of the stage; here: eye shrinks to sit inside the orbit, readout is a sticker on the eye's lower rim drawn above you and the trail, a ring of 139 minutes closes around the eye after 3s of holding and the distractions dim further, "You stayed 4.2s." goes into `#hold-out` on release ("Staying here." on a reduced-motion toggle on). "pulls are illustrative" stays on canvas at 1440 only (no room at 390/360; each distraction tooltip says illustrative, and the release message says so).
Not done: cut's stray falling dot under the numeral (A8). Canvas long-press callout is blocked from JS (style on #cv), not CSS.

## Round 3 (Aaron's changes, Builder B owns src and data)
- Structure: five ring segments (opening 1 to 12, Part 1 13 to 88, Part 2 89 to 130, Part 3 131 to 132, title card and credits 133 to 139 as hollow gray dots). Part 3 and credits tooltips say approximate. Source IMDb crazy credits (blocks automated fetch; coordinator's summary recorded in research.json).
- Cut: 165 first cut (Paul Rogers, MovieWeb), 26 minutes, 16%. 38 days from Scheinert in Filmmaker Magazine.
- Jump: each frame names its universe with a source in the tooltip; dotted original icons (rewind, washer, hot dog, film strip); you land in the lower right so the icon stays visible. 1.85:1 as everyday life is an inference from the disc spec; 2.39:1 is "the big action moments" (Seiple on Waymond's fight), no named universe found for Scope.
- Bagel and eye are literal black #15171a and white in both themes, with the bit rim on the bagel.
- Card eyes follow the mouse (per-eye --ex/--ey from engine.js), rest on leave or touch, static for reduced motion.
- Team scene, its card, DATA.vfx and all "five people" references removed. Homepage card dek in /home/claude/site/index.tpl.html still says "5 people" (not edited).
