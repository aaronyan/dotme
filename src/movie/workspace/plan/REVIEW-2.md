# Review 2: Everything on a bagel v2

Director's review of the round 2 build, against `plan/RUBRIC.md` and `plan/REVIEW-1.md`.

**Verdict: one more short round, layout only, then present.** Every must-fix from review 1 is closed and I checked each one myself. The story, the copy, the data and the motion are at the bar. What stops me presenting today is new: the site's shared "next" arrow and section rail landed after the builders started, and on the real page the arrow now sits on top of the quote credits, the 100-dot strip and the bagel scale. The site rule that fixes it (keep the bottom 86px clear under sticky cards) is not in the v2 engine yet. Round 3 is that one change plus rail clearance and two small leftovers. Average score 4.4; the bar is 4.5 with no item under 4.

## What I did

- `python3 build.py`: passes. `measure.py`, `ovf.py`, `site_sim.py`, `theme.py` (real clicks): pass. No console errors anywhere.
- `kbd.py`: 44 problems, none from the v2 page. All 44 are the shared section rail that the build now injects into `test.html` ("Section N of 22" buttons, 20 by 16px, no focus ring). Every v2 control passes, including the task buttons that failed last round. The rail is a site item; see the note for the coordinator at the end.
- Fresh screenshots in `shots/review2/`: every step plus scrub points at 1440x900, 390x844 and 360x640, light and dark (`rest/`, 264 shots), reduced motion (`rm/`), `?debug=stage` (`debug/`), contact sheets (`sheets/`).
- Replayed every interaction and scroll chain at all three sizes (`play.py`, frames in `play/`), and the tabs click path and frame gaps (`t2.py`): median 16.7ms, one 33ms frame at 390, none at 1440.

## Review 1 must-fixes: all closed

| Fix | Checked | Evidence |
|---|---|---|
| A1 jump: four named frames rest, no empty stretch, phones show all four | Yes | `rest/jump_1440x900_light.png`, `jump_p25`, `jump_p32`, `rest/jump_390x844_light.png` (2 by 2 grid) |
| A2 tabs announcements | Yes | "All of you on Joy." then "You stayed 2.6 s." on release, both sizes |
| A3 tabs presence | Yes | Tethers read in light; slivers tug while idle |
| A4 card 2 timing | Yes | 2022 lit and the dot landed by 3 s (`play/1440_light_all1_t3.png`) |
| B1 cycle rest | Yes | Full centred ring with labels at rest at all sizes (`rest/cycle_390x844_light.png`) |
| B2 let go starts free, one label | Yes | "Hold on", unpressed at rest; pressed only after my click; reduced motion starts free |
| B3 phone strip | Yes | 14px ticks, colours read at 360 (`rest/cycle_p55_360x640_dark.png`) |
| B4 dark chores arc | Yes | Clearly visible (`rest/cycle_p85_1440x900_dark.png`) |
| B5 find pair | Yes | Larger pair with a soft ring; the eye lands on it at 1440 |
| C1 to C5 copy, table order, button | Yes | "In the opening scene"; jump card explains the hop; table order matches the ring |

## Gates

All eight pass. G3 is clean: no film minutes left on the page. G8 passes as written, but the reserve it protected (bottom right 64px) is obsolete; see A1 and C1.

## Scores

| # | Item | R1 | R2 | Note |
|---|---|---|---|---|
| 1 | Thesis and arc | 4 | 5 | Lens clear by card 2; jump card now explains itself; the hold answers the tabs. |
| 2 | Card 2 tone | 4 | 5 | Grounded, one plain sentence on Vipassana, real stat, dot lands on cue. C's opening sentence differs from mine and from Aaron's draft; it reads well and is flagged for Aaron. |
| 3 | Voice and copy | 4 | 5 | Reads like the essay. Three exclamation marks. |
| 4 | Aaron's keeps | 3 | 4 | Tabs, ring, flip and hold are at or above v1. Jump frames are right on desktop; on phones the 2 by 2 grid runs to the screen edge and under the rail. |
| 5 | Real-world stats | 4 | 5 | Five stats, each one study, each with a plain tooltip. |
| 6 | Data honesty and labels | 4 | 5 | Phone legend added; table order matches the ring; admin slot explains itself. |
| 7 | Layout and spacing | 4 | 3 | The page's own spacing is right, but against the site's new controls it is wrong: the arrow covers quote credits on every quote step, the strip caption in `jump`, and the scale in `bagel`. |
| 8 | Signature motion | 3 | 4 | Jump, strip to drum to bagel, flip, fight and hold all land. One weak moment left: the coil at the start of the roll is small (`rest/cycle_p30_*`). |
| 9 | Motif | 4 | 5 | The pair is findable; the second dot stays to the end. |
| 10 | Interaction | 4 | 5 | Nothing starts in the wrong state; nothing can be failed. |
| 11 | Accessibility | 4 | 4 | `#hold-btn` still swaps its label under reduced motion while setting `aria-pressed`. |
| 12 | Themes and polish | 4 | 4 | Dark is solid. `oscars` sits high in its stage on desktop; a few phone labels touch the rail. |
| 13 | Phones | 3 | 4 | Cycle and jump fixed. Right-edge clearance and the 86px rule outstanding. |
| 14 | Site fit | 5 | 3 | Build and nav are fine; the arrow and rail rules are not met yet. |

Average 4.4. Under 4: items 7 and 14, both from the new site controls. Must-be-5 items not yet 5: 4 and 8.

## Fix list for round 3 (short)

The site rules now in force: the next arrow is a 56px button at bottom centre, 18px from the bottom; sticky cards keep the bottom 86px clear so the arrow sits under them; the section rail is 28px from the right edge on desktop and 10px on phones; there is no card peek and no bottom right reserve.

### Builder A

Must-fix
- **A1. The 86px rule.** Card and quote placement becomes `top = max(floor, H - height - 86)` at every size (plus the safe-area inset), replacing the 63 / 42 / 32 under-space. Read it from C's probe as before. The stage ends 28 / 40px above the card as now. At 360x640 the stage minimum drops to what fits (about 250px); every A scene must still read there, and `fits()` must hold.
- **A2. Retire the reserved zone.** Remove `CTL` from hit, tap and drag (or make it empty), and remove it from `?debug=stage`.
- **A3. Rail clearance.** Nothing a scene draws within 26px of the right edge on phones or within 50px on desktop. Today: the phone 2 by 2 frames run under the rail (`rest/jump_390x844_light.png`, `rest/jump_360x640_dark.png`), and the tabs caption "47 s: average on one screen" reaches it at 390. Simplest is to shrink `ST` on the right by that amount and let scenes follow.

Nice-to-have
- A4. Phone 2 by 2 frames: 8px more between the two rows so the names breathe.

### Builder B

Must-fix
- **B1. Follow A1 and A3.** Check every B scene at the new, shorter stage (360x640 especially: the phone legend plus ring, the oscars 6 and 5 rows, `here` with its timer). Keep labels clear of the rail: "Dad's breakfast" in `here` touches it at 390 and 360.
- **B2. `#hold-btn` under reduced motion:** one label, "Stay here", with `aria-pressed`. Tell C so the card copy matches.

Nice-to-have
- B3. The coil at the start of the roll: let it start at the ring's full size and shrink as it lays the strip, or centre it vertically, so p 0.2 to 0.35 does not read as a small circle in a corner.
- B4. `oscars` at 1440: centre the row and pair vertically in the stage.

### Builder C

Must-fix
- **C1. Under-space token to 86px** at all sizes (plus safe-area), for cards and quote steps. Remove the 48px last-line spacer and the right padding that protected the old bottom right zone. Re-check card max heights at 360x640 against the shorter stage; if a card must give, cut words with `.opt`, never type size.
- **C2. `measure.py`:** target under-space 86, drop the reserved-zone check, add two checks: nothing in a card or quote within the arrow's box (56px wide, bottom centre, 18 to 74px from the bottom), and no canvas ink in the rail strip (use `EEAAO.ST`).
- **C3. `kbd.py`:** report shared site controls (nav, arrow, rail) separately from v2 controls, so the page's own result is visible.
- **C4.** If B changes the hold label (B2), match the reduced-motion card copy and the twin.

Nice-to-have
- C5. Real-font check on a machine with network (still open from round 1).

### Round 3 definition of done

Arrow never overlaps text, a control or a chart mark at any step, at all three sizes, both themes: prove it with one screenshot per step from `test.html` (which now includes the arrow and rail). All gates pass; nothing I scored 5 gets worse. I will re-score items 4, 7, 8, 11, 13 and 14 and spot-check the rest.

## For the coordinator (site, not v2)

The section rail's buttons are 20 by 16px with no visible focus ring in `test.html`. That fails the site's own 44px target and focus rules, on every story. Worth a look by whoever owns `story-arrows.tpl.html`.

## Presentation for Aaron (draft, to use once round 3 passes)

**What's new versus v1**
- It follows your essay now, theme by theme, instead of following the film's numbers. Minutes, cut length, money and every "illustrative" label are gone.
- Real-world data sits next to the film: how common meditation has become (about 1 in 13 US adults in 2002, 1 in 6 in 2022), 47 seconds on a screen, minds elsewhere 47% of the time, 1 in 5 US adults lonely on a given day, 56% of people worldwide helping a stranger. Hover or tap any of it for the source.
- The ring is an average American day in 144 ten-minute slots. Laundry gets one. "Bills and household admin" gets one, and its tooltip says plainly that doing your taxes is logged there and can't be split out.
- Seven quotes from your essay, each on its own quiet step. The Oscars have their own card.
- A second dot joins yours at "connection" and stays to the end.
- Much more room under the cards.

**Three moments to look at**
1. **The jump.** Four named frames, then the page itself re-cuts to each universe as you scroll, and your card dims as you lose the thread.
2. **Laundry to bagel to googly eye.** The day rolls out as a strip, bends into a drum, spins as you scroll, becomes the bagel, and flips. One continuous move.
3. **Let go, then hold.** Hold the other dot and it strains; let go and it comes back by itself. Then press and hold at the end: the six tabs go quiet and the card fades.

**Decisions for you**
1. **Card 2's opening line.** The build says "It's about where our attention goes." That is our edit for length, not your sentence. Approve it, or give us your wording (about 8 words). Fallback if the whole card feels soft to you: fold it into card 1.
2. **The 2.39:1 frame** is labelled "Big action". Is there a name you would rather use?
3. **The rocks card** keeps your essay's butt plug line. Keep, or soften to "trophies"?
4. **Loneliness figure.** We used Gallup's measured "1 in 5 on a given day" instead of the Surgeon General's "about half". Happy with that?
5. Optional next step: the socializing trend (47 to 35 minutes a day since 2003) is only a tooltip today. It could become its own beat if you want more data in the connection section.
