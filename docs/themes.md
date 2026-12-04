# Themes: light, dark and one accent set per story

Every colour on the site comes from one place. This page explains the roles, how light and dark mode work, how to add a colour or a story, and the contrast rules a change must pass.

## Files

| File | What it is |
|---|---|
| `data/themes.json` | The source. Every token, with its hex in light and dark mode and a one-line role. Edit this. |
| `src/shared/themes.css` | Generated from the JSON by `tools/themes.py`. The only CSS that defines colours. Do not edit by hand. |
| `src/shared/theme-head.tpl.html` | The theme script: picks the mode before first paint, runs the toggle, fires `themechange`. |
| `tools/themes.py` | Regenerates themes.css and checks every hex and every contrast pair. `--check` changes nothing and fails on problems. |
| `build.py` | Runs `tools/themes.py --check`, then inlines themes.css and the theme script right after `<meta charset>` in every page. No page fetches anything. |

All values are Automattic Color Studio colours (`data/automattic-color-studio-colors.json`). The one exception is the money story's light paper, `#f2f9f6`, which is Celadon 0 mixed 50% with White; the JSON records that recipe under `mix`.

## How the mode works

- Tokens are written as literal hex per mode, never `light-dark()`. Light values sit on `:root` and `[data-story=...]`; dark values sit under `:root[data-theme=dark]` (and a `prefers-color-scheme` fallback for when the theme script never ran).
- Why: Safari does not reliably re-resolve `light-dark()` inside custom properties when `color-scheme` changes at runtime, so the header toggle did nothing there. Do not reintroduce `light-dark()` in page CSS either; use the tokens.
- The theme script always sets `<html data-theme="light|dark">` before first paint, and `color-scheme` follows it for native controls and scrollbars.
- First visit: the page follows the system and keeps following it live. Once the reader presses the toggle, the choice is stored in `localStorage` under `theme` (wrapped in try/catch, so a blocked store just means "follow the system") and wins from then on, on every page.
- Every change fires `themechange` on `document` (`event.detail.theme` is `light` or `dark`): from the toggle, from the system while no choice is stored, from another tab, or when a page comes back from the back/forward cache. Canvases listen for it, re-read their `#probe` colours and repaint.
- Page to page: the new page's head script reads the same stored choice before it paints, so the view transition and the page arrive in the chosen mode.

## The toggle

A button with `data-theme-toggle` anywhere on the page flips the mode; the theme script handles clicks and keeps `aria-pressed` (true in dark mode) and the `title` in sync. The homepage header (`.tt`) and the story nav (`.sn-theme`) each have one, just left of "Stories". It is a half-filled circle that turns over in dark mode, with a 44px target, `aria-label="Dark mode"` and the header's own focus ring. In the story nav it uses the nav's colours (`--sn-f`), so it reads on a story's field and on paper, and it fades with the label and menu button when the nav goes quiet.

## Base tokens (every page)

| Token | Light | Dark | Role |
|---|---|---|---|
| `--paper` | `#ffffff` White | `#101517` Gray 100 | page background |
| `--surface` | `#ebf4fa` Automattic Blue 0 | `#1d2327` Gray 90 | full-width bands: contact, notes, footers, hover fills |
| `--raised` | `#ffffff` White | `#1d2327` Gray 90 | cards, stickers and slips on paper or a field |
| `--ink` | `#1d2327` Gray 90 | `#f6f7f7` Gray 0 | text, outlines, axes, the edge around yellow marks |
| `--muted` | `#50575e` Gray 60 | `#a7aaad` Gray 20 | secondary text, tick labels, captions |
| `--rule` | `#c3c4c7` Gray 10 | `#3c434a` Gray 70 | hairlines and gridlines |
| `--focus` | ink | ink | focus ring on paper (use `--on-field` on a field) |
| `--you` | `#f2d76b` Yellow 10 | same | the reader, and nothing else |
| `--on-you` | `#1d2327` Gray 90 | same | text and outlines on yellow |
| `--tooltip`, `--tooltip-ink`, `--tooltip-edge` | white, ink, ink | Gray 90, ink, ink | tooltips |
| `--chart-band` | `#dcdcde` Gray 5 | `#2c3338` Gray 80 | highlight band behind a chart region |
| `--chart-flat` | `#8c8f94` Gray 30 | `#787c82` Gray 40 | neutral series |
| `--chart-neg` | `#b32d2e` Red 60 | `#f86368` Red 30 | losses (also used as text) |
| `--card` | alias of `--surface` | | compatibility name for older page CSS |

Global swatches, for linking to other stories from anywhere (menus, the More stories band, homepage cards): `--impact-field`, `--impact-bit`, `--impact-on-field`, `--impact-shade`, and the same four for `money`, `movie` and `learn`.

## Story accent sets

A story sets `data-story="<key>"` on `<html>` and `<body>` (the build does this). Inside, these roles exist:

| Role | Meaning | impact (Automattic Blue) | money (Celadon) | movie (WooCommerce Purple) |
|---|---|---|---|---|
| `--field` | the deep band: step 80, step 70 in dark | `#02384d` / `#02506e` | `#004533` / `#005c44` | `#3c087e` / `#5007aa` |
| `--on-field` | text on the field | `#ebf4fa` | `#e4f2ed` | `#f2edff` |
| `--bit` | dots and squares on the field, step 10 | `#88ccf2` | `#66deb9` | `#d1c1ff` |
| `--mark` | highlight fill | `#c4e2f5` / `#02506e` | `#a7e8d3` / `#005c44` | `#e1d7ff` |
| `--accent` | links, kickers, emphasis on paper | `#036085` / `#5ab7e8` | `#007053` / `#31cc9f` | `#720eec` / `#a77eff` |
| `--shade` | hard offset block or shadow under a lifted card | `#24a3e0` | `#09b585` | `#720eec` / `#873eff` |
| `--chart-1` | first series | ink (arm A) | `#007053` / `#31cc9f` (compound) | `#873eff` (part 1) |
| `--chart-2` | second series | `#2a46ce` / `#7b90ff` (arm B) | Gray 30 / 40 (simple) | `#720eec` / `#b999ff` (part 2) |
| `--chart-3` | third series | | | `#3c087e` / `#e1d7ff` (part 3) |
| `--chart-pos` / `--chart-neg` | good / bad | Celadon 50 / 30, Orange 50 / 40 | accent, Red 60 / 30 | |

A story may also override base tokens when its look needs it. The money story's ledger does: paper `#f2f9f6` / `#001c15`, surface and slips `#ffffff` / `#003024`, rules `#a7e8d3` / `#005c44`. Impact adds `--chart-alert` (Red 50 / 30, a broken test). Movie adds `--chart-quiet` and `--deep`, and maps `--card` to `--raised` (white stickers).

Pages keep their own short names as aliases (for example the money page's `--green:var(--accent)`), declared in the page's `:root` after themes.css. Never give an alias a name the theme already uses (the money page's old `--shade` meant the chart band, so its probe now reads `--chart-band`).

## Contrast rules

Checked by `tools/themes.py` in both modes, for the base and inside every story scope:

- **Text: 4.5:1.** ink, muted and accent on paper, surface and raised; on-field on field; tooltip ink on tooltip; on-you on you; chart-neg on paper and raised (it is used for labels).
- **Chart marks and focus rings: 3:1.** bit and you on the field; every chart role on paper; the focus ring on paper; the tooltip edge on the tooltip.
- **Yellow on paper is 1.4:1 on white**, so a yellow mark on paper always carries an ink edge (`outline: 1.5px solid var(--ink)` or a stroked canvas outline). On a field it needs nothing.
- **Rules, bands and shades are decorative** and have no floor; they must never be the only thing carrying meaning.

## Adding a colour

1. Pick the Color Studio step. Use one already in the JSON if the role exists.
2. Add the token to `base` (every page) or to a story's `tokens` in `data/themes.json`, with `light`, `dark` and `role`.
3. If it is text or a chart mark, add the pair to `contrast.text` or `contrast.marks`.
4. Run `python3 tools/themes.py`. Fix any `FAIL` by moving a step darker (light mode) or lighter (dark mode).
5. Use it as `var(--token)` in CSS. On a canvas, add `<i data-k="token" style="color:var(--token)">` to the page's `#probe` and read it with `getComputedStyle` (see any story's `pal()` / `readPalette()`).

## Adding a story theme

1. Pick a Color Studio hue no other story uses.
2. Add `stories.<key>` to `data/themes.json` with at least `field` (80 light, 70 dark), `on-field` (0), `bit` (10), `accent` (50 or 60 light, 20 or 30 dark), `shade` (30) and the chart roles it needs. Add `title` and `hue`.
3. Run `python3 tools/themes.py`. The global swatches `--<key>-field`, `--<key>-bit`, `--<key>-on-field` and `--<key>-shade` appear automatically.
4. In `build.py`, build the page with `story(page, "<key>")`, which puts `data-story` on `<html>` and `<body>` and inlines the theme.
5. In the page: no colour hex in CSS; read canvas colours through a `#probe`; listen for `themechange`; let the nav pick up `--field` and `--on-field` (set `body{--sn-field-fg:var(--on-field)}` if the field scene names differ from `crowd`, `hero`, `end`).
6. Add the story's swatch to the homepage menu, the story nav and the More stories band with `var(--<key>-field)`.

## Checklist for any themed page

- [ ] No colour declared outside themes.css except page aliases (`--x:var(--role)`) and the documented fixed values on fields (white googly eye, `#c4e2f5` portrait caption).
- [ ] `python3 tools/themes.py --check` passes.
- [ ] Canvases read colours from `#probe` (or resolve tokens per mode) and repaint on `themechange`.
- [ ] Every yellow mark on paper has an ink edge.
- [ ] Screenshots in light and dark at 1440x900 and 390x844: toggle at runtime, reload (the choice stays), follow a link (the next page keeps it).
- [ ] The nav reads on the field and on paper (`sn-paper`); the toggle has a visible focus ring in both.
- [ ] No console errors, no horizontal scroll at 390px, no em or en dashes.
