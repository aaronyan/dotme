# Review 1: Everything on a bagel v2

Director's review of the round 1 build, against `plan/RUBRIC.md`.

**Verdict: another round.** The build is solid and honest, the copy is close, and nothing is broken at the gate level except one small copy slip. It is not ready for Aaron because two of the things he asked to keep (the jump frames, and the ring and laundry motion on phones) are not yet as good as v1, and three interactions start or end in the wrong state. Round 2 is a polish round, not a rebuild. Average score 3.9; the bar is 4.5 with no item under 4.

## What I did

- `python3 build.py`: passes. `tools/measure.py`, `tools/ovf.py`, `tools/site_sim.py`: pass. `tools/kbd.py`: fails on one item (task buttons, no live message), which is a real bug, see A2.
- Fresh screenshots, mine, in `shots/review1/`: every step plus scrub points at 1440x900, 390x844 and 360x640 in light and dark (`rest/`, 228 shots), reduced motion at 390x844 light and 1440x900 dark (`rm/`), `?debug=stage` at all three sizes (`debug/`), contact sheets in `sheets/`.
- Played everything with my own script (`shots/review1/play.py`, frames in `play/`): timed sequences for `all` and `tabs`, every button, the scroll chains rocks to find, find to cycle, cycle to bagel, bagel to kind, kind to oscars, the let go and hold interactions, a tooltip sweep of the day ring, and a fast scroll back up.
- Frame gaps while wheeling from `find` to the end of `bagel`: median 16.7ms at both sizes, one 33ms frame at 1440, none at 390. Fine.
- Read all card copy, quotes and text twins as plain text.
- No console errors anywhere.

## Ruling on the theme toggle "crash"

Not a bug. I clicked the real toggle three times at the top of `test.html` and three more in the middle of the page in fresh headless Chromium (`shots/review1/toggle.py`): dark, light, dark, light, dark, light, with `document.startViewTransition` available, no errors and no crash. The coordinator saw the same on the built site. It was a harness artifact (most likely evaluating into the page during the view transition). No change to the page. In round 2, test the toggle with a real click and a 900ms wait, not by evaluating during the transition.

## Gates

| Gate | Result |
|---|---|
| G1 build and console | Pass |
| G2 dashes, `light-dark()`, "illustrative", "paperwork" | Pass |
| G3 nothing dropped has returned | **Soft fail:** the tabs card says "In the first ten minutes". It is the essay's phrase, not a stat, but it is film minutes on a page that dropped them. One-line fix (C1). |
| G4 abstract only | Pass. Rocks, frames, eye and bagel are all dots and plain shapes. |
| G5 numbers trace to data | Pass. C's audit table checks out against `data.js`; tooltips name survey and year. |
| G6 quotes | Pass. Seven, exact, each on its own step, longest 13 words. |
| G7 no traps | Pass. Vertical swipes scroll in every scene; Tab never sticks. |
| G8 no overflow, reserved zone | Pass at all three sizes. |

## Scores

| # | Item | Score | Evidence and note |
|---|---|---|---|
| 1 | Thesis and arc | 4 | The lens is clear by card 2 and the hold answers the tabs. The jump card assumes the reader knows what verse-jumping is. |
| 2 | Card 2 tone | 4 | Grounded and dry, one plain Vipassana sentence, real stat, no soft words. Opens abruptly ("It's about attention.") and at the moment the reader arrives the ring still says 2002 only. Close to a 5. |
| 3 | Voice and copy | 4 | Sounds like the essay. Three exclamation marks. Two small slips (C1, C2). |
| 4 | Aaron's keeps | 3 | Flip: as good as v1 (5). Hold: good, card fade works (4 to 5). Six tabs: works, but faint and static next to v1's pulls (4). Day ring: lovely on desktop, weak first impression on phones (4). Jump frames: the four named frames are on screen for too little of the step, and never together on phones (3). |
| 5 | Real-world stats | 4 | In the planned places only, each drawn honestly with unit and source. The meditation arc and the hollow crowd both read. The kindness figure sits in copy as planned. |
| 6 | Data honesty and labels | 4 | Ring tooltips are excellent ("The survey logs doing your own taxes here..."). "Bills and household admin" needs no explaining. Legend is desktop only; the hidden table's order differs from the ring. |
| 7 | Layout and spacing | 4 | MOTION numbers hold and measure. Much more air under cards than v1. Dead space above cards on phones in `jump` and `oscars`. |
| 8 | Signature motion | 3 | Genre fuse, strip to drum to bagel, the flip and the softening fight land. The jump has an empty stretch, `cycle` opens badly on phones, `letgo` plays itself before the reader can. |
| 9 | Motif | 4 | The dot's story reads. The second dot is very small on desktop and is lost in the crowd in `find`. |
| 10 | Interaction | 4 | Everything responds and nothing can be failed. Two state bugs (A2, B2). |
| 11 | Accessibility | 4 | Text twins are thorough, focus visible, reduced motion complete. `#letgo-btn` label and `aria-pressed` disagree; task buttons announce nothing. |
| 12 | Themes and polish | 4 | Dark looks designed. The chores arc nearly disappears in dark; tethers in `tabs` are too faint in light; `oscars` is a small row on a big empty stage. |
| 13 | Phones | 3 | Cards and type are right. Graphics: tiny ring at `cycle` rest, a hairline day strip, an empty purple box in `jump`. |
| 14 | Site fit | 5 | `site_sim.py` passes; nav reads on all six field scenes; placeholders intact; shared arrow shows and nothing sits under it. |

Average 3.9. Items under 4: 4, 8, 13. Items that must be 5 and are not: 1, 2, 4, 8.

## Top issues

1. **Jump: the keep is under-served** (`play/1440_light_jump_p28.png`, `play/360_light_jump_p28.png` to `p33`, `rest/jump_*`). The four named frames show only for p under 0.1 and over 0.9. After the push-in, from about p 0.26 to 0.4, the stage is a flat purple rectangle with one yellow dot and no other dots. On phones the reader only ever sees one frame and four pips.
2. **Cycle on phones opens on a tiny ring in the top left corner** (`rest/cycle_390x844_light.png`, `rest/cycle_360x640_dark.png`), and on desktop the ring sits left of centre at the same moment. It is the coil mid-roll at the card's rest position. Then the strip is a 2px line (`rest/cycle_p35_360x640_light.png`).
3. **Let go plays itself.** By the time the card is at rest the scroll fallback has already grabbed: tether drawn, button reads "Let go" and is pressed (`play/1440_light_letgo_in_4.png`). The reader never gets to make the choice, and under reduced motion the scene also starts held (`rm/letgo_390x844_light_rm.png`). The button swaps its label and sets `aria-pressed`, so a screen reader hears "Let go, pressed" while holding.
4. **Tabs says nothing when you let go.** `#tabs-out` stays empty after a task is released by click, by a second click, or by leaving (`kbd.py` fails on this). Visually the scene is the faintest on the page in light mode: `rule` grey tethers and ghost rings, and nothing moves once it settles, where v1's tasks tugged.
5. **Dark day ring: the chores arc almost vanishes** (`rest/cycle_p85_1440x900_dark.png`), and it is the arc that holds both glowing slots.
6. Card 2: the reader should arrive to the finished statement (17 lit, dot landed or landing), not the 2002 state (`rest/all_1_390x844_light.png`).
7. `oscars` on desktop is a 28px row in a 536px stage (`play/1440_light_oscars.png`); `find`'s pair is hard to pick out of the crowd at 1440.
8. Copy: "first ten minutes"; the jump card never says what verse-jumping is.

## Fix list for round 2

### Builder A

Must-fix
- **A1. Jump timing and the empty stretch.** Hold the four frames, named, for the first 20% and the last 15% of the step (move `J_PUSH` and `J_AT`; four jumps can sit between 0.36 and 0.78). The moment the push-in completes, the dots must already be forming the first universe's pattern: never a frame with fewer than 60 dots visible. On phones, show all four frames as a 2 by 2 grid of small named frames at rest (name 16px minimum, ratio 13px) before the in-place re-crop takes over; keep the pips during the jumps.
- **A2. Tabs announcements.** Write "You stayed N s." to `#tabs-out` on every release: second click, another task chosen, blur, pointer leaving a canvas task. `kbd.py` must pass.
- **A3. Tabs presence.** Tethers and ghost rings in `muted` at 60% or stronger, not `rule`; slivers at least 5px radius on desktop. Bring back a little of v1's life: each task tugs its sliver on a slow, small spring (PULL already has it) so the six visibly pull while idle. Reduced motion stays still.
- **A4. Card 2 timing.** Start the 2002 to 2022 growth on entry to sub 1 and finish it within 1.6 s; the yellow dot lands by 2.4 s. Reaching sub 1 from below shows the final state at once.

Nice-to-have
- A5. Make `all` sub 0 scrub-capable if C makes the step tall (C3), so the fuse follows the reader.
- A6. Jump on desktop: when the 2:1 and 2.39:1 crops end mid-card, ease the lower bar so its edge sits at the gutter line, not through the card.
- A7. The strip label "Hollow: a mind somewhere else, 47 in 100" could read "47 of 100 moments, the mind is somewhere else".
- A8. Remove the faint hop trail under reduced motion.

### Builder B

Must-fix
- **B1. Cycle rest state.** At the card's rest position (p up to 0.15) the full ring is centred and still, with the legend and the two labels; start the roll at p 0.18 or later. Same on desktop.
- **B2. Let go starts free.** No auto-grab until the reader has had the card at rest for at least 40% of the step; if they touch anything, the fallback never fires. Under reduced motion, start unheld. One label, "Hold on", with `aria-pressed` true while holding (agree with C; C5).
- **B3. Day strip on phones.** While straight, draw each slot as a tick at least 12px tall (or two stacked rows of 72) so the colours read at 360. Label the two slots as now.
- **B4. Dark chores arc.** Pick a lighter fill for chores in dark (for example `bit` with the `p1` edge) so all four groups are clearly visible; re-run the dataviz check for both themes and note the numbers.
- **B5. Find: let the pair be found.** The other dot and the yellow dot at 1.5 times their current radius in `find`, and a soft clear ring around the pair once they meet, so the eye lands on them at 1440.

Nice-to-have
- B6. Oscars at 1440: dots about 22px radius, labels 14px, row centred in the stage with the pair standing in the row's gap or just under Quan.
- B7. Phone legend for the ring: a one-line, four-swatch legend above the ring at 390 and 360 if it fits at 13px.
- B8. Drum tumble: a little fall and catch at the top of the drum instead of the inward shake.
- B9. After "You let go.", add the second message when she returns ("She came back by herself."), which the button path already has.
- B10. The one 33ms frame in `find` at 1440: check the first frame after the hollow dots switch on.

### Builder C

Must-fix
- **C1. Tabs copy.** Replace "In the first ten minutes, all six of these want Evelyn at once." with "In the opening scene, all six of these want Evelyn at once." (short phones keep "All six").
- **C2. Jump copy.** Say what it is, in budget: "Evelyn learns she can hop into other lives. I've never seen getting lost in thought pictured like this. Our minds are somewhere else about 47% of the time we're awake." (short phones may drop the first sentence only if it does not fit.)
- **C3. Card 2 opening.** "My favorite reading: it's about where we put our attention. I've practiced Vipassana meditation for years, which is mostly noticing where mine went." Keep the stat sentence and "That yellow dot is yours." as they are. Check the 40-word body budget; trim "I'm not alone:" if needed.
- **C4. Hidden day table** in the same order as the ring (take B's order into `DATA.day.order`) and the twin for `jump` updated to match A1 (four frames first, then the page jumps).
- **C5. `#letgo-btn`** markup and twin text to match B2: one label, `aria-pressed`, live messages "Holding on." / "You let go." / "She came back by herself."

Nice-to-have
- C6. Make the `all` sub 0 step tall (200svh is enough) if A takes A5.
- C7. One pass on a machine with real Geist and Newsreader to confirm card heights; note the result.
- C8. Add the gutter check to `measure.py` now that `window.EEAAO` exists.

## Answers to the builders' open questions

- C: headings do not count toward the word budget. Agreed.
- C: cutting words at 360x640 instead of shrinking type is right. Keep the cuts.
- C: keep the essay's butt plug line. It is Aaron's own joke and the card is the comic relief.
- C: "Big action" stays until Aaron names it; it is on my list for him.
- B: eyes covering the `bit` fill in `kind` is fine.
- B: grouping the ring by colour group is right; C aligns the table (C4).
- A: `all` sub 0 running on time is acceptable for now (A5 and C6 are optional).

## Round 2 definition of done

Every must-fix above is closed with a before and after screenshot in `shots/r2/<who>/`; all gates pass (G3 included); `kbd.py` passes; no item I scored 4 or 5 gets worse. I will re-score everything; the bar is in RUBRIC.md.
