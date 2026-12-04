# You Were a Coin Flip: design language

## The idea: a tabulating card

The page behaves like a punched card, the record Hollerith built to count the 1890 census and the real ancestor of an experimentation platform: one card per person, a hole is a bit, a machine sorts the deck. A card column has 12 punch rows, so 4,096 is one column's worth of states. The SDK punches your card, the ETL reads it, the Spark join sorts you into the deck. A card shows tone only by hole density, hence 1-bit ordered dither for every band. Text cards borrow the clipped corner. The Wall is a card tray. The ending re-files you.

One card has been pulled and highlighted: yours. Highlighter yellow means "you" and nothing else.

## Six-line plan

- **VOICE**: a practitioner talking across a desk. First person singular, plain verbs, specific numbers, admits being wrong.
- **IDEA**: the tabulating card; every reader is a record, every tone is holes.
- **PICTURE**: one sticky field of 4,096 marks on white, 1-bit dither for every band, one highlighted card.
- **COLOUR**: white paper, highlighter yellow fields for "you", ink control, cobalt treatment, signal red only for peeking.
- **TYPE**: Archivo (wide, heavy) for titles, labels and numbers; Newsreader for the essay.
- **LAYOUT**: left-aligned text cards over a full-bleed canvas; flat colour fields run edge to edge.

## Palette

| Token | Light | Dark | Role |
|---|---|---|---|
| `--c-paper` | #FFFFFF | #18231F | Ground; night slate, not navy |
| `--c-card` | #EEF1F4 | #22302B | Colophon field, hovers, track |
| `--c-ink` | #172026 | #E9EEEA | Text, strong rules |
| `--c-ink-muted` | #56616B | #A3B0AA | Secondary text, axes |
| `--c-rule` | #C9D0D6 | #3A4A44 | Hairlines |
| `--c-you` | #FFD83D | #E8C93F | Dominant: hero, closing, reader patch |
| `--c-on-you` | #172026 | #18231F | Anything on yellow |
| `--c-arm-a` | #172026 | #E9EEEA | Control, disc |
| `--c-arm-b` | #2148D0 | #7A93FF | Support: treatment, square |
| `--c-win` | #00896B | #22A985 | Wall win, solid square |
| `--c-loss` | #B36200 | #C4862C | Wall loss, outline + 25% dither |
| `--c-flat` | #8A949C | #6B7A74 | Wall flat, solid square |
| `--c-warn` | #D42A2A | #F0605A | Sharp accent: peeking only, vertical tick |

Validated (OKLab, Machado CVD) per on-screen group: A/B ΔE 27.6 light, 28.5 dark; B/warn 26.7, 23.8; win/loss 10.3, 10.6; every mark 3:1 or better. Warning and win/loss never share a screen, and the tick is warning's alone. Text never wears a data colour. Cobalt never sits on yellow in dark mode (1.7:1): the canvas is yellow only before your flip.

## Type

Google Fonts: Archivo (variable width 62 to 125, weight 100 to 900) and Newsreader (optical size 6 to 72, 400 to 600, italic).

| Size | Value | Use |
|---|---|---|
| Hero | clamp(52px, 13vw, 160px) | The poster's name only. Archivo wdth 125, wght 800 |
| Title | clamp(32px, 2rem + 1.4vw, 52px) | Section titles. Archivo wdth 112, wght 750 |
| Lead | 22px | Scorecard numbers, slider readout, closing line on phone. Archivo 600, tabular |
| Body | 17px (16px under 720px) | Essay. Newsreader 400, line-height 1.55, max 62ch |
| Label | 14px | Canvas annotations, chips, axis, notes. Archivo 500, line-height 1.3 |

Titles: line-height 1.05, tracking -.02em, left aligned. Labels sentence case, no tracking, numbers tabular. No monospace anywhere.

## Spacing, grid, layout

Scale (4px base): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.

- **Desktop, 1024px up**: 12 columns, 24px gutters, margin max(24px, 5vw). Cards in columns 1 to 5 (max 34rem). Sticky canvas 100vw by 100svh; the square field sits in columns 6 to 12, 64px clear top and bottom.
- **Tablet, 720 to 1023px**: cards in columns 1 to 6, field in the right half.
- **Phone, under 720px**: canvas full-bleed, field in the top 55%; solid paper cards in the lower 45%, 16px side margins. Steps 100svh apart.

Yellow hero, yellow closing and card-grey colophon run edge to edge. No boxed sections.

## Components

- **Text step card**: paper, 1.5px ink border, 4px radius, top-left corner clipped 14px (ink layer with clip-path, paper layer inset 1.5px). Padding 24px, 20px on phone. No shadow, no accent bar.
- **A/B buttons**: 56px tall, min 132px wide, 1.5px ink border. A shows a 12px ink disc, B a 12px cobalt square. Hover: card fill. `aria-pressed`: arm-colour fill, paper text.
- **Slider**: native range, 44px hit area, 6px card track, ink fill, 28px ink square thumb. Lead-size readout: "I think 30% of tests win".
- **Ship it**: ink fill, paper text, 48px, the most tempting button on the page. Afterwards: red tick glyph, ink text "You shipped a coin flip. A and B were identical."
- **Scorecard row**: clipped-corner card; metric, A value, B value (Lead, tabular), interval strip, verdict glyph plus word. Strip: 1px ink zero line, cobalt 50% dither interval, 2px ink estimate tick. Phone: values wrap.
- **Legend chips**: 10px glyph, 14px ink label, 16px apart, no border; 44px tall if they toggle.
- **Reader dot**: arm colour and shape at 2.5 times field size (10 to 18px), 2px paper ring, on a yellow square patch (dot plus 8px).
- **"You" label**: yellow tag, ink "you" in Label 600, 1px leader, up and right, flips near edges.
- **Term**: inline button, dotted muted underline; popover on hover, focus or tap, 1px ink border, max 280px; Escape closes.
- **Colophon, "Field notes"**: card-grey field, two-column definition list on desktop. Says plainly that the readers and the Wall are simulated from summary rates.
- **Focus**: 3px ink outline, 2px offset, every control, both themes.

## Canvas drawing rules

- Pitch = floor(field / 64); dot = max(3, round(pitch × 0.6)) CSS px, device-pixel snapped: about 3px phone, 5px tablet, 7px desktop. Below 5px shape is unreadable, so arms also split by position.
- A is a disc, B a square, everywhere. Products group by position, labelled in ink, never coloured.
- Dither: Bayer 4×4, 2 CSS px cells; set when density > (m + 0.5) / 16. Bands 50%, loss fill 25%.
- Lines: 1px rules and leaders, 1.5px outlines, 2px data lines and ticks.
- Annotations: Label-size ink, 4px paper halo, 1px leader ending in a 3px dot. A few, never one per mark.
- Persistent muted note: "4,096 simulated readers".

## Motion

120ms press, 240ms UI, 600ms step reflow, 1,200ms multiply and condense; ease `cubic-bezier(.2,.7,.2,1)`, linear when scroll-scrubbed. Dots stagger by index hash over 0 to 400ms. The one theatrical moment: your dot flips twice in 480ms, then a 900ms dither wipe prints the field from yellow to paper. Pipe: 700ms travel, 400ms hold per station.
**Reduced motion**: 120ms fades, no flip or wipe, beat 5 steps through days 7, 14, 28, threads appear drawn.

## Microcopy

First person for the author, second person for the reader, and "you" is always the dot. Sentence case, numerals, no exclamation marks, no em dashes. Buttons name the action: "Pick A", "Lock in my guess", "Ship it". Results are plain sentences: "It's a tie. Neither button moved signups." Say "can't tell yet", not "not significant". Define each stats word once, through a term popover. No "just", no "simply", no hype.
