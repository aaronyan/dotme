# NOTES-C: page, copy, a11y, data (Builder C)

Shipped at 22:30 so A and B could start: `src/data.js`, the `/*DATA*/` marker, the full skeleton (every step, sub-step, quote step, control id, live region). Everything below is the state at the end of round 1.

## Round 1 summary

**Built**
- `src/data.js`: the `DATA` contract. Day ring 21 rows, 144 slots by largest remainder (sleep 54, work 20, TV 16, laundry 1, admin 1). `real` holds meditation (series B only), loneliness (Aug 2024 wave) and kindness (worldwide).
- `src/page.html`: final-draft copy for all 15 cards and 7 quote steps, plus controls, live regions, text twins, the hidden day table and Oscars list (both generated from `DATA` at build time), `.v-full/.v-calm` and `.v-ptr/.v-tch` swaps, the `data-lost` and `data-hold` styles, nav colours for `all` and `letgo`, and About the numbers, rewritten from scratch.
- A null `DATA.real.<key>` removes its sentence from the card and the twin (`[data-real]`), so the copy always matches the picture.
- `build.py` fails on: dashes, `light-dark(`, "illustrative" or "paperwork" in the steps, `$` plus a digit in the steps, a quote step over 14 words, a missing control id or task button, an unknown `{PLACEHOLDER}`, day slots not summing to 144, or wrong genre, Oscar, task or frame counts.
- `tools/`: `shoot.py`, `measure.py`, `kbd.py`, `ovf.py`, plus `theme.py` (toggle mid-page), `twins.py` (canvas off, twins on), `site_sim.py` (assemble's `story()` and `fill()` on a copy), `stub.py` (stub scenes for layout work), `sheet.py` (contact sheets).

**Passing now:** build; `measure.py` at all three sizes in light and dark; `ovf.py` (6 runs); `theme.py`; `site_sim.py`; `kbd.py` at 1440x900 and at 390x844 with reduced motion (one tooling note below); no console errors in any run.

**Known issues and limits**
1. **Fonts can't load in this sandbox** (Google Fonts returns 403). Measurements use the fallbacks: Gelasio for Newsreader, Inter for Geist. Newsreader is narrower than Gelasio, so real cards should come out a little shorter. Worth one check on a machine with network.
2. **Links not checked live** (all outbound requests are blocked). Every URL in About the numbers is copied from `plan/data/*`, REAL-WORLD.md, FUN-FACTS.md or v1, and `grep` confirms each one is there.
3. **Gutter not measured** yet: needs A's `window.EEAAO` hook. By construction, A's `stage()` ends exactly `gut` above the card.
4. `kbd.py` reports "no live message" for the first task button. A writes "You stayed N s." when the next task takes over, so the message does arrive, just after the tool reads it.
5. **Short phones (max-height 700px):** a few phrases marked `.opt` drop out so cards fit 34svh without shrinking body type. The heading steps down to 20px. See "Short-phone cuts".

**Screenshots** (all in `shots/r1/c/`)
- Every step at three sizes in both themes: `<scene>[_sub]_<W>x<H>_<theme>.png`. Contact sheets are in `sheets/`.
- Reduced motion: `*_390x844_light_rm.png`, `*_1440x900_dark_rm.png`, and `sheets/sheet_rm*`.
- Theme toggle: `theme_*`. Canvas off: `twins_390_light.png` and `.txt`.
- Early stub runs: `stub1-3/`, `try1-2/`.

## Measured spacing (tools/measure.py, light and dark identical)

| Size | Card height max (cap) | Space under (target) | Solo scroll before next card (min 35svh) | Body words max (budget) | Reserved zone |
|---|---|---|---|---|---|
| 1440x900 | 248px (251 effective, see A10) | 62.6 to 63.4 (63.0) | 81svh | 40 (55) | clear |
| 390x844 | 270px (287) | 41.6 to 42.4 (42.2) | 79svh | 40 (40) | clear |
| 360x640 | 217px (218) | 31.6 to 32.4 (32.0) | 80svh | 40 (40) | clear |

Steps: 150 / 140svh, tall 300 / 280, quote 100, `.steps` bottom padding 60 / 50svh (all CSS). Cards enter after `35svh + under + 16px`, so every step has at least 79svh with no card on screen. Word counts cover body text only; headings are counted apart (5 to 11 words).

## Contrast pairs (tokens from themes.css)

| Pair | Light | Dark |
|---|---|---|
| ink on raised (card text, focus ring on cards) | 15.9 | 14.8 |
| ink on paper (quotes) | 15.9 | 17.1 |
| muted on paper (quote credit) | 7.3 | 7.9 |
| on-field on field (hero, quotes, sign-off, focus ring on the field) | 12.0 | 9.4 |
| on-you on mark (pressed button) | 11.6 | 11.6 |
| ink on surface (About the numbers) | 14.3 | 14.8 |
| muted on surface (footer) | 6.6 | 6.8 |

Fixed during the round: pressed buttons used ink on `--mark`, which stays `#e1d7ff` in dark, so the label came out at 1.3:1 (B saw this too). They now use `--on-you`.

## Number audit

| Value | Where on the page | Source |
|---|---|---|
| 11 genres, 4 sources; 3 on all four | card 1, twin, About | genres.csv |
| 7.5% (2002), 17.3% (2022); about 1 in 13 and 1 in 6 | card 2, twin, About | meditation-nhis.csv series B (NIH, Nahin et al. 2024) |
| 150, 75, 47 seconds | card 3 ("about every 47 seconds"), twin, About | attention.json (Gloria Mark) |
| 46.9%, about 47% | card 4, twin, About | attention.json (Killingsworth and Gilbert 2010) |
| 2,250 adults | About | attention.json |
| 20%, one in five; 0.5% per dot, 40 of 200; 17% to 25% range | card 6, twin, About | gallup-loneliness-us.csv (latest wave Aug 27 to Sep 4 2024) |
| 144 ten-minute slots; laundry 1, admin 1; about 10 minutes each | card 7, twin, table, About | atus-day-ring-2025.csv (0.17 h each) |
| about 2 minutes (financial management) | `DATA.day.adminNote`, About | taxes-in-atus.json (0.03 h) |
| about 47 (2003) and about 35 (2025) minutes socializing | `DATA.day.socialNote`, About | atus-socializing-2003-2025.csv (0.78 h, 0.58 h) |
| 2020 has no annual figure | About | atus-socializing-2003-2025.csv header |
| 12 hours for an average Form 1040 | About only | taxes-in-atus.json / chores.json (IRS) |
| Day table minutes (541.8 ... 16.2) and slots | hidden table | atus-day-ring-2025.csv, minutes = hours x 60 |
| 56% (2024), 41% (2006), worldwide; about 1,000 adults in about 140 countries | card 9, About | gallup-helped-stranger-2006-2024.csv (144 countries in 2024) |
| 11 nominations, 7 wins; categories and nominees | card 10, twin, list, About | oscars-2023.csv |
| about twenty years away (Quan) | card 10, About | FUN-FACTS 26 (Slashfilm, Wikipedia) |
| 4:3, 1.85:1, 2:1, 2.39:1 | twin, About, `DATA.frames` | data/research.json aspect_ratios (sources in About) |
| 2023 Academy Awards | twin, About | oscars-2023.csv |

Nothing on the page counts film minutes, cut length, money, cinemas or the overall awards tally (build check plus a grep of the built page).

## Short-phone cuts (max-width 599 and max-height 700, so 360x640)

- tabs: "In the first ten minutes, all six of these" becomes "All six"; "now" drops.
- jump: ", and it's brilliant" drops.
- cycle: "Then the day comes around again." drops.
- bagel: the two color descriptions drop. It still says bagel = nothing matters, eye = kindness, same shape with the colors flipped.
- letgo: "When someone I love is struggling, I want to fix everything." drops.

## Site hand-off

- **Field scenes:** `hero`, `all`, `bagel`, `letgo`, `here`, `end`. The shared nav and arrow know `hero`, `end`, `bagel` and `here`. page.html adds `all` and `letgo` for `.sn` (`--sn-f/--sn-b`) and `.sa:not(.sa-paper)` (`--sa-f/--sa-b`), from tokens. Checked in the site sim: the nav is `on-field` on all six.
- **Reserved zone:** the bottom right 64px (`--ctl`) plus safe area stays clear at every test size. Phone cards end their last line with a 48px invisible spacer; the second row of task chips and the quote credits keep 48px right padding; buttons are left aligned. The page uses `viewport-fit=cover`, so `env(safe-area-inset-*)` resolves.
- **Hero peek:** dropped. The hero is a plain 100svh, so the first card waits its full solo time. The shared peek can be added by the site.
- **Placeholders:** only `{HOME}`, `{MOVIE}` and `{W_lessons-from-laundry-taxes-and-bagels}` are left (build check). The site sim fills the essay link as `../writing/lessons-from-laundry-taxes-and-bagels/`.
- **`<footer>`:** quote credits use `<p class="by">`, never `<footer>`, so the More band still lands before the page footer. The site sim asserts it lands after the steps.
- **test.html** now also injects `story-arrows.tpl.html`, as assemble.py does.

## For A

1. (Open) `window.EEAAO = {ST, CTL, scene, SUB}` getters, so `measure.py` can check the gutter and ink-in-stage.
2. At `all/1` about 15% in, the card says "That yellow dot is yours" before the dot has dropped (`all_1_1440x900_light.png`). Consider dropping it earlier in the sub.
3. The first task button's "You stayed" message only arrives when another task takes over (see Known issues 4). Fine if intended.
4. Desktop card height: top 76 + stage 470 + gutter 40 + under 63 leaves 251px for a card, not MOTION's 270. Your clamp (stage wins) is right. Every card is 248px or less now.
5. The short-quote activation bug I flagged mid-round is gone in the current engine (every quote step turns on).

## For B

1. `#letgo-btn` reads "Let go" with `aria-pressed=true` at rest (`letgo_390x844_light.png`). A toggle with `aria-pressed` should keep one label, or swap the label and drop `aria-pressed`. "Hold on" pressed or not pressed would read cleanly.
2. The ring's order is now B's colour grouping, not `DATA.day.order`. The hidden table says "grouped by activity" and no longer claims ring order. If you want them to match, tell me the order and I'll put it in `DATA.day.order`.
3. At 1440x900, `cycle` about 15% in, the drum sits in the left half of the stage (`cycle_1440x900_light.png`). Probably the strip mid-roll, but worth a look.
4. Pressed and held button contrast is fixed on my side (see Contrast).

## Open questions for the Director

1. Card budgets count body words only, not the heading. With headings counted, cards 2, 6 and 9 run 44 to 46 on phones.
2. Short-phone cuts (above): OK to cut words at 360x640 rather than shrink type?
3. The 2.39:1 frame is still "Big action" in `DATA.frames`, pending Aaron's name.
4. Card 5 keeps Aaron's essay line about the butt plug fight ("and, yes, a fight over butt plugs"). Keep it, or swap in "trophies"?

## Round 2 summary (after REVIEW-1)

**Must-fixes, all closed**
- **C1, tabs:** "In the first ten minutes" is now "In the opening scene" (short phones still read "All six"). The page has no film minutes left.
- **C2, jump:** opens with "Evelyn learns she can hop into other lives." and drops ", and it's brilliant". 30 words, and it fits at 360x640 without cuts.
- **C3, card 2:** opens with "It's about where our attention goes." I didn't use the Director's "My favorite reading: it's about where we put our attention." for two reasons. It repeats the heading ("My favorite way to read it"), and with it the body comes to 43 words even after cutting "I'm not alone:". "I'm not alone:" is cut. The body is now 40, on budget.
- **C4, ring order:** `DATA.day.order` now holds B's ring order: sleep and care; work and school; laundry first through admin last in chores; then TV and free time. I checked it in node against B's own `DAY` code: identical. The hidden table caption says "grouped by activity". The jump text twin now describes the four named frames first, then the push-in and the jumps, then all four again.
- **C5, let go:** the markup keeps one label, "Hold on", with `aria-pressed`. B's `lgSync` no longer swaps the label. The twin now says "Let go, or press Hold on again" and mentions the scroll fallback.

**Nice-to-haves**
- **C6:** `all` sub 0 is now `.tall.t200` (200svh), so A's fuse follows the scroll.
- **C8:** `measure.py` now reads `window.EEAAO.ST`. The gutter measures exactly 28 on phones and 40 on desktop at every card. Stage heights are above the minimums.
- **C7:** not possible here (Google Fonts returns 403). This is still open for a machine with network.
- **Tools:** default output is now `shots/r2/`. `theme.py` uses a real click on the nav toggle with a 900ms wait. Six toggles at the top, in `cycle` and at the end gave no errors.

**Checks:**

| Check | Result |
|---|---|
| Build | passes |
| `measure.py`, light and dark, 3 sizes | 0 misses (card max 248 / 270 / 217px; under 63 / 42 / 32; solo 79 to 81svh; body words 40 or fewer) |
| `kbd.py` 1440x900, and 390x844 with reduced motion | 0 problems; every task button now announces "You stayed N s." (A2) |
| `ovf.py` | ok, 6 runs |
| `site_sim.py` | ok |
| `theme.py` | ok |
| Console | no errors in any run |

**For B:** under reduced motion, `#hold-btn` still swaps its label ("Stay here" / "Let go") while also setting `aria-pressed`. That's the same pattern the review flagged on `#letgo-btn`. One label, "Stay here", with `aria-pressed` would fix it. If you change it, I'll match the card copy ("Tap the button").

**Screenshots** (in `shots/r2/c/`):
- After: every step at 3 sizes in both themes, plus reduced motion (`*_rm.png`), the theme toggle (`theme_*`) and canvas off (`twins_390_light.png`). Contact sheets are in `sheets/`.
- Before: the same names in `shots/r1/c/`. The ones that show the C fixes are `tabs_*`, `jump_*`, `all_1_*` and `letgo_*_rm`.

## Round 3, for A (posted 23:58): the 86px rule and stage minimums

- `--under` is now `86px + env(safe-area-inset-bottom)` at every size (page.html, `#probe .p-under`). Your `LAY()` already reads it.
- With 86 under, the current stage minimums leave little room for cards. Card cap = H - 86 - (top + minSt + gut):
  - 1440x900: 900 - 86 - (76 + 470 + 40) = 228. Today's tallest card is 248.
  - 390x844: 844 - 86 - (62 + 430 + 28) = 238. Today's tallest is 270.
  - 360x640: about 214 with your ~250. Today's tallest is 217.
- **Proposal: stage minimum 440px at 1440x900, 380 at 390x844 and 250 at 360x640.** That gives caps of 258, 288 and 214. All current cards fit except a 3px trim at 360, which I'll do with `.opt`. Phone formula, if useful: `cl(250 + (H - 640) * .64, ...)`.
- If you'd rather keep a bigger stage, tell me the numbers and I'll cut copy to fit.
- Rail: cards and quotes now keep text 26px (phones) and 50px (desktop) from the right edge in CSS. Canvas ink is yours (A3).

## Round 3 summary (after REVIEW-2, layout only)

**C1, the 86px rule: done**
- `--under` is `86px + env(safe-area-inset-bottom)` at every size, for cards and quotes.
- The 48px last-line spacer, the chip-row padding and the quote-credit padding for the old bottom-right reserve are gone, along with `--ctl` and `.p-ctl`.
- New `--rail` token: 26px on phones, 50px on desktop, exposed as `#probe .p-rail` for A.
- Quotes, hero, part openers, About the numbers and the footer keep their text inside the rail clearance. Part titles now use `clamp(46px, 11vw, 176px)`.
- At 360x640 the card padding is 9/10px, so the four tallest cards (217px) fit the 250px stage without cutting words.
- Measured under-space: 85.6 to 86.4px at 1440x900, 390x844 and 360x640.
- The arrow sits clear below every card and quote in every screenshot. Hero text ends 27px above it at 360x640.

**C2, `measure.py`: done**
- The under target now comes from the probe (86).
- The reserved-zone check is replaced by:
  - text or controls in the arrow's real box;
  - card text inside the rail clearance;
  - canvas ink in the rail strip (a pixel read of the canvas over the stage's rows);
  - `ST` reaching into the rail.
- Stage minimums checked are 440 / 380 / 250.
- Result: 0 misses for v2 text and controls. The 2 remaining misses are canvas ink from A's `rocks` scene in the rail strip (15px of ink at 390x844, 36 at 360x640).

**C3, `kbd.py`: done**
- Shared site controls (nav, arrow, rail, More band) are listed apart and not counted.
- v2 controls: 0 problems at 1440x900, and at 390x844 with reduced motion.
- The rail's 22 stops are under 44px; that's site-side, as agreed.

**C4, hold label: done.** B's reduced-motion label is now "Stay here" all the time, with `aria-pressed`. The card's reduced-motion copy now reads "Tap Stay here, and the six tabs can wait." The twin says the button works as an on/off switch with reduced motion.

**Other checks:** build, `site_sim.py` and `ovf.py` (6 runs) pass. No console errors in any screenshot run.

**For A:** `rocks` draws in the rail strip at 390 and 360 (the horizon line and the right rock). See `shots/r3/c/rocks_360x640_light.png`.

**For B:** check the `cycle` labels near the rail at 360x640 ("Bills and household admin"). My tool only checks canvas ink while a card is at rest, so a label that moves in later won't be caught.

**C5, real-font check:** still open. Fonts are blocked in this sandbox.

**Screenshots:** every step at 3 sizes, light and dark, plus reduced motion at 390x844 light, in `shots/r3/c/`. Contact sheets are in `shots/r3/c/sheets/`.

## Round 4, for A and B (posted 00:40)

- **Card 2 is gone.** The steps are now: `all` (one normal step) → `#part-1` → `tabs` → `#part-2` → `jump` (no longer tall) + quote → `rocks` + quote → `find` + quote → `#part-3` → `cycle` + quote → `bagel` → …
  - `DATA.real.meditation` is deleted from `data.js`.
  - build.py now fails on "Vipassana", "meditat", "fanny" or the old bagel title in page.html or data.js. It only *warns* when they turn up in scenes or engine files, so your builds keep working mid-change. Scenes-a still mentions meditation (`MED`, a comment) as of 00:38.
- **Part openers** have ids `part-1` to `part-3` and are 100svh tall.
  - The card after each opener has `margin-top: calc(84svh + 24px)`, so the opener has fully left the screen by the time that card reaches the 84% line (where the arrow lands it). `measure.py` asserts both.
  - The quote blockquotes carry `data-card`, so the shared arrow lands on them like on cards.
- **A, `#rocks-btn`** is relabelled "Make a rock hop". It should trigger the same hop as tapping a rock, and announce something short in `#rocks-out`, e.g. "The big rock hops." The rocks twin now describes the eyes and the hahaha bubble.
- **A, tabs card:** "All six pull at Evelyn at once. The yellow dot is you. On a computer, we now switch screens about every 47 seconds." Under reduced motion it adds ", though here they hold still". No v-calm text is needed on the canvas.
- **B, slider:** please point the slider at `aria-describedby="flip-help"`. That help text is in the bagel card ("The slider under the picture goes from bagel to googly eye. Drag it, or use the arrow keys, and the page scrolls along with it."). Accessible name: "Bagel or googly eye". `aria-valuetext`: "Bagel", "Halfway", "Googly eye".
- **`tools/perf.py`** reproduces B1. Usage: `python3 tools/perf.py find,cycle,kind 390x844 --rate 4`, or add `--url /home/claude/out-v2/aaron-site/everything-on-a-bagel/index.html` for the site build. It reports median, p95 and worst frame gap, scrub and rest separately, with script, style and layout time.

## Round 4, humanizer replacements for A and B (posted 00:58; please paste once your own changes are in)

Exact old → new strings. Everything else in your files passed the humanizer read as of 00:57. I'll re-read your files after your round 4 summaries land and add to this list if anything new appears.

**For B (scenes-b.js)**
1. `<b>Softened</b>It came in swinging. Kindness got there first.` → `<b>Softened</b>It came in swinging, got a googly eye and calmed down.` (the old ending was a saying that sounds deep)
2. `<b>A googly eye</b>Waymond sticks these on things. Same shape, flipped: a choice to see the good. Tap to flip it.` → `<b>A googly eye</b>Waymond sticks these on things. It's the bagel with its colors flipped, and it stands for seeing the good. Tap to flip it.` (colon before a reveal, plus an abstract noun pile)
3. `Your day, going round like a wash.` → `Your day, going around like a load of laundry.` (American "around"; plainer)

**For A (scenes-a.js)**
- No changes needed. "That's you. More exactly, your attention." and "Small, like the rest of us." read like Aaron.

## Round 4 summary (Builder C, REVIEW-3)

**C1 to C8: all done**
- **C1:** card 2 is gone, with its twin, `DATA.real.meditation`, the About paragraph and the NIH link. `all` is one normal step.
- **C2:** card 1 ends "It's my favorite movie, so let's walk through a few of my favorite themes."
  - Hero dek: Aaron's own essay dek, "What *Everything Everywhere All at Once* taught me about attention, absurdity and choosing kindness." The attention-only dek no longer fit without card 2.
  - The yellow dot is introduced in card 1's twin and in the tabs card.
- **C3:** tabs copy and twin now describe v1's pull. Reduced motion adds ", though here they hold still".
- **C4:** jump is no longer tall. The `data-lost` styles are gone, and the twin describes static frames.
- **C5:** the rocks twin covers the eyes, the "hahaha" bubble and the hop. The button is "Make a rock hop", wired by A.
- **C6:** the part openers have ids `part-1` to `part-3` and fill the screen (100svh).
  - The card after each opener waits `84svh + 24px`, so no opener is on screen when the arrow lands that card.
  - The quotes carry `data-card` for the arrow.
  - `measure.py` asserts both, and they pass at all three sizes.
- **C7:** "It's all about perspective" (the heading feeds the rail label), plus the slider help text `#flip-help`. B's slider points to it.
- **C8:** the fanny pack is gone.
- **C9:** not needed, since B kept 200 dots.

**C10: tools**
- `build.py` fails on "Vipassana", "meditat", "fanny" or the old bagel title in my files (it warns for A and B files), on an `all` sub 1 step, and on a tall `jump`. All are clean now.
- `measure.py` checks the part openers.
- New `tools/perf.py`: CDP CPU throttle, wheel scrub then rest, frame gaps plus script, style and layout time; `--url` points it at the site build.

**C11: humanizer, last.** See `plan/HUMANIZE-V2.md`.
- Four edits applied in my files.
- Three exact replacements posted for B (`Softened`, the googly-eye tooltip, "going round like a wash"). B finished without pasting them, so they are still open.

**Checks**

| Check | Result |
|---|---|
| Build | passes |
| `measure.py`, light and dark | all cards and openers pass |
| `ovf.py` | 6 runs ok |
| `kbd.py`, v2 controls | 0 problems at 1440x900 and at 390x844 with reduced motion |
| `site_sim.py` and `/tmp/assemble_v2.py` | ok |
| Console | no errors in 7 screenshot passes |

**For B**
- The bagel slider (`#bagel-slider`) is `display:none` until the bagel scene is active. `kbd.py` never reaches it by Tab from the top of the page; it only shows up once the scene is on. Consider keeping it in the tab order (visually hidden, not `display:none`) or placing it after `#flip-btn`.
- Please paste the three humanizer replacements.

**Screenshots** (`shots/r4/c/`)
- Every step at 3 sizes in light and dark, plus reduced motion at 390x844 light. Contact sheets are in `sheets/`.
- Before and after pairs in `notes/`, named by my guess at the note numbers: n1 card 2, n7 perspective, n8 kindness, n9 card 1.
- C7 (real fonts) is still open.

## Round 5, for A and B (posted 10:00)

- **A:** I'm removing all three `.part` openers (`#part-1` to `#part-3`) from page.html, and the `.part + .step` margin rule with them. Please drop any engine or scene hooks for `.part` (the `PARTS` hand-off, the "next scene arrives at 40%" rule). Card headings move from `h3` to `h2`, because without the part `h2`s the outline would jump from `h1` to `h3`. If anything in your code queries `h3`, switch it to `h2`. The shared arrow reads `h1,h2,h3`, so it's fine.
- **B, `#letgo-btn` semantics (proposal):** the label is "Let go", and it is always "Let go".
  - `aria-pressed="true"` means *you have let go* (released); `false` means *you are holding on*.
  - So the scene should start with you holding on (tether shown, button not pressed). Pressing it lets go (`true`, "You let go." then "She came back by herself."). Pressing again grabs her back (`false`, "Holding on.").
  - Under reduced motion the same toggle applies, with no shake.
  - If you'd rather keep the scene starting free, then "Let go" can't be the first action. Tell me and I'll match whatever you pick. My markup starts at `aria-pressed="false"`, and the twin describes the proposal.

## Round 5 summary (Builder C)

**Copy.** Aaron's headlines and bodies are in, with a light polish and fixes for obvious typos. Before and after is in `plan/HUMANIZE-V2.md`.
- "Hi there!" is gone (build check added).
- The perspective card keeps his "!" and "?" contrast exactly.
- Every card fits its phone size; short versions are below.

**Phone fit**
- `.dt` / `.ph`: desktop-only and phone-only words (under 600px wide).
- `.opt` / `.opt-alt`: the 360x640 versions.
- Phones drop, in full:
  - tabs: "Research shows that"
  - letgo: the "When someone I love..." clause
- 360x640 shortens further:
  - tabs: "Evelyn gets pulled six ways."
  - jump: a shorter version
  - rocks: "Look closely..." drops
  - bagel: "is a black hole. It" drops
  - letgo: "Change has to come from Joy." and "support them" drop
  - here: "The world still demands her attention, but" drops
- Short-phone card padding is now 8/9px.

**Structure**
- All three part openers and their CSS are gone. A removed the engine side; the arrow now walks card to card.
- Card headings are `h2` now that the part `h2`s are gone (`measure.py` and the arrow read them).

**Let go.** The button label is always "Let go". `aria-pressed="true"` means you have let go, as B built it. The twin follows B's behaviour: she starts tethered, Let go or a tap drops her in, she comes back by herself, pressing again holds on, and scroll plays it once.

**Hero (Aaron's clash note)**
- The title, dek and byline sit on a soft panel in the field colour (`.hero-pan`, rounded, 14px field halo), so the ring never draws through the text.
- The text fades over the first 22% of a screen of scroll, the panel stays solid until 20% and is gone by 30%, so letters are never half over a scene.
- On short phones the hero block sits higher (48svh), so the byline clears the arrow.
- At the first arrow stop the hero is at opacity 0 at all three sizes and both themes. This fixes A's "By Aaron Yan over the chips" note.
- Shots: `shots/r5/c/hero_*`, `hero_sheet.png`.

**For A:** the rocks "hahaha" bubble timing (2.25s after scene start, so an arrow arrival at about 1.7s sees eyes but no bubble) is in your scene, not page.html. Suggest popping it with the eyes, or at about 1.2s.

**Checks**

| Check | Result |
|---|---|
| `build.py` | passes |
| `/tmp/assemble_v2.py` | passes |
| `site_sim.py` | ok |
| `measure.py`, light and dark | all cards pass |
| `ovf.py` | 6 runs ok |
| `kbd.py`, v2 controls | 0 problems at 1440x900, and at 390x844 with reduced motion (slider reached by Tab) |
| Console | no errors in 7 screenshot passes |

Screenshots are in `shots/r5/c/` (every step at 3 sizes, light and dark, plus reduced motion), with sheets in `sheets/`.

## Round 6 (live copy edits, Builder C)

**Copy**
- Aaron's perspective and letting-go text is in word for word. The new letting-go headline is "Letting go is not giving up".
- The 47-second mark is gone from the `here` twin. About the numbers still cites the 47 seconds for tabs.
- "From here on, the second dot stays with you." is removed from the `find` twin.

**Rename.** The story is now "Your attention is everything": `<title>`, hero h1 and footer. The hero dek is unchanged.
- The h1 is now `clamp(36px, 10.5vw, 88px)` with a 64rem block, so it wraps in two balanced lines at 1440x900, 390x844 and 360x640.
- The byline clears the arrow at all three sizes (`shots/r5/c/hero_title_sheet.png`).

**Fit**
- Desktop card padding is 16/14px, so the perspective card stays under the arrow line.
- Phones drop "Same words, totally different feeling."
- 360x640 uses a shorter perspective line (the bagel line without "is a black hole", same quotes, keeps "Perspective can change everything.").
- 360x640 drops "to keep Joy out of the bagel" and "The change has to come from Joy." from letting go.

**Checks**
- Every card height, the arrow clearance and the rail clearance pass.
- `measure.py` still reports one kind of miss: the word budget, on letgo at all three sizes (56 words at 390x844 and 1440x900, 42 at 360x640) and on perspective at 390x844 (43). That's Aaron's verbatim text, kept on purpose.
- `assemble.py` passes; `ovf.py` 6 of 6.
- **Jump card (Aaron, word for word):** the headline is "Our attention can drift, too", and the body is his text with the period inside the closing quote.
  - It fits at 1440x900 and 390x844 as written.
  - At 360x640 only, ", and the film gives each one its own aspect ratio" drops (the card was 18px over). The card is now 214px.
  - `measure.py`'s 5 remaining misses are all the 40-word phone budget on Aaron's verbatim cards: jump at 390x844 (46), perspective at 390x844 (43), and letgo at all three sizes. Every height, arrow and rail check passes.
