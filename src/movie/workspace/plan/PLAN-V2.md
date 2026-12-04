# Everything on a bagel v2: build plan

Merged from NARRATIVE.md, MOTION.md and DATA.md. Spine: Aaron's essay. One idea: we choose where our attention goes.

**Status: round 0 done.** Aaron answered the open questions; section 0 records the decisions and wins over anything older in this file, MOTION.md, NARRATIVE.md or DATA.md. Builder briefs: BRIEF-A.md, BRIEF-B.md, BRIEF-C.md. Review: RUBRIC.md. Real-world stats: REAL-WORLD.md and its files in `plan/data/` (landed during round 0; section 0 already uses them).

## 0. Round 0 decisions (Director, after Aaron's answers)

1. **Card 2 stays, rebranded as "My favorite way to read it".** It is a short second card on the `all` scene, not a thesis claim about what the film "is". Reasons: card 1 already carries eleven genres and has no words to spare, the reader needs one quiet beat to learn what the yellow dot means, and "my favorite" reads as a personal take, which invites people in. Aaron's practice gets one plain sentence ("I've practiced Vipassana meditation for years, which is mostly noticing where my attention went."). No spiritual vocabulary anywhere on the page: no journey, energy, awakening, enlightenment, soul, healing, presence as a noun. The card is paired with one real stat on how common meditation has become drawn on the ring before the yellow dot drops in: 7.5% of US adults meditated in 2002 and 17.3% in 2022, about 1 in 13 to about 1 in 6 (NIH analysis of the National Health Interview Survey, `meditation-nhis.csv` series B). The CDC series (4.1% to 14.2%, 2012 to 2017) uses a different definition and is never mixed in or mentioned beside it.
2. **Quotes: the essay's wording stands.** Aaron confirmed the three flagged quotes as written. All seven stay, each trimmed to under 15 words from the essay, one per beat, each on its own boxless quote step (so never more than one per card, and never sharing a card with body copy). The "verify" flags are closed. About the numbers says the quotes are as Aaron remembers them from the film.
3. **Connection gets a loneliness stat, and it is drawn.** This replaces decision 1 in section 1. The `find` crowd is 200 dots, one dot per 0.5% of US adults; 40 of them are hollow: the 20% who felt lonely for a lot of the day before (Gallup, August 2024, `gallup-loneliness-us.csv`). One in five. This is a measured survey wave, which is why it beats the Surgeon General's "about half", a summary of other studies. One study on the chart, named in the tooltip. The 31 waves are not charted.
4. **The Oscars are their own card and scene** (`oscars`), right after `kind`. `kind` keeps Waymond and the softening fight; `oscars` is the receipt.
5. **The ring never says "paperwork".** The ATUS category is "household management", which covers bills, mail, planning and other household admin, with taxes inside it. Working label: "Bills and household admin (taxes live here)". Per the researcher (`taxes-in-atus.json`): doing your own taxes is logged as "financial management", next to paying bills and budgeting, inside household management, and BLS does not split taxes out. The tooltip says so in one sentence and adds that the money part is about 2 minutes of the 10. The card never says the slot is taxes. The IRS figure (12 hours for an average 1040) is a different source, so it stays off the ring and goes in About the numbers only.
6. **Real-world stats are a complement, not a layer on everything.** Where they go (each is one study, hover or tap names it, source in About the numbers):

   | Beat | Stat | How it shows |
   |---|---|---|
   | `all` sub 1 (my favorite reading) | US adults who meditated in the past year: 7.5% (2002), 17.3% (2022), NIH | The lit share of the 100-dot ring grows from about 8 dots to about 17 |
   | `tabs` | Seconds on one screen before switching: 150, 75, 47 (`attention.json`) | A ring around the yellow dot shrinks through the three sizes, then the dot splits; 47 s is a tick on the "longest on one thing" timer |
   | `jump` | Minds wander in 46.9% of waking moments (`attention.json`) | A strip of 100 dots, 47 hollow |
   | `find` | 20% of US adults lonely a lot of yesterday (Gallup, 2024) | 40 hollow dots in the 200-dot crowd |
   | `cycle` | ATUS 2025 average day; same survey: socializing fell from about 47 minutes a day (2003) to about 35 (2025) | The 144-slot ring; the socializing slots' tooltip carries the then and now. No second chart in round 1 |
   | `kind` | 56% of people worldwide helped a stranger in the past month in 2024, up from 41% in 2006 (Gallup World Poll) | One sentence in the card, no chart in round 1 |
   | `rocks`, `bagel`, `oscars`, `letgo`, `here`, `end` | none | These stay pure film or pure play |

   Left out on purpose: Pew's "online almost constantly" (the tabs card already has its one number), the laughter share and Provine (rocks stays a breather), time with friends (overlaps the socializing figure with a different definition), the parental worry stat (stretched), every weak source. Candidates for round 2 if a beat feels thin: the socializing series as its own year-by-year ring (2020 drawn as a gap), the helped-a-stranger series as eyes lighting up year by year in `kind`.

   Every real-world layer is optional at runtime: if `DATA.real.<key>` is null the scene still works and the card drops the sentence.
7. **The ring is the day, from the first screen.** With the film-minutes ring gone, the hero ring is 144 dots (pool ids 0 to 143, the ten-minute slots of a day), unlabelled until `cycle` names it. `here` closes the same 144 at 3 s and `end` returns to it. Nothing on the page counts film minutes, cut length or dollars. "Minutes" survives only as time in a real day (ten-minute slots, 47 seconds).
8. **Jump frames keep v1's four sourced shapes:** Memories (4:3), Everyday life (1.85:1), Hot dog fingers (2:1), Big action (2.39:1). Name big in Geist 700, ratio as a grey Mono subtitle. No unsourced "movie star" ratio.
9. **Layout.** MOTION section 4 in full, plus a reserved zone: the bottom right 64 by 64 CSS px of the viewport (plus safe-area inset) belongs to the site-wide scroll arrow. No card text, button, link or canvas tap target sits there at any test size.
10. **No "illustrative" anywhere in cards or on canvas.** Anything that is play (the six tasks pulling, your hold timer, the tether) is plainly a shape and is described once in About the numbers.
11. **Not in round 1:** hot dog cursor, flying quote-mark dots, typeface change on jumps, device tilt.

## 1. Decisions (from the merge; see section 0 where they differ)

1. **(Superseded by 0.3.)** ~~Connection is an in-film idea, with no chart.~~ Jobu searches every universe for one person who sees what she sees, so the scene is a crowd of 718 dots in which two find each other (MOTION `find`). Theater counts are still box office, and the loneliness survey would add a second study and a heavier tone for one number.
2. **The laundry ring is the ATUS average day** (`atus-day-ring-2025.csv`), drawn as MOTION option B: every slot coloured by what owns it. 24 hours make 144 ten-minute slots. Laundry gets exactly one, household admin one, TV sixteen. It beats the IRS weeks because it is about where attention goes, it closes into a full ring, and a day comes round again like a wash cycle. Nothing from another study is drawn on it.
3. **Attention numbers live in copy, one per card:** 47 seconds (tabs) and 46.9% (jump), both from `attention.json`.
4. **Quotes:** seven, all from the essay, each under 15 words, one per beat, set as a boxless quote step on the same scene. Credit: speaker, then "Everything Everywhere All at Once (2022)".
5. **Scope trims from MOTION:** no typeface change on jumps; `here` brings back only the six tasks; the hot dog cursor and the flying quote-mark dots are stretch goals.

## 2. Arc

Part openers stay before cards 3, 4 and 7. Copy is draft.

| # | Headline (scene) | Draft copy | Quote | Data or fact (file) | Signature animation | Interaction | Reduced motion |
|---|---|---|---|---|---|---|---|
| 0 | Everything on a bagel (`hero`) | Dek: Why my favorite movie is really about attention. | none | none | v1 ring idles, now 144 dots (the day, unnamed until card 7) | none | Static ring |
| 1 | This movie does it all (`all`, sub 0) | Hi there! My favorite movie is a kung fu comedy, a sci-fi epic, a family drama and a tax audit, sometimes in one scene. | none | 11 genre labels across 4 sources (`genres.csv`) | Genre chips drift, collide and fuse into one 100-dot ring | Tap a chip to bounce it; hover an arc for its genre | Finished ring with labelled arcs |
| 2 | My favorite way to read it (`all`, sub 1) | There are a lot of ways to read this movie. My favorite: it's about where we put our attention. I've practiced Vipassana meditation for years, which is mostly noticing where mine went. That yellow dot is yours. | none | 7.5% of US adults meditated in 2002, 17.3% in 2022 (`meditation-nhis.csv`, series B) | Genre colors drain from the 100-dot ring; the lit share grows from the old figure to the new; yellow dot drops into the hole | Hover or tap the ring: the two figures and the survey | Ring at the newer figure, dot in place |
| 3 | Evelyn has six tabs open (`tabs`) | Taxes, laundry, a party, her father, her daughter, her husband. All want her at once. On a screen, we now last about 47 seconds before switching. | none | Six opening tasks; 150, 75, 47 s on one screen (`attention.json`); working title as grey aside (FUN-FACTS 16) | A ring round the yellow dot shrinks 150, 75, 47, then the dot splits into six tethered slivers | Hover or tap a task: slivers snap into one dot; "longest on one thing" timer with a 47 s tick | Six slivers shown; tasks are buttons |
| 4 | Verse-jumping is daydreaming with a budget (`jump`) | I've never seen getting lost in thought pictured this way, and it's brilliant. Our minds are somewhere else about 47% of the time we're awake. | "He needs to know how good my life could have been." (Evelyn) | Four sourced frames, names big, ratio as grey subtitle (v1 `ratios`); 46.9% as a strip of 100 dots, 47 hollow (`attention.json`) | The page itself re-crops to each universe's frame; card text dims as you lose the thread | Jump button or tap a frame; dot wanders after 4 s idle | Four static frames, no page shifts |
| 5 | Nothing matters, and that's kind of funny (`rocks`) | In one universe Evelyn and Joy are rocks. No dialogue, only captions. Feeling small can be freeing. | "We're all small and stupid." (Evelyn) | Silent rock scene (FUN-FACTS 13) | Dots drain into two rocks, then nothing moves; exit pulls back until they are specks | Tap a rock for googly eyes; third tap makes it scoot | Rocks with eyes on; tap toggles |
| 6 | All the power in the multiverse, and she wants a friend (`find`) | Jobu Tupaki can be anywhere. She still goes looking for one person who gets her. I think that's all of us. On any given day, about one in five US adults feels lonely. | "I was just looking for someone who could see what I see." (Jobu) | 20% lonely a lot of yesterday (`gallup-loneliness-us.csv`, latest wave), 200 dots, 1 dot = 0.5% of US adults | The crowd quiets, the lonely share turns hollow, two dots curve together and orbit | Move the pointer: the other dot looks where you look; hover or tap the crowd for the stat | Pair together, crowd dimmed, hollow share shown |
| 7 | It keeps coming back, like laundry (`cycle`) | An average day has 144 ten-minute slots. Laundry gets one. Bills, mail and the rest of household admin, taxes included, get one. Then the day comes round again, and that's most of life. | "I would have really liked just doing laundry and taxes with you." (Waymond) | ATUS 2025 day, 144 slots (`atus-day-ring-2025.csv`) | Day strip rolls out, bends into a drum, porthole closes, scroll spins it; two slots glow | Hover or tap a slot for activity and minutes | Closed ring, two slots lit, table below |
| 8 | Flip the colors, flip the meaning (`bagel`) | A black ring with a white center. A white circle with a black center. Which one you see is a choice. | none | Bagel and googly eye (FUN-FACTS 12) | v1 scrub: drum becomes bagel, then flips to the eye | Scrub; tap to flip with a spring | Two states with a toggle button |
| 9 | He fights with kindness (`kind`) | Waymond is my favorite. He fights with kindness and a fanny pack, and people mistake that for weakness. It's catching on: 56% of people worldwide helped a stranger last month, up from 41% in 2006. | "When I choose to see the good side of things, I'm not being naive." (Waymond) | Helped a stranger, 2006 and 2024 (`gallup-helped-stranger-2006-2024.csv`) | Eleven dots charge; each gains a googly eye and softens into orbit | Hover or tap a dot: it looks at you | Eleven eyed dots in orbit |
| 10 | Seven Oscars, one for kindness (`oscars`) | Eleven nominations, seven wins. Ke Huy Quan spent about twenty years away from acting, came back to play Waymond and won. | none | 11 nominations, 7 wins (`oscars-2023.csv`); Quan (FUN-FACTS 26) | The eleven line up: seven filled, four hollow; Quan's keeps its eye | Hover or tap: category and nominee | Final row, list in text |
| 11 | The hardest move is letting go (`letgo`) | Evelyn fights to save Joy and learns she can't. That has to come from Joy. Sometimes the best thing is to stay close and give room. | "Just stop. Just let me go." (Joy) | In-film idea | Tether the other dot; holding strains, releasing lets it circle the bagel and return by itself | Drag, tap, or a "Hold on / Let go" button; scroll plays it if untouched | Two states on the button |
| 12 | Hold still. That's it. (`here`) | Evelyn is still experiencing everything, everywhere, all at once. She just chooses one place to be. Press and hold. The six tabs can wait. | "I just want to be here with you." (Evelyn) | Hold timer answers card 3 (same 47 s tick) | Six tasks swirl back; holding stills them and fades the card; the 144-dot ring closes at 3 s | Press and hold; v1 button | v1 toggle |
| 13 | Tomorrow isn't promised (`end`) | Take time for what matters. Don't take life too seriously. Accept your loved ones. Be compassionate. Thanks for reading! | none | Link to the essay, slug `lessons-from-laundry-taxes-and-bagels` | Eye blinks, the 144-dot ring returns to the hero drum; "Happy laundry and taxes!" set large | Essay link | Static |

**Quotes:** closed. Aaron confirmed the essay wording (see 0.2). Trims used: card 4 "He needs to know how good my life could have been."; card 6 "I was just looking for someone who could see what I see."; card 12 "I just want to be here with you."

## 3. Layout and spacing

Adopt MOTION section 4 in full. Key rules:
- Space under a card: `max(32px, 5svh)` plus safe-area inset on phone; `max(56px, 7svh)` on desktop. v1 had 16px.
- Gutter from graphic to card: 28px phone, 40px desktop. No ink or label under a card; `stage()` subtracts the gutter.
- Card max height 34svh phone, 30svh desktop. Copy budget 40 words phone, 55 desktop. One idea per card; more text means a sub-step on the same scene.
- Steps 150svh, scrub steps 300svh, last step 60svh bottom padding. Each step has 35svh with no card on screen.
- Quote steps: 100svh, no box or shadow, Newsreader italic 24px phone and 32px desktop.
- Build check at 360x640, 390x844 and 1440x900.
- Reserved zone (0.9): the bottom right 64 by 64 px of the viewport, plus safe-area inset, stays free of card text, controls and canvas tap targets.

## 4. Motif thread

The dot lands in the ring (2), splits in six (3), gets yanked between frames (4), sits small beside two rocks (5), meets a second dot (6), finds its one slot in the day (7), watches the ring flip (8), softens a fight (9), stands in the Oscars row (10), follows your finger and lets go (11), then stays (12). The second dot appears at card 6 and never leaves. Circles carry everything: ring, drum, bagel, eye. Yellow is only ever the reader. Googly things move on a spring; everything else on the cubic ease.

## 5. Transitions

- Circle is home: every beat starts or ends on a ring at the same centre and radius, so ring to ring is a match cut.
- Three verbs: gather, scatter, jump (card 4 only).
- Chained exits: rocks pull back into the crowd of `find`; the pair walks into the day strip; the drum becomes the bagel (v1); the eye's eleven dots charge for `kind` and line up for `oscars`; the bagel returns for `letgo`.
- Timing: travel 900 to 1100ms, hover 160ms, card fade 400ms.

## 6. Builder split

Full detail, contracts and acceptance criteria are in the briefs. No file has two owners.

- **Builder A, engine and scenes A (BRIEF-A.md).** Owns `src/engine.js`, `src/scenes-a.js`. Engine: new `placeCards` and `stage` numbers, sub-steps (consecutive steps with one scene do not re-enter; `SUB` index available to scenes), `spring()`, `eye` option on `put`, `drag` hook, canvas crop, reserved zone. Scenes: `hero` (keep, 144 dots), `all` (two subs), `tabs` (v1 `pull` plus slivers and the shrinking ring), `jump` (v1 plus page crop and the 100-dot strip), `rocks`. Removes `minutes` and `cut`, and the `DATA` block (it moves to `data.js`).
- **Builder B, scenes B and interactions (BRIEF-B.md).** Owns `src/scenes-b.js`. `find` (with the loneliness share), `cycle` (keep `bendPos` and `bpath`; `chartFrame` generalised to 144 slots without money furniture; porthole spin), `bagel` (keep, add tap), `kind`, `oscars`, `letgo`, `here` (v1 plus swirl and card fade), `end`. Removes `slowburn` and `awards`.
- **Builder C, page, copy, a11y, data (BRIEF-C.md).** Owns `src/page.html`, new `src/data.js`, `build.py`, `tools/`, `index.tpl.html` and `test.html` (build outputs), About the numbers. Ships `data.js` and the page skeleton (steps, sub-steps, quote steps, control ids) first so A and B are unblocked: 144-slot allocation (largest remainder; sleep 54, work 20, TV 16, laundry 1, household management 1), genres, Oscars, frames, attention, `real` (from REAL-WORLD.md). Then copy, a text twin per scene (hidden table for the day), keyboard paths, 44px targets, reduced motion, both themes, number audit, dash sweep, layout check.

The DATA shape, the DOM ids and the engine additions are fixed in the briefs so all three can start at once.

## 7. Risks

- **Scope.** Five new scenes against four removed. If time runs short, cut in this order: hot dog cursor, quote-mark dots, page crop on phone, `letgo` drag (keep the button).
- **Frame ratios.** v1's four are sourced (0.8). 1.85:1 as everyday life is an inference from the disc spec; About the numbers says so.
- **Real-world stats.** Every `DATA.real` entry stays null-safe, so a stat can be pulled in review without breaking a scene. Never join the two meditation series; never chart the Gallup loneliness waves on an even axis.
- **Tone of card 2.** One plain sentence about meditation, one stat, no spiritual words. If it reads soft in review, the fallback is to fold the thesis sentence into card 1 and cut the card.
- **Slot order.** ATUS has no time of day. Slots are grouped by activity, not by a schedule; the rounding to ten minutes and the grouping go in About the numbers.
- **Household admin.** Household management is broader than taxes. The card and the ring say bills and household admin, with taxes inside it (0.5). Never "paperwork", never "taxes" alone.
- **Phone.** Page crop and porthole tumble must hold 16.7ms at 390x844; `letgo` and `here` must never block scrolling.
- **Widely reported facts** (silent rocks, working title) get a note in About the numbers only.

## 8. Open questions for Aaron: answered

1. Card 2: keep it short, as "my favorite" reading, with his Vipassana practice in one plain sentence and a real meditation stat (0.1).
2. Quotes: fine as written (0.2).
3. Connection: yes to a loneliness stat (0.3).
4. Oscars: their own card (0.4).
5. "Paperwork": he asked what it means, so the word goes; plain label instead (0.5).
6. Real-world stats: a complement throughout, where they strengthen a beat (0.6).

Still open, for the first presentation: whether the 2.39:1 frame should be called "Big action" or something closer to his own words.

## 9. Review rubric

Moved to RUBRIC.md, which replaces the ten-item list that was here.
