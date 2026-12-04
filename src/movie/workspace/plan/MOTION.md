# MOTION.md: Everything on a bagel, v2

## 1. Visual system

- **One canvas, one pool, one reader.** Keep the sticky canvas, the 720-dot pool and the yellow dot. Dots travel, never cut.
- **Shape vocabulary (all plain geometry):** dot, ring, frame (rounded rectangle outline), googly eye (white disc, black pupil), bagel (black ring), rock (lumpy rounded blob), hot dog (capsule).
- **Two motion registers.** Serious things move on the one cubic ease. Googly things (eyes, rocks, anything kindness touches) move on a spring with overshoot.
- **Colour.** Tokens only, via `#probe`. Paper is "the world", the purple field is "inside your head" (opening, bagel, ending). Bagel and eye stay literal `#15171a` and white in both themes with a `bit` rim. Quiet dots: `rule` in light, `p1` at 42% in dark. Yellow is only ever the reader.
- **Type on canvas.** Geist 700 names, Geist Mono 13px `muted` numbers. No "illustrative" labels: every mark is real data or plainly a shape.

## 2. Recurring motif: the yellow dot grows up

It lands in the ring's hole (opening), **splits into six** (split attention), gets **yanked between frames** (lost in thought), sits beside two rocks (absurdism), **meets a second dot** (connection), stands still while a fight softens around it (compassion), **follows your finger for the first time** and must let go (acceptance), then **stays** (the hold). The second dot ("the other": `bit` fill, ink ring) appears at connection and never leaves. Acceptance asks you to release; the ending asks you to hold.

## 3. Transition grammar

1. **Circle is home.** Every beat starts or ends on a ring at the same centre and radius `R0`, so ring to ring is a match cut by shape.
2. **Three verbs only:** gather (to ring, `polar: true`), scatter (to noise, straight lines, 280ms stagger), jump (a frame re-crop; reserved for the verse-jump beat and one callback in the finale).
3. **Part openers hide the swap** (keep `PARTS`).
4. **Scrub for cause and effect, live for play.**
5. **Timing:** travel 900 to 1100ms, hover 160ms, card fade 400ms.
6. **Reduced motion (all beats unless noted):** final state at once; interactions become toggles on real buttons.

## 4. Card layout rules (the spacing fix)

Measured in v1: 16px under every card, 12px between graphic and card, cards up to 37% of a 390x844 screen and 43% of 360x640.

| Rule | Phone (<600) | Desktop (>=900) |
|---|---|---|
| Space under card | `max(32px, 5svh)` + safe-area inset | `max(56px, 7svh)` |
| Clear gutter, graphic to card | 28px | 40px |
| Card max height | 34svh (287px at 844, 218px at 640) | 30svh (270px at 900) |
| Card width, padding | 100% minus 2x16px; 16px 18px | 34rem; 22px 26px |
| Stage height, minimum | 300px at 640, 430px at 844 | 470px at 900 |
| Copy budget | 40 words, or one quote of 20 words | 55 words |
| Step height | 150svh | 140svh |
| Tall (scrub) step | 300svh | 280svh |
| Last step bottom padding | 60svh | 50svh |

- **One idea per card.** A beat that needs more text gets a second card on the same scene (sub-steps), never a taller card.
- **Solo time.** Each step has 35svh of scroll with no card on screen.
- **Graphic never under a card.** `stage()` subtracts the gutter; scenes must keep all ink, labels included, inside `ST`. Add a build check at 360x640 and 390x844.

## 5. Quotes

Quotes get their own steps: **no box, no shadow**. Newsreader italic 500, 24px phone and 32px desktop, line-height 1.3, max 22ch phone and 30ch desktop; speaker in Geist 600 14px `muted`.

The opening quote mark is **two pool dots** that fly down from the scene and settle as the mark; lines fade up 6px with an 80ms stagger. On the compassion quote the two dots land as a pair of googly eyes. Reduced motion: static. One per beat, never sharing a card with body copy.

## 6. Beats

Shared: every hover has a tap twin; all colours are tokens, so both themes work unless noted. Performance: 16.7ms at 390x844, closed-form motion for crowds, physics for at most 60 bodies, DPR capped at 2, redraw only while live.

### 6.1 Opening: "It does it all" (`all`, field, scrub)
- **Enter:** eight or so genre chips (Geist pills, each with a cluster of dots) drift like a gas. Data: the researcher's genre and theme tags.
- **Scrub:** chips collide in pairs, pills pop, their dots fuse into one ring. Labels shrink to ticks on the rim. At p = 0.85 the yellow dot drops into the hole: where you put your attention.
- **Hover/tap:** an arc re-lights its genre and its label returns; tapping a chip early makes it bounce.
- **Phone:** six chips; ticks become tooltips.

### 6.2 Split attention: "Six tabs open" (`tabs`, paper, live). Keep v1 `pull`.
- **Change:** the six pulls are the film's opening tasks (taxes, dad's breakfast, a customer's laundry, the party, Joy, Waymond). The yellow dot now **splits into six slivers** (area conserved, radius r/√6), one tethered to each task.
- **Hover/tap a task:** all six slivers snap back into one full dot on it; the others dim. This rehearses the ending.
- **Phone:** tasks on an ellipse, labels outside (v1 fix).

### 6.3 Lost in thought: the page verse-jumps (`jump`, scrub + live). Signature scene.
- **Enter:** v1's four frames, hierarchy flipped: **universe name in Geist 700, 20 to 28px, aspect ratio beneath in Mono 13px grey.** The dot hops between them.
- **Scrub:** the camera pushes into the frame you are in until the frame becomes the stage. From then on each threshold (p = 0.3, 0.45, 0.6, 0.75) fires a timed 450ms jump of the **page itself**: paper-coloured bars re-crop the canvas to the next aspect ratio behind a 120ms Bayer dither wipe (no flash), paper and field swap, the dots re-form (grid, sunflower, scanlines, scatter), the name changes typeface. The card stays put, but its text dims to 45% for 300ms and its sticker eye whips sideways: you lost the thread mid-sentence.
- **Exit:** at p = 0.9 everything snaps back to 1.85:1 everyday life, on paper.
- **Interaction:** tap a frame or the Jump button (keep). After 4s idle the dot wanders off unasked.
- **Reduced motion:** static four frames; no page shifts.
- **Phone:** one full-width frame re-cropping in place, with a four-pip row under it.

### 6.4 Absurdism: two rocks (`rocks`, paper, live)
- **Enter:** all dots drain down and pile into two rock silhouettes on a horizon line. Then **nothing moves for 35svh**. Captions appear as Mono subtitles.
- **Gag:** tap a rock and a googly eye pops on with a boing; again for the second eye; a third tap makes it scoot toward the edge. The cursor here is a hot dog capsule; on touch each tap leaves a capsule print.
- **Exit:** the camera pulls far back until the rocks are specks in a crowd of 718: "small and stupid". That crowd is the noise of 6.5.

### 6.5 Connection: finding each other (`find`, paper, scrub)
- **Enter:** 718 dots jitter as noise; the yellow dot and the other sit at opposite edges.
- **Scrub:** noise amplitude falls and the crowd dithers down to 25% as the two curve toward each other, then orbit as a pair.
- **Hover/drag:** move the pointer and the other dot turns to look where you look; dots inside the pair's shared radius light up ("see what I see").

### 6.6 Laundry and taxes: the ring that comes back (`cycle`, paper, scrub then live)
Keep the motion: tape roll-out, bend into a ring, drum turn (`bendPos`). Needs one non-negative value per slot, 40 to 140 slots, **no gaps**, no money.
- **Option A, every "laundry" and "taxes":** 139 minute slots; bar = times either word is spoken that minute (published screenplay). The chores come back round.
- **Option B, the film by theme:** 139 minute slots coloured by which of the seven beats owns the minute, bar = universe cuts per minute.
- **New:** once bent, a porthole circle closes over it and **scroll velocity spins the drum** like a washer; dots tumble (parametric).
- **Hover:** slot tooltip.

### 6.7 Flip the colours (`bagel`, field, scrub). Keep v1.
Add tap to flip instantly (spring).

### 6.8 Compassion: the fight that softens (`kind`, paper, scrub; two cards)
- **Card 1:** eleven ink dots charge the yellow dot in hard straight lines. As each comes within reach it gains a googly eye, turns `bit`, and its path bends into a soft orbit.
- **Card 2 (the Oscars):** the eleven line up as the nominations: **seven filled, four hollow**. Best Supporting Actor, won for playing Waymond, keeps its googly eye.
- **Hover:** category and winner. **Phone:** row wraps 6 + 5.

### 6.9 Acceptance: let go (`letgo`, field, live)
- **Enter:** a bagel at centre with a slow pull. The other dot drifts toward it. **The yellow dot follows your pointer**, for the first time.
- **Interaction:** grab the other dot and a tether appears. The harder you pull, the more it strains and shakes; held, it goes nowhere. Release: it falls toward the hole for a tense 0.8s, circles once, then comes out by itself and settles beside you.
- **Touch and keyboard:** tap to grab, tap to release, plus a real button, "Hold on" / "Let go" (`aria-pressed`). Scrolling is never trapped.
- **Fallback:** if never grabbed, scroll plays the same story.

### 6.10 Being in the moment (`here`, field, live). Improve v1.
- **Enter:** everything returns at once: the six tasks, four frames, rocks, eleven dots, the bagel, as one swirl around you and the other.
- **Hold:** the swirl slows to a stop over 1.2s and dithers down to `rule`; **the card itself fades out**, leaving two dots on a still field. At 3s the minute ring closes round them (keep) and the final quote fades in.
- **Release:** the world resumes gently; no failure state. Keep the timer and the reduced-motion toggle.

## 7. Reuse and rebuild

**Reuse:** the whole engine core (pool, tween, polar travel, `registerScene`, `hit`, `dither`, `txt`, probe, `PARTS`); `PULL`; `JUMP`, `framesGeo`, `perim`, `hopTrail`; `bendPos`, `bpath`; `eyeDot`, `eyeUnder`, `eyeGlint`, `PUP`; `HOLD` and its button wiring.

**Rebuild or add:** `placeCards` and `stage` with the numbers in section 4; sub-steps in `measure` (same scene, new card, `sub` index passed to layout); a `spring()` helper; an `eye` option on `put` so any dot can wear a googly eye; a `drag(st, phase, x, y)` hook; a canvas crop for jumps. Generalise `chartFrame` to N slots without the money furniture.

**Remove:** `minutes`, `cut`, `slowburn`, the awards sunflower.
