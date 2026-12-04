# Review 3: Aaron's feedback, and the round 4 plan

Aaron reviewed the v2 preview (site shell build: `python3 /tmp/assemble_v2.py`, output at `/home/claude/out-v2/aaron-site/everything-on-a-bagel/index.html`). This file turns his ten notes into the round 4 fix list. It wins over PLAN-V2.md, the briefs and earlier reviews wherever they differ.

His notes mostly say one thing: **less machinery, more of what he liked in v1.** Three of the four cuts are animations we added (genre fuse, the page re-crop, the shrinking attention rings). Round 4 removes them without replacing them with new inventions. When in doubt, do the simpler thing.

## Decisions (Director)

1. **Card 2 goes, and the Vipassana line and the meditation stat go with it.** `all` becomes one step. Its card sets up the page: this is a walk through a few of his favorite themes. `DATA.real.meditation` leaves `data.js`, About the numbers and the twins.
2. **Genres stay as chips and clusters, and never fuse.** The chips drift and settle; that is the whole scene. The yellow dot arrives quietly among them (no ring to drop into) and the hover on it still says it is you.
3. **Tabs returns to v1's pull scene** as it was: six tasks tug the yellow dot around on springs, "longest on one thing" readout. No slivers, no shrinking rings, no gather. The task names stay the film's six. The "about every 47 seconds" sentence stays in the card, and the 47 s tick stays on the readout if v1's layout has room for it; the 150 and 75 figures go to About the numbers only.
4. **Jump is static frames plus the strip.** The four named frames (name big, ratio grey), the dot hopping between them, the Jump button, and the 47 of 100 strip. No push-in, no page crop, no re-forming dots, no card dimming. The step stops being tall.
5. **Rocks have eyes from the start**, and one says "hahaha" in a speech bubble. Shapes stay ours: dot-built blobs, the site's googly eye, a plain rounded bubble with a small tail. Nothing that copies the film's rock design or its caption style.
6. **Part openers are stops.** The arrow and the rail treat each `.part` as its own stop, and no purple band hangs over the next scene.
7. **"It's all about perspective"** replaces "Flip the colors, flip the meaning". The slider and the scroll are one control.
8. **Humanizer pass is the last step of the round**, after every other change has landed, on every word.

Storyboard after round 4: hero, `all` (one card), Part 1, `tabs`, Part 2, `jump` + quote, `rocks` + quote, `find` + quote, Part 3, `cycle` + quote, `bagel`, `kind` + quote, `oscars`, `letgo` + quote, `here` + quote, `end`.

## Builder A: engine, hero, all, tabs, jump, rocks

**A1. `all`: remove the fuse and sub 1.** One step, not tall. Chips with their dot clusters drift like a gas and settle into a loose, readable arrangement inside the stage; they keep a little idle motion. Tap a chip to bounce it; hover or tap a chip for the genre and which of the four sites use it. No ring, no legend in a hole, no meditation arc, no drop. The yellow dot is on screen with the chips. Delete the code for the fuse, the drain and the meditation ring. Leaving `all` for `tabs` is a plain scatter and gather.
- Accept: at no scroll position does a ring form in `all`. All 11 genres are reachable by hover or tap at every size (phones may show six labelled chips and keep the rest as tap targets with tooltips, as now). No reference to `DATA.real.meditation` remains in your files.

**A2. `tabs`: restore v1's pull.** Port the `pull` scene from `/home/claude/eeaao/src/scenes-a.js` (`PULL`: `tick`, `draw`, `hit`, `longest`) onto the current engine: the yellow dot is tugged between six tasks on springs, a pointer near a task makes it pull harder, the "longest on one thing" readout sits where v1 had it with the round 1 halo fix. Names from `DATA.tasks`. No slivers, no ghost rings, no timer bar. Keep a 47 s reference on the readout only if it fits without crowding at 360 ("average on a screen: 47 s"); otherwise the card carries it alone. Keep `PULL`'s public surface for B's `here`. The six task buttons in the card stay as the keyboard and touch twin: pressing one makes that task win the pull while pressed or focused, and `#tabs-out` reports the longest stay on release. Reduced motion: v1 behaviour (no pulls, tasks shown, readout says so through C's `.v-calm` text).
- Accept: side by side with v1's `pull` at 1440x900 and 390x844 the motion is the same scene. No "illustrative" text. `kbd.py` passes for the six buttons.

**A3. `jump`: static.** Remove the push-in, `crop()` calls, the per-universe dot forms, `data-lost`, and the phone in-place re-crop with pips. Keep: four frames at true proportions with the dotted icons, name in Geist 700 and ratio in grey Mono 13px, the yellow dot hopping (auto every few seconds, on tap of a frame, on `#jump-btn`, announce in `#jump-out`), and the 100-dot strip with 47 hollow and its tooltip. Phones: the 2 by 2 grid for the whole step. The step is no longer tall; the scene ignores `p`. `crop()` may stay in the engine unused, or go; say which in your notes.
- Accept: scrolling through `jump` changes nothing but the card. All four names are legible at 360x640 (16px minimum) and clear of the rail.

**A4. `rocks`: eyes and a laugh.** Both rocks have two googly eyes as soon as they settle (spring pop on arrival; still there under reduced motion). A speech bubble over one rock says "hahaha": rounded rectangle, 2px ink outline, card colour fill, small tail toward the rock, Geist 700, 16px or larger. It pops in about a second after the eyes and gives a small wobble every few seconds. Tapping a rock makes it hop or scoot (keep the fun); `#rocks-btn` becomes that trigger (C relabels it) or is removed if you and C agree it adds nothing. The pull-back to the crowd on the quote step stays; the bubble fades before the pull-back.
- Accept: at rest, with no interaction, both rocks have eyes and the bubble is readable at all three sizes and both themes, inside `ST`, clear of the rail. Nothing reads as the film's rocks: no caption-style text on black, no matching eye placement on a photo-like rock.

**A5. Engine: part openers as stops.** Give each `.part` a stable hook the shared arrow can target (coordinate with C: the opener keeps `class="part"` and gains an id and whatever attribute the arrow needs). While an opener covers the screen, the scene behind it must already be the next scene at rest, and the previous scene must be fully gone, so nothing peeks around the band. Check all three openers, scrolling and via the arrow, both directions.
- Accept: from the `find` quote, one press of the arrow lands on "Part 3: All at Once" filling the screen; the next press lands on the `cycle` card with no purple left on screen. Same for Parts 1 and 2. The rail shows a stop for each opener.

**A6. Engine support for B.** (a) Dither cache: confirm `dither()` is keyed so that tweening colours cannot create a new 8px canvas and pattern per dot per frame; if it can, quantise the key or cap the cache. (b) Add a cheap frame-cost counter per scene to `window.EEAAO` if the current one does not split layout from draw. (c) `scrollToP(scene, p)`: a helper that scrolls the page to the position where a tall step's progress equals `p`, for B's slider.
- Accept: B reports no engine-side cost left in `find`; the helper lands the page within 1% of the requested progress at all three sizes.

**A7. Clean up.** Remove dead code from the cut features (slivers, attention rings, gather timer, fuse, jump forms). Update the header comment.

## Builder B: find, cycle, bagel, kind, oscars, letgo, here, end

**B1. `find` performance. Top priority.** Aaron called it really poor; treat my 16.7ms desktop numbers as irrelevant. Method first, then fix:
1. Measure on the site build, not only `test.html`, with Playwright CDP CPU throttling at 4x and 6x at 390x844, scrubbing by wheel for 10 s and then resting 10 s. Record median, p95 and worst frame gap, and scripting versus rendering time. Do the same for `cycle` and `kind` as controls.
2. Suspects to confirm or rule out, in order: per-dot Bayer pattern fills (`z` under 1 on 200 dots, and whether colour tweening defeats the dither cache: see A6); the scene being `live` forever because of the orbit, so 200 dots are laid out and redrawn every frame at rest; `findState` and `crowdPos` allocating arrays and closures per dot per frame, plus `findState` being called three times a frame; `hollowSet()` rebuilt per frame; hollow rings stroked one path at a time; the soft double ring and the dashed pointer circle.
3. Fixes to apply as needed: no dither on crowd dots (use a flat lighter colour or alpha for "quiet"); draw the settled crowd once to an offscreen canvas and blit it, redrawing only when `p` changes by a visible amount or the theme changes; batch filled dots into one path per colour and hollow dots into one stroke; compute state once per frame and reuse typed arrays; stop being `live` once the pair has met and animate only the two dots (or pause the orbit after a few seconds); drop the crowd to 100 dots (one dot is 1% of US adults, 20 hollow) if the above is not enough, and tell C so copy, tooltip and twin change together.
- Accept: at 390x844 with 4x CPU throttle, scrubbing through `find`: median frame gap 16.7ms, p95 under 25ms, no frame over 50ms; at rest the scene costs under 2ms a frame or stops drawing. At 6x: median under 25ms. Numbers and method in NOTES-B. The loneliness encoding stays honest (hollow share exactly 20%).

**B2. `cycle`: no flicker in the centre.** "An average day / 144 slots of 10 minutes" must never blink. Reserve the centre: no slot label may enter a circle around the centre text (text box plus 12px). A label that would collide moves outside the ring or hides. Visibility uses hysteresis: a label needs clear room for 300ms, or a 10px margin, before it comes back, and fades over 200ms in both directions, never toggles per frame. While the drum is spinning, labels are decided once per rest, not per frame. If the stage is too small for centre text plus labels (360x640), keep the two glowing labels and drop the centre text for the whole scene, consistently.
- Accept: a 20 s capture at 60fps of slow scroll, fast scroll and spin at 360x640, 390x844 and 1440x900 shows the centre text's alpha changing at most once per scroll direction, and never oscillating. Same check for the two glowing labels.

**B3. `bagel`: the slider drives the scroll.** The "bagel to googly eye" scale becomes a real slider: drag its handle (mouse, touch, or arrow keys on a focusable thumb with `role="slider"`, `aria-valuenow`, `aria-valuetext` "Bagel" to "Googly eye") and the page scrolls so the step's progress matches the handle, using A's `scrollToP`. Scrolling moves the handle, as now. One source of truth: scroll position. Dragging on touch must capture only when it starts on the handle (44px target), so swipes elsewhere still scroll. Tap on the bagel and `#flip-btn` remain and also go through the scroll (animate to p = 1, or back to 0), so the picture and the page can never disagree. Releasing the handle at the right end leaves the reader at the end of the step, ready for the next card.
- Accept: dragging the handle end to end completes the flip and the page has scrolled to match, at all three sizes, mouse and touch; scrolling back moves the handle back; no jitter or feedback loop (handle and scroll never fight; capture a 5 s drag and check monotonic progress); keyboard arrows work; reduced motion: the button toggles and the page jumps to the matching end.

**B4. Part 3 hand-off.** With A5: `find`'s exit and `cycle`'s rest state must be clean on both sides of the opener. `cycle` is at its centred rest ring the moment the opener starts to leave.

**B5. `here` follows A2.** `here` reuses `PULL`; after A restores v1's pull, the six tasks around the eye should look and move like the tabs scene so the callback is obvious. Check the hold still quiets them and the 3 s ring still closes.

**B6. Check, no change expected:** `kind`, `oscars`, `letgo`, `end` still enter and leave correctly after the scene list changed (no `all` sub 1; `jump` no longer tall).

## Builder C: page.html, copy, spacing, a11y, tools, humanizer pass last

**C1. Remove card 2.** Delete the `all` sub 1 step, its twin, `DATA.real.meditation`, its About the numbers paragraph and its source link. `all` is one normal step.

**C2. Card 1 sets up the themes.** Keep the greeting and the genre joke; replace the "four sites" sentence or add one so the card says what is coming, in his voice. Working text: "Hi there! *Everything Everywhere All at Once* is a kung fu comedy, a sci-fi epic, a family drama and a tax audit, sometimes in one scene. It's also my favorite movie, so here are a few of my favorite themes from it." The hero dek may stay ("Why my favorite movie is really about attention.") only if it still fits the page without card 2; otherwise use "A few of my favorite themes from my favorite movie." Decide, and say which in your notes. The yellow dot must still be introduced in words once, briefly, in card 1's twin and in the tabs card or its canvas label.

**C3. Tabs card.** Copy matches v1's scene: six things pull at the dot. Keep "about every 47 seconds". Buttons stay as the keyboard twin (labels unchanged). Twin text rewritten for the pull.

**C4. Jump card and step.** Step is no longer tall. Remove the `data-lost` styles. Twin: four named frames, the dot hops, the strip. Card copy stays unless the humanizer pass changes it.

**C5. Rocks card.** Twin describes the eyes and the "hahaha" bubble. Relabel or remove `#rocks-btn` with A (A4). The card keeps Aaron's line unless he said otherwise.

**C6. Part openers.** Markup the shared arrow and rail can stop at (the coordinator is updating the arrow to stop at `.part`; confirm against the current `/home/claude/site/story-arrows.tpl.html` and the site build). Each opener is tall enough to fill the screen at rest and has an id. Fix the overhang: when the arrow lands on the next card, no part of the opener is on screen at any of the three sizes. Update `measure.py` to assert both.

**C7. Rename.** Heading "It's all about perspective" on the `bagel` card, in the rail label, the twin, and anywhere the old title appears (PLAN notes excepted). Add the slider's accessible name and help text with B (B3). The `#flip-btn` label may stay "Flip it".

**C8. Kindness card.** Drop the fanny pack: "Waymond is my favorite. He fights with kindness, and people mistake that for weakness." Keep the Gallup sentence.

**C9. If B drops the crowd to 100 dots** (B1), update the card, tooltip text, twin and About the numbers together: one dot is 1% of US adults, 20 hollow.

**C10. Tools.** `measure.py`: part-opener checks (C6), no tall `jump`, no sub 1 for `all`. `build.py`: remove the task for card 2; add failing checks for "Vipassana", "meditat", "fanny" and the old bagel title inside the built page. Add `tools/perf.py` (CDP CPU throttle, wheel scrub, frame gaps per scene) so B's numbers can be reproduced by me.

**C11. Humanizer pass, last.** After A and B report done and C1 to C10 are in, run `/home/claude/humanizer-SKILL.md` over every word a reader or screen reader can meet: hero, cards, button labels, live-region messages, quote credits, canvas labels and tooltips (strings live in A's and B's files: send them exact replacements, they paste), the `.sr` twins, the hidden table caption, About the numbers, the footer, `<title>` and meta description.
- Keep: Aaron's voice (warm, plain, first person, "so", light humor), the seven quotes exactly as they are, every number and source, "Hi there!", "Thanks for reading!", "Happy laundry and taxes!".
- Remove: anything that sounds written by a model. Lists of three for rhythm, "not just X, it's Y", stacked abstractions, tidy closing morals, filler adverbs, colons before a reveal where a plain sentence works, and any explaining of the joke.
- No em or en dashes. Word budgets still hold (40 phone, 55 desktop).
- Deliver `plan/HUMANIZE-V2.md` with a before and after for every string changed, so Aaron can skim what moved.

## Acceptance for the round (all builders)

1. `python3 build.py` passes with the new checks; no console errors at 1440x900, 390x844, 360x640, light and dark, and reduced motion; `measure.py`, `ovf.py`, `kbd.py` (v2 controls), `site_sim.py` pass.
2. Each of Aaron's ten notes is closed, with a before and after screenshot or capture in `shots/r4/<who>/`, named by note number (`n1_...` to `n10_...`).
3. Checked on the site build as well as `test.html`: `python3 /tmp/assemble_v2.py`, then the page under `/home/claude/out-v2/`. The arrow walk from hero to end stops at every card, quote and part opener, in order, with nothing overlapping the arrow and nothing under the rail.
4. Performance: B1's numbers met, and no other scene regresses (4x throttle, 390x844: median 16.7ms in every scene).
5. Nothing Aaron liked is harmed: genre chips and clusters, the four named frames and strip, the day ring and its roll and spin, the flip, the hold.
6. The 86px rule, rail clearance and reduced-motion behaviour from round 3 still hold after the layout changes.
7. Standing rules unchanged: abstract shapes only, tokens only, no `light-dark()`, one study per chart, quotes from the essay.

## How I will review round 4

Same method as before, plus: the arrow walk on the site build; `tools/perf.py` at 4x and 6x on `find`; a 20 s frame capture of the ring's centre text at 360x640; a drag of the perspective slider by mouse and by touch; v1 and v2 `tabs` side by side; a read of `HUMANIZE-V2.md` against the essay. The bar in RUBRIC.md stands, with item 2 (card 2 tone) retired and item 4 re-read as "Aaron's keeps and his round 3 notes".

## For Aaron, after round 4

Open from before: the name of the 2.39:1 frame ("Big action"), the butt plug line on the rocks card, and whether the socializing trend should become its own beat. New: the hero dek, if C changes it.
