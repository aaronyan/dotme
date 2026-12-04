# Plan: an Everything Everywhere All at Once data story

Creative direction and research for a fourth story on Aaron Yan's site. Numbers live in `data/research.json` (each with a source URL and a confidence). House rule for every builder: no em dashes anywhere.

## Titles and deks

1. **Everything on a bagel** (preferred). Dek: "My favourite film, counted in dots: 139 minutes, 5 people, 55 weeks, and one place to put your attention."
2. **Laundry, taxes and 139 dots.** Dek: "What the numbers behind Everything Everywhere All at Once taught me about paying attention."
3. **Of all the places I could be.** Dek: "A film about everything, told with one ring of dots and one yellow one: you."

## Concepts considered

- **A. The ring (chosen).** One ring of dots is the whole story. It is the 139 minutes of the film, then the frames of the multiverse, then 500 effects shots, then unrolls into 55 weeks of box office, then rolls back up. Black ring with a light centre is the bagel. The reader's yellow dot sits in the hole, and when they hold still it becomes the pupil of a googly eye. Same dots, different reading.
- **B. The slow burn.** A pure box office piece: 10 cinemas to 2,220, word of mouth as connection. Strong data, but it only touches one of Aaron's themes.
- **C. A thousand Evelyns.** A branching tree of simulated life choices. Almost entirely invented data, which breaks the site's honesty rule.

A wins because it has real data in every act, keeps B's best chart as its centrepiece, and makes the bagel versus googly eye idea the literal mechanism of the graphic.

## The chosen concept

Three parts, named like the film and like Aaron's post: **Everything** (attention scatters), **Everywhere** (the film and its small team go everywhere), **All at Once** (it all comes back to one place). The reader's yellow dot is their attention. In Part 1 distractions tug it out of the ring. In Part 2 it verse-jumps between charts. In Part 3 the reader presses and holds to stay put, the distractions go quiet, and the ring closes around the dot as an eye. The emotional line is Aaron's: we all verse-jump, insignificance is a gift, and the mundane, shared, becomes extraordinary.

Quotes: at most two, both from the film and both already in Aaron's post, each under 15 words and attributed to the film: "We're all small and stupid." (scene 8) and "Of all the places I could be, I just want to be here with you." (scene 11). No other dialogue, no stills, no actor likenesses. Shapes only.

## Data inventory

| Dataset | Status | Confidence | Source |
|---|---|---|---|
| Weekly US box office, 39 reported weeks across 55, with cinemas and running total | Complete | High | https://www.the-numbers.com/movie/Everything-Everywhere-All-at-Once-(2022) , cross-checked with https://www.boxofficemojo.com/release/rl3861218049/weekend |
| Budget (reported $14M to $25M), worldwide gross (about $143M to $145M), milestones (passed Uncut Gems 21 May 2022, Hereditary 9 June, $100M on 31 July) | Complete, ranges | Medium | https://en.wikipedia.org/wiki/Everything_Everywhere_All_at_Once and The Numbers |
| Runtime 139 min, first cut about 170 min, 38 shooting days | Complete | High | Wikipedia; https://blog.frame.io/2022/04/13/art-of-the-cut-everything-everywhere-all-at-once/ |
| Part structure: fake ending in minute 86, Part 2 starts minute 89, "laundry and taxes" in minute 109 | Partial | Medium | https://trustory.fm/everything-everywhere/minute-89-we-put-everywhere-on-a-bagel/ ; https://poddtoppen.se/podcast/1766426146/every-minute-of-everything-everywhere-all-at-once/minute-86-we-put-the-end-on-a-bagel ; https://podcasts.apple.com/us/podcast/id1766426146 |
| Part 3 start minute | **Not verified** | Low | Must be checked against the film (see open questions) |
| Effects: 5 core people, almost 500 shots, 6 or 7 bagel shots with 30+ versions each, After Effects | Complete | Medium to high | https://www.thewrap.com/everything-everywhere-all-at-once-vfx-supervisor-zak-stoltz-interview/ |
| Aspect ratios: 4:3, CinemaScope, 1.85:1, 2:1 (only 2:1 is tied to a named universe) | Partial | Medium | https://digitaltrends.com/movies/larkin-seiple-everything-everywhere-all-at-once-interview ; https://www.cined.com/across-the-multiverse-world-building-cinematography-of-everything-everywhere-all-at-once/ |
| Oscars: 11 nominations, 7 wins, by category | Complete | High | https://en.wikipedia.org/wiki/List_of_accolades_received_by_Everything_Everywhere_All_at_Once |
| All awards: 343 wins from 684 nominations | Tally, shifts over time | Low | Same page |
| Letterboxd: 4.6 average and all-time number one within three weeks; highest rated of 2022 | Snapshots only, no time series | Medium | https://www.gamesradar.com/everything-everywhere-all-at-once-letterboxd-highest-rated/ ; https://thewrap.com/letterboxd-2022-in-review-most-watched-film-the-batman |
| Named universes: 11 in one editorial ranking | Not a real count | Low | https://collider.com/everything-everywhere-all-at-once-best-alternate-realities-ranked/ |
| **Cut count and average shot length** | **Not found.** Do not state one. | n/a | Context only: https://stephenfollows.com/many-shots-average-movie/ |
| Character screen time, minutes per language | Not found. Do not chart. | n/a | Languages listed on Wikipedia only |

Simulated elements (the distraction pulls, the hold timer) are labelled "illustrative" on the canvas and in "About the numbers".

## Storyboard (12 scenes)

Card copy is direction, not final text. Voice: warm, plain, "I", short sentences, "X, so Y", one exclamation mark in the greeting and one in the sign-off.

**0. `hero` (field).** Canvas: purple field, a ring of 139 dots slowly turning like a washing machine drum, yellow dot in the hole. Title, dek, byline. Hint: "Scroll. That yellow dot is you." Hover on yellow: "You. More exactly, your attention."

**Part 1: Everything**

**1. `minutes`.** Copy: "Hi there! This is my favourite film, one dot per minute." Introduce the ring: 139 minutes, three parts, and the parts are lopsided on purpose. Canvas: ring on paper, dots tinted by part: minutes 1 to 88 as Part 1, 89 onward as Part 2, the last few as Part 3. Three ticked labels outside the ring. Hover a dot: "Minute 109. Part 2: Everywhere. Laundry and taxes." (annotated minutes: 1 to 10, 86, 89, 109; others show minute and part). Transition from hero: field fades to paper, ring persists.

**2. `pull` (interactive, illustrative).** Copy: the first ten minutes, as in Aaron's post: taxes, laundry, a party, a father, a daughter, a husband. "We've all been there." Canvas: the first 10 dots glow. Six labelled distraction dots orbit outside the ring and take turns tugging the yellow dot out of the centre on a springy trail. A mono readout counts "longest time on one thing: 0.8s". Interaction: moving the pointer or finger near a distraction makes it tug harder; it runs by itself with no input. Hover a distraction: its name and "Illustrative, not data."

**3. `cut` (tall, scrubbed).** Copy: "Cut 31 minutes, so the rest could breathe." The first cut ran about 170 minutes; the team shot for 38 days and kept 139 minutes. Editing is choosing where attention goes. Canvas: ring grows to 170 dots, then as you scroll 31 dots drop through the hole and dither away while the ring closes. A small inner arc of 38 ticks for shooting days. Hover a fallen dot: "One of about 31 minutes cut. Source: editor Paul Rogers." Be honest in copy: nobody has published a cut count, so we do not quote one.

**Part 2: Everywhere**

**4. `jump` (interactive).** Copy: "We all verse-jump in our own way." Each universe got its own look, down to the shape of the frame. Canvas: the ring breaks into four frames drawn in dots at true proportions: 4:3, 1.85:1, 2:1, CinemaScope. The yellow dot hops between them leaving a dotted trail; tap or click a frame to jump there, and a mono counter shows "jumps: 7". Hover a frame: its ratio, and for 2:1 only, "Used for the hot dog universe, per the cinematographer." Scroll alone auto-jumps.

**5. `team`.** Copy heading in Aaron's verb-led style: "Made a multiverse with five people." Tie to his own phrase: a small but mighty team. Canvas: the frames dissolve into about 500 dots (shots) in five loose clusters around five square marks (people). Six or seven dots near the centre pulse with a "x30" tag: the bagel shots, redone more than 30 times each. Hover a square: "One of five artists who did most of almost 500 effects shots." Clusters are even splits and labelled illustrative; the totals are real.

**6. `slowburn` (tall, scrubbed; the centrepiece chart).** Copy: opened in 10 cinemas. Four weeks later, 2,220. The fourth weekend was bigger than the third, which almost never happens, so this is what people telling each other looks like. Connection, at scale. Canvas: the ring unrolls into a baseline; 55 weekly slots, 39 bars rise in order as you scroll, bit colour, with a thin stepped line for cinema count and a dashed rule at the reported $25M budget that the running total passes in week 5. Milestone callouts appear at their weeks. Gap weeks 29 to 44 drawn as dithered "no data". Hover or tap a bar: week dates, gross, cinemas, per-cinema, running total; hovered bar stays bright, rest dim. Note in copy that gross is not profit.

**7. `cycle`.** Copy: laundry and taxes. The film kept coming round: back in July, back in January, back the week after the Oscars. Cyclical chores, cyclical joy. Canvas: the bars bend back into the ring, now a radial chart of 55 weeks where bar length points outward; the three return spikes (weeks 19, 45, 52) are marked. The ring turns once, slowly. Hover: same tooltip as scene 6. Persisting elements move, they do not cut.

**8. `awards`.** Copy: 11 nominations, 7 wins, for a film with hot dog fingers. Then the first quote: "We're all small and stupid." (the film). Insignificance is a gift. Canvas: 11 large dots on the ring, 7 fill bright and 4 stay hollow; behind them a faint field of 684 small dots with 343 lit (label: "Wikipedia's running tally, approximate"). Hover an Oscar dot: category, and who it went to.

**Part 3: All at Once**

**9. `bagel` (tall, scrubbed).** Copy: the bagel is a black ring with a light centre. The googly eye is a light circle with a dark centre. Same shapes, opposite reading: "nothing matters" as despair, or as permission. Canvas: field returns (dark). Every dot from every earlier scene flies in to make a dense dark ring. Scrubbing inverts it: ring dots flood inward to form a light disc, and the centre opens into a dark pupil. A two-ended scale under it reads "bagel" to "googly eye" with the yellow dot riding along it. Pointer or tilt makes the pupil wobble.

**10. `here` (interactive, optional).** Copy: "Press and hold. That's it." The distractions from scene 2 return and tug. While the reader holds (pointer, touch, or Space/Enter on a real button), the tugging fades, the yellow dot settles into the pupil, and the timer from scene 2 now climbs: "here for 4.0s". Release and it drifts off again, gently, no failure state. Scrolling past without holding is fine; the card says so.

**11. `end` (field).** Copy: second quote, attributed, then Aaron's own last lines in his words: tomorrow is not promised, do not take it too seriously, be compassionate. Link to his original post. Sign-off suggestion: "Happy laundry and taxes!" (Aaron to confirm). Canvas: the eye blinks once, then becomes the slow drum from the hero. Then "About the numbers" (sources, what is approximate, what is illustrative, not affiliated with A24), then the shared More stories band.

## Visual system

- **Hue: WooCommerce Purple** (unused so far, and the strongest partner for the reader's yellow). Field `#3c087e` (80), dark mode `#5007aa` (70); bit `#d1c1ff` (10); mark `#e1d7ff` (5); working colour `#720eec` (50); deep ink for the bagel `#1f0342` (100); on-field text `#f2edff` (0). Part tints on paper: Part 1 `#720eec`, Part 2 `#a77eff` (30), Part 3 `#3c087e`. "No data" and missing states use the 4x4 Bayer dither, never alpha gradients.
- **You:** `#f2d76b`, only ever the reader's dot, its trail and the hold button. Neutrals are the site's Color Studio Grays.
- **Motif:** round dots on a ring (the other stories use morphing grids and ledger rules). People are small squares, so the "you" square in the nav still reads.
- **Layout twist:** the graphic is centred and the cards are centred beneath it on every screen size, so desktop and phone share one composition. Cards are round-cornered "stickers" (16px radius, 2px ink border, hard offset shadow in purple 50), each with a tiny CSS googly eye in the top corner whose pupil follows scroll direction. Part openers are full-width title cards on the field.
- **Type:** Geist for headlines and labels, Geist Mono for readouts and ticks, Newsreader for body and the two quotes (italic). Four sizes, nothing below 13px, sentence case.
- **Motion:** one cubic ease, 400ms fades, dots always travel between layouts (stable index per dot), staggered by angle. Reduced motion: final states, no tugging, hold becomes a toggle.

## Build split

File layout:

```
/home/claude/eeaao/
  PLAN.md
  data/research.json          (source of truth; inlined into the page as const DATA)
  index.tpl.html              (one self-contained template, same skeleton as src/compounding/index.tpl.html)
  NOTES.md                    (builders log decisions and open questions)
```

`index.tpl.html` follows the compounding page: tokens in `:root` with `light-dark()`, `#probe` for canvas colours, sticky canvas in `section.scrolly`, `.step` and `.step.tall` sections with `data-scene` (names above), `body data-story="movie"`, link placeholders `{HOME}` `{IMPACT}` `{MONEY}` and the new `{MOVIE}`. Shared nav and More stories are injected at build time, so do not hand-write them. Field scenes for the nav's light text: `hero`, `bagel`, `here`, `end` (flag this for the nav template owner).

- **Builder A (engine, data, scenes 0 to 5).** Skeleton, tokens, probe, scroll engine, the dot system (one array of dots with stable ids and a `layout(scene, p)` function returning targets), tooltip and hit-testing, inlined DATA, scenes hero through team. Exposes `registerScene(name, {layout, draw, hit, enter, leave})` so B can add scenes without touching the engine.
- **Builder B (scenes 6 to 11, interactions).** Unroll and re-roll transitions, the box office chart and radial view, awards, bagel to eye scrub, hold interaction, pointer and touch handling, the shared timer between scenes 2 and 10.
- **Builder C (copy, accessibility, mobile, QA).** All card copy in Aaron's voice from this storyboard, About the numbers with every source link, real-text equivalents for each canvas scene (including a visually hidden table of the weekly grosses), keyboard path for jump and hold, focus styles, 44px targets, reduced motion, dark mode, 360px check, number audit against `research.json`, em dash sweep.

Order: A lands the engine first; B and C start from A's skeleton. C owns the final pass.

## Open questions for Aaron

1. Part 3's start minute is unverified. Can he scrub to the "All at Once" card and give the timestamp? Until then scene 1 labels it "the last few minutes".
2. Title choice and sign-off line.
3. OK to link his original blog post from the end card, and what is its URL?

## Review rubric (1 to 5 each, with notes)

1. **Clarity of the data story.** One point per scene; a reader who has not seen the film gets each chart in five seconds; the ring helps rather than decorates.
2. **Resonance with Aaron's post.** Attention, absurdism, connection, kindness and presence each land, in his words and order; the two interactions make the reader feel distraction and stillness.
3. **Pudding-level polish.** Continuous transitions, purposeful hover states, a surprising centrepiece (unroll and re-roll), 60fps on a mid-range phone.
4. **Accuracy and honesty.** Numbers match `research.json`; ranges shown as ranges; illustrative parts labelled; no invented cut count, screen time or language split; at most two short attributed quotes; sources linked.
5. **Mobile.** Works at 360px, cards never cover the key mark, touch equals hover, hold does not select text or trap scroll.
6. **Accessibility.** Meaning in real text, keyboard path for both interactions, visible focus, AA contrast, reduced motion, canvas `aria-hidden`.
7. **Site fit.** Yellow means only "you", shared type and nav, one new hue, a distinct motif, no em dashes.
