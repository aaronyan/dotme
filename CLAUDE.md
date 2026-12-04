# Notes for agents working on this repo

This is Aaron Yan's personal site: a homepage, three Pudding-style scrollytelling stories and a Writing section. It is plain static HTML built by small Python scripts. There is no framework, bundler or npm install.

## Start here
- `README.md`: the short overview. `docs/BUILDING.md`: the full reference for editing, building, story status and deploying.
- `docs/STORY-GUIDE.md`: how to make a new story (idea, palette, texture, motion, the yellow dot, voice, accessibility, launch checklist).
- `DESIGN-SYSTEM.md` and `docs/themes.md`: tokens, colours, light and dark.

## Build
- `python3 build.py` writes `site/`. Deploy only `site/`.
- The film story is built from `src/movie/workspace/`: run `python3 src/movie/workspace/build.py`, copy its `index.tpl.html` to `src/movie/index.tpl.html`, then run the main build.
- Which stories show, and how: `data/stories.json` (`live`, `soon` or `hidden`). Cards, menus and the More band are generated from it; never hard-code them in a template.
- Colours: edit `data/themes.json`, then `python3 tools/themes.py`. Never use `light-dark()` in CSS; use the per-mode tokens.

## Rules
- No em or en dashes anywhere in copy. The builds fail on them.
- Write in Aaron's voice: warm, plain, first person, light humor. Run the humanizer skill (`docs/humanizer-SKILL.md`) on new copy.
- Yellow `#f2d76b` is only ever "you", the reader.
- Every chart gets hover or tap, reduced-motion and keyboard support, and an "About the numbers" note with a source per figure.
- Keep the bottom 86px and the right edge (about 50px on desktop) clear for the shared next arrow and progress rail.
- `docs/voice.md` is private and gitignored. Never commit or publish it.
