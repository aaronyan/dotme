# Site plan: stories told in dots

## Should the Coin-Flip Machine be the homepage?

No. Make it the first and largest card on it.

**For:** it is the strongest proof of your work, and a visitor's coin flips within a second.

**Against:** it is a 12 minute scroll, and most visitors want who you are and how to reach you in ten seconds. Its hero names a machine, not you. Once the money story ships, the homepage would quietly rank work first.

**Recommendation:** a short homepage that introduces you and lays out the stories as cards, the Coin-Flip Machine live and largest. The story moves to `/coin-flip-machine/`.

## The idea: you are the yellow dot in every story

Every story is drawn in bits, and one bit is always the reader, in Yellow 10 `#f2d76b`: a coin flip in the work story, the first dollar in the money story, the head of a wandering line in the notes. Yellow is the one colour that never changes; everything else belongs to a story.

It is the same dot everywhere: the random ID that flips your coin is stored once in `localStorage` (`dot-id`) and reused by every story and preview. Nothing is sent anywhere.

Each story owns one Color Studio hue, used in four fixed steps:

| Story | Hue | Field (80, dark 70) | Bit (10) | Mark (5, dark 70) | Motif |
|---|---|---|---|---|---|
| The Coin-Flip Machine | Automattic Blue | `#02384d` / `#02506e` | `#88ccf2` | `#c4e2f5` / `#02506e` | disc or square, split by a flip |
| Compounding | Celadon | `#004533` / `#005c44` | `#66deb9` | `#a7e8d3` / `#005c44` | squares stacking at 7% a year |
| What I'm learning | Pink | `#700f3b` / `#8c1749` | `#f7a8c3` | `#f2ceda` / `#8c1749` | a random walk with drift |

Paper, ink, type, the clipped-corner card and the 1-bit dither are shared (palette v2). Bits on fields measure 4.9 to 7.1:1, field text 7.0 to 12.6:1, yellow on any field 6.2:1 or more.

**Coming soon:** an unfinished story's field prints at 50% Bayer dither over paper, half-punched. At launch it goes solid. No grey-out, no lock icon.

## Navigation

- **Header:** 64px (56px phone). Your name as the wordmark, linking home; "Stories", "About" and a theme toggle right. Over a field it takes `--on-field`; it hides on scroll down, returns on scroll up.
- **Next story:** after each colophon, a full-bleed band in the next story's field (dithered if coming soon) with title, dek and its mini-preview, plus an "All stories" link. Publication order, wrapping round.

## URLs and hosting

```
/                       index.html (the homepage)
/coin-flip-machine/     index.html, script.js, og.png
/compounding/           index.html (one screen until launch)
/learning/
/assets/                site.css (tokens), site.js (header, theme, dot-id), fonts
/404.html
```

Each story is a self-contained folder, so clean URLs work on any static host (GitHub Pages, Netlify, Cloudflare Pages). Stories share `/assets/site.css` and set their hue with `<html data-story="money">`. Each `og.png` (1200x630) shows the story's field, bits and title.

## Homepage spec for the builder

Paper page, palette v2 tokens, Archivo and Newsreader, left-aligned. Margins `max(24px, 5vw)`, 16px on phone. The cards are the only colour.

**1. Header** as above.

**2. Intro.** Padding 96/64px (48/40 phone).
- H1, Archivo wdth 112 wght 800, `clamp(40px, 3rem + 2vw, 76px)`, line-height 1, max 14ch: "I count things for a living, and for fun."
- Bio, Newsreader 20px/1.55 (18px phone), max 34em: "I'm a data scientist at Automattic. For ten years I've built ExPlat, the experimentation platform that WordPress.com, WooCommerce, Pocket Casts and Day One use to test their ideas. Outside work I read about money, mostly how small, boring habits compound. Here I tell those stories with data you can scroll."
- Label 14px muted, after a 10px yellow square: "Every story has a yellow dot in it. That one's you."

**3. Stories.** Desktop (1024px up): 12 columns, 24px gutters; live card in columns 1 to 7 spanning two rows, coming-soon cards stacked in 8 to 12. Tablet: live card full width, two below. Phone: one column, 24px gap.

Card: 1.5px ink border, 4px radius, top-left corner clipped 14px, no shadow. Preview canvas on top (5:4 large, 16:9 small, 4:3 phone); text panel below, 24px padding (20px phone): title Archivo wdth 112 wght 750, 40px large, 28px small; dek Newsreader 17px; meta Label 14px muted. A live card is one link, 3px ink focus ring, 2px title underline on hover. Coming-soon cards are not links.

Previews play on pointer enter or focus; on touch, once at 60% in view. Reduced motion shows the end frame. Otherwise they are still.

- **The Coin-Flip Machine.** Meta: "Work, 12 minute read". Dek: "Ten years building Automattic's experimentation platform, told with 4,096 readers and one coin flip. Yours." Preview: AB 80 field, 32 by 20 grid of AB 10 dots, your yellow dot at its `dot-id` position. On play each dot flips (400ms, staggered) into an AB 0 disc (A) or a Blue 30 `#7b90ff` square (B, 4.3:1), then they slide into two halves over 600ms; yours lands with its group. Leaving reverses it.
- **Compounding.** Meta: "Money, coming in 2027". Dek: "Why the dullest chart in personal finance is my favourite one, with a debt to The Psychology of Money." Preview: Celadon 80 field at 50% dither; 30 columns of Celadon 10 squares, height 4 x 1.07^year (4 to 28). At rest only year one shows, your yellow square at its base. On play columns build left to right over 1.6s, easing in so the end rushes; hold 1s, reset.
- **What I'm learning.** Meta: "Notes, coming soon". Dek: "Short notes on what I'm reading, testing and getting wrong, kept when something sticks." Preview: Pink 80 field at 50% dither; 120 Pink 10 dots walk right with a slight upward drift over 1.6s, yellow dot at the head, seeded by date so it changes daily.

**4. Contact.** Full-bleed `--card` field. Title "Elsewhere", 32px; one Newsreader line: "Email is the fastest way to reach me. I read everything and answer most of it." Underlined links, Archivo 16px, 44px tall: Email, GitHub, LinkedIn, RSS.

**5. Footer.** Label 13px muted: "Static pages, no tracking. Your dot lives only in your browser."
