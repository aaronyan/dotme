# Review rubric: Everything on a bagel v2

How the Director reviews each round. Replaces section 9 of PLAN-V2.md.

## How a review runs

1. Read `plan/NOTES-A.md`, `NOTES-B.md`, `NOTES-C.md` and check each builder's definition of done.
2. Run `python3 build.py`, then `tools/measure.py`, `tools/ovf.py` and `tools/kbd.py`.
3. Take fresh screenshots myself (never trust only the builders' shots): every step at 1440x900, 390x844 and 360x640, light and dark; scrub steps at four progress points; reduced motion at 390x844 light and 1440x900 dark; `?debug=stage` once per step.
4. Read the page top to bottom twice: once as a reader on a phone, once with the canvas hidden.
5. Play every interaction by mouse, touch emulation and keyboard.
6. Score the items below, write `plan/REVIEW-<round>.md` with a score, evidence (a screenshot or a line) and a fix note per item, each fix note addressed to one builder.

## Gates (pass or fail; any fail means not ready, whatever the scores)

- G1. The build passes and there are no console errors at any size, theme or motion setting.
- G2. No em or en dashes; no `light-dark()`; no "illustrative" or "paperwork" in cards or on canvas.
- G3. Nothing dropped has returned: film minutes, cut length, money, cinema counts, the awards tally.
- G4. No film stills, characters or likenesses. Abstract geometry only.
- G5. Every number on the page traces to `plan/data/` or REAL-WORLD.md with a source in About the numbers. No stat from memory.
- G6. Quotes: only from the essay, each under 15 words, at most one per card.
- G7. No scroll trap and no keyboard trap anywhere.
- G8. No horizontal scroll at 360px; nothing in the reserved bottom right zone.

## Scored items (1 to 5 each)

Scale: 5 = I would show Aaron this as is. 4 = good, small polish only. 3 = works but a reader would notice. 2 = broken or confusing in places. 1 = missing or wrong.

| # | Item | What a 5 looks like |
|---|---|---|
| 1 | **Thesis and arc** | By card 2 a new reader knows the lens (attention) and that the yellow dot is theirs. Each beat follows from the last, and the hold at the end feels like the answer to the six tabs. |
| 2 | **Card 2 tone** | Reads as Aaron's favorite take, grounded and a little dry. One plain sentence about Vipassana, one real stat, no spiritual words. A skeptical reader does not roll their eyes. |
| 3 | **Voice and copy** | Sounds like the essay: warm, plain, first person, light humor. Within word budgets. Nothing reads machine-written. Three exclamation marks at most. |
| 4 | **Aaron's keeps** | Six tabs, the jump frames (names big, ratio as a grey subtitle), the ring and laundry motion, "flip the colors, flip the meaning" and the hold are all present and feel at least as good as v1. |
| 5 | **Real-world stats** | Used where PLAN 0.6 says and nowhere else. Each one makes its beat land harder, is drawn honestly (one study per chart, unit stated, rounding said), and has a plain tooltip. Null-safe. |
| 6 | **Data honesty and plain labels** | The day ring is labelled so that Aaron would not have to ask what anything means. Tooltips say what, how much and who measured it. Caveats live in About the numbers, which is complete and readable. |
| 7 | **Layout and spacing** | MOTION section 4 numbers hold at all three sizes: space under cards, gutter, card height, solo time. No ink under a card. Room at the bottom right. The page breathes. |
| 8 | **Signature motion** | The genre fuse, the page jump, the strip to drum to bagel to eye chain, the softening fight, let go and the hold each land. Transitions are match cuts on the ring, dots travel and never cut, 60fps on a phone-sized viewport. |
| 9 | **Motif** | The yellow dot's story (lands, splits, wanders, meets the other, lets go, stays) reads without captions. Yellow is only ever the reader. The second dot never leaves after `find`. |
| 10 | **Interaction** | Hover and tap on every chart; every play interaction is obvious without instructions, forgiving, and has no failure state. Tooltips never leave the screen. |
| 11 | **Accessibility** | Keyboard twins for everything, visible focus, `aria-pressed` and live messages, text twin per scene, hidden table for the day, sensible headings. Reduced motion gives a complete, calm page. |
| 12 | **Themes and visual polish** | Light and dark both look designed, not converted. WooCommerce Purple palette from tokens, Geist, nothing under 13px, no label collisions, consistent strokes and radii. |
| 13 | **Phones** | 390x844 and 360x640 feel first-class: cards readable, graphics large enough to mean something, touch targets 44px, touch never fights scroll. |
| 14 | **Site fit** | `index.tpl.html` goes through `assemble.py` unchanged; nav readable on every field scene; More band and placeholders intact; room left for the shared arrow and peek. |

## Ready to present to Aaron

All of these must be true:

- Every gate passes.
- No item under 4.
- Items 1, 2, 4 and 8 are each a 5. These are what Aaron asked about or asked to keep, and the reason the page exists.
- The average of all fourteen is 4.5 or higher.
- I have gone through the whole page once on each of the three sizes without writing a single new fix note.

If the bar is missed, the round ends with a fix list (at most ten items per builder, most important first, each with the screenshot that shows it) and another round starts. If the same item misses twice, I change the plan (cut or simplify the beat) instead of asking for a third try.

## What I tell Aaron when presenting

The card 2 decision and its fallback, where each real-world stat appears and its source, the plain meaning of the admin slot, anything cut for scope, and the one open question (the name of the 2.39:1 frame).
