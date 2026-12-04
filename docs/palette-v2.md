# Palette v2: blue-led, Automattic Color Studio only

Every hex below is a named step from Color Studio v4.1.0 (`/home/claude/cs/package/dist/colors.json`). No mixed or invented colours.

## The decision: a night field, not a pale one

The hero and ending field becomes **Automattic Blue 80 `#02384d`** (deep petrol blue) with **Automattic Blue 0 `#ebf4fa`** text and **Automattic Blue 10 `#88ccf2`** dots.

Why the deep field and not the soft Automattic Blue 0/5 field:

- **Calm without going flat.** Yellow felt aggressive because it was a bright, saturated colour across the whole screen. AB 80 keeps the full-bleed poster but at low luminance and low chroma, so it reads as quiet, not loud.
- **The dots become lights.** 4,096 pale blue points on a night field look like a screen or a city seen from a plane: a population, lit. On a pale blue field the same ink dots just look like the yellow version in a new colour.
- **"You" gets its spark back.** A small yellow tag on AB 80 is 8.8:1 and reads instantly. On AB 5 the same tag drops to about 1.1:1 against the field and disappears.
- **The wipe gets better.** The 1-bit dither wipe now prints from night to white paper, a stronger "card coming out of the machine" moment than yellow to white.
- **It is the brand's own colour.** Automattic Blue is the company mark; arm B stays WordPress Blue, the product it first ran on. Two blues, two jobs, never side by side (B is never drawn on the field without the "you" patch).

Rejected: AB 90 `#022836` reads as near-black on most laptop screens and loses the "blue" the user asked for. AB 5 `#c4e2f5` is calm but weak (see above).

Yellow is kept, but demoted from a field to a tag: **Yellow 10 `#f2d76b`**, softer than the old `#FFD83D`, covering under 1% of any screen. It is still the only "you" colour. If the user wants zero yellow, the fallback is **Orange 10 `#ffbf86`** (same rules, re-run the checks below).

## Table

| Token | Role | Light | Dark |
|---|---|---|---|
| `--paper` | Ground | White `#ffffff` | Gray 100 `#101517` |
| `--card` | Colophon field, hover, track | Automattic Blue 0 `#ebf4fa` | Gray 90 `#1d2327` |
| `--ink` | Text, strong rules, focus | Gray 90 `#1d2327` | Gray 0 `#f6f7f7` |
| `--muted` | Secondary text, axes | Gray 60 `#50575e` | Gray 20 `#a7aaad` |
| `--rule` | Hairlines | Gray 10 `#c3c4c7` | Gray 70 `#3c434a` |
| `--field` | Hero and ending background | Automattic Blue 80 `#02384d` | Automattic Blue 70 `#02506e` |
| `--on-field` | Text and rings on the field | Automattic Blue 0 `#ebf4fa` | Automattic Blue 0 `#ebf4fa` |
| `--field-dot` (new, optional) | The 4,096 dots on the field | Automattic Blue 10 `#88ccf2` | Automattic Blue 10 `#88ccf2` |
| `--you` | Reader dot, patch, tag | Yellow 10 `#f2d76b` | Yellow 10 `#f2d76b` |
| `--on-you` | Text on the tag | Gray 90 `#1d2327` | Gray 90 `#1d2327` |
| `--a` | Control, disc | Gray 90 `#1d2327` | Gray 0 `#f6f7f7` |
| `--b` | Treatment, square | Blue 60 `#2a46ce` | Blue 30 `#7b90ff` |
| `--win` | Wall win | Celadon 50 `#008763` | Celadon 30 `#09b585` |
| `--loss` | Wall loss (outline + 25% dither) | Orange 50 `#b26200` | Orange 40 `#d67709` |
| `--flat` | Wall flat | Gray 30 `#8c8f94` | Gray 50 `#646970` |
| `--warn` | Peeking tick only | Red 50 `#d63638` | Red 30 `#f86368` |
| `--mark` | Accomplishment highlight band | Automattic Blue 5 `#c4e2f5` | Automattic Blue 70 `#02506e` |

The field is lighter in dark mode on purpose: on a Gray 100 page it must still rise as a field (AB 70 is 2.1:1 against the dark paper; AB 80 would be 1.5:1).

## Checks

Text (WCAG, target 4.5:1):

| Pair | Light | Dark |
|---|---|---|
| ink on paper | 15.9 | 17.1 |
| muted on paper | 7.3 | 7.9 |
| muted on card | 6.6 | 6.8 |
| on-field on field | 11.3 | 7.9 |
| on-you on you (tag text) | 11.1 | 11.1 |
| ink on mark | 11.8 | 8.2 (Gray 0 on AB 70) |

Marks (target 3:1 against their ground): field-dot on field 7.1 / 5.0; you on field 8.8 / 6.2; B on paper 7.3 / 6.4; win 4.5 / 7.0; loss 4.5 / 5.7; flat 3.2 / 3.3; warn 4.7 / 6.1; B on the you patch 5.1 light, 2.0 dark (the 2px paper ring around the reader dot carries the edge in dark: 6.4:1).

Data marks, run through the dataviz skill's `validate_palette.js` (OKLab, Machado CVD, worst of protan/deutan, target 8):

| Group (same screen) | Light ΔE | Dark ΔE |
|---|---|---|
| A / B | 29.5 | 31.6 |
| B / warn | 25.2 | 21.8 |
| Wall: win / loss / flat / you, all pairs | 8.0 (win/flat, protan) | 10.4 |
| you / B (reader patch) | 48.1 | 33.1 |
| you / field-dot (hero) | 19.8 | 19.8 |
| you / mark (never adjacent, checked anyway) | 16.7 | n/a |

Expected validator FAILs, by design: ink (A), Gray flat and Yellow 10 sit outside the categorical lightness band or chroma floor. A is the ink, flat is meant to read as grey, and "you" is a highlight that always ships with an ink ring and a text tag, never as a lone mark. The light Wall's win/flat pair is exactly at 8.0; the Wall's secondary encoding (loss is outline plus dither, and the legend is direct-labelled) covers it. Swapping win to Celadon 60 made win/loss worse (7.7), so Celadon 50 stays.

## The `<mark>` treatment: a blue highlighter stroke

Accomplishments get a low highlighter band, not a full block: it sits under the lower 55% of the x-height, so the text stays the hero and the band reads as a pen stroke. Blue means "what I built"; yellow still means only "you". Weight rises one step (Newsreader 500) so the highlight survives greyscale and print.

```css
.card mark{
  color:inherit;font-weight:500;
  background:linear-gradient(to top,var(--mark) 0 .62em,transparent .62em) no-repeat 0 100% / 100% 100%;
  padding:0 .12em;margin:0 -.04em;
  -webkit-box-decoration-break:clone;box-decoration-break:clone;
  transition:background-size .6s var(--ease);
}
/* The one motion: when a card becomes the active step, its marks draw left to right, once. */
.step:not(.on):not(.seen) .card mark{background-size:0 100%}
@media (prefers-reduced-motion:reduce){.card mark{transition:none;background-size:100% 100%}}
@media (forced-colors:active){.card mark{background:Mark;color:MarkText}}
::selection{background:var(--mark);color:var(--ink)}
```

Add class `seen` to a step the first time it turns `on`, so marks never un-draw on scroll back. Limit: about one or two marks per card; if every sentence is marked, nothing is.

## Ready-to-paste `:root`

Replaces lines 18 to 20 of `index.src.html`. The aliases `--field:var(--you)` and `--mark:var(--you)` must go: those roles now have their own colours.

```css
:root{color-scheme:light dark;
--paper:light-dark(#ffffff,#101517);--card:light-dark(#ebf4fa,#1d2327);--ink:light-dark(#1d2327,#f6f7f7);--muted:light-dark(#50575e,#a7aaad);--rule:light-dark(#c3c4c7,#3c434a);
--field:light-dark(#02384d,#02506e);--on-field:#ebf4fa;--field-dot:#88ccf2;--mark:light-dark(#c4e2f5,#02506e);
--you:#f2d76b;--on-you:#1d2327;--a:light-dark(#1d2327,#f6f7f7);--b:light-dark(#2a46ce,#7b90ff);--win:light-dark(#008763,#09b585);--loss:light-dark(#b26200,#d67709);--flat:light-dark(#8c8f94,#646970);--warn:light-dark(#d63638,#f86368);
--display:"Archivo","Helvetica Neue",Arial,sans-serif;--body:"Newsreader",Georgia,"Times New Roman",serif;--cut:14px;--ease:cubic-bezier(.2,.7,.2,1)}
```

Also: `<meta name="theme-color" content="#02384d" media="(prefers-color-scheme: light)">` and `content="#02506e"` for dark, so the phone's browser chrome matches the hero.

## Canvas and CSS changes needed

1. **Probe and keys.** Add `<i data-k="fielddot" style="color:var(--field-dot)">` to `#probe` and `'fielddot'` to `KEYS` in `script.js`.
2. **Hero and ending dots** (`script.js` lines 120 and 155): draw with `'fielddot'` instead of `'onfield'`, alpha .9. AB 0 dots at full count are too bright and glary on the night field.
3. **Reader dot on the field** (line 121, 155): stays `'you'`. Yellow on AB 80 is the brightest thing in the hero, which is the point.
4. **Paper knockout under the reader dot** (line 275): in hero scenes, a square reader currently gets a white `CSS.bg` box. On the field, fill that box with `CSS.field` instead (or skip it), or a white square flashes on the night field.
5. **Ring and leader** (line 279): `CSS.onfield` in hero scenes is correct; keep it.
6. **"You" tag** (lines 286 to 287): yellow fill, `on-you` text in every scene. The 1px stroke is `on-field` on the field and `ink` on paper (current logic already does this).
7. **Flip digits and any label drawn while the field is still visible** (`label()` line 172): use `on-field` text with a `field` halo while `bgA > 0`, not ink with a white halo.
8. **Dither wipe** (lines 255 to 258): already reads `field`; it now prints night to paper. No change beyond the token.
9. **Wall "you" square** (line 148): Yellow 10 on white is 1.4:1, so give it a 1px ink stroke, as the legend swatch already has.
10. **Never draw B on the field bare.** B on AB 80 is 1.7:1. During the flip the reader is always on its yellow patch (5.1:1), so this holds today; keep it that way.
11. **CSS:** `.hero-in`, `.cue::before` and the B-variant rail already use `--on-field`; they now resolve to AB 0. The colophon uses `--card`, now a faint Automattic Blue 0 rather than grey, which ties the end of the page to the blue system.
12. **Copy:** update the `COLOUR` comment in `index.src.html` and the palette section of `design-language.md` ("highlighter yellow means you" stays true; "yellow fields" no longer does).
