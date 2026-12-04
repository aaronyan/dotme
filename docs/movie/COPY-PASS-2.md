# Copy pass 2: story

Goal (Aaron): cards should tell a small story, not describe the chart. Each headline is now a hook or a turn. Each card gives the number that lands and then ties it to a theme. Each card also hands off to the next one.

Arc: the film as a ring, then the six pulls on Evelyn (attention), then the cut (the directors choosing where attention goes). In Part 2: even the frame jumps, then "meanwhile, in our universe" (box office), then it kept coming back, then the Oscar for kindness. In Part 3: flip the colors, press and hold, and the quote.

Locked lines are unchanged (checked by script). No facts added: every number is in data/research.json or on the page already. 130 = 12 + 76 + 42, the minutes before Part 3 starts (2:10:02). 1,633 cinemas after the Oscars against 1,250 when it went wide are both in the weekly table. No em or en dashes. One quote. No class or structure changes (class list diffed).

## Cards (src/page.html)

**minutes**
- Heading: "A movie in three parts" (locked, unchanged)
- Before: Hi there! Here's the whole film as 139 dots, one for each minute. / The title only shows up in pieces, on three part cards. After a 12-minute untitled opening, Everything runs 76 minutes, Everywhere runs 42, and All at Once gets only about 2. Then come the title card and about 7 minutes of credits. / Small: Part start times are from my own viewing, and the Part 3 and credits split is approximate. Tap a dot for its minute.
- After: Hi there! This ring is the whole film: 139 dots, one per minute. / After 12 untitled minutes, the title shows up in pieces. Everything runs 76 minutes. Everywhere runs 42. All at Once? About 2. It takes 130 minutes to earn those two. / Small: The hollow dots are the title card and credits. Part times are from my own viewing. Tap a dot for its minute.

**pull**
- Heading before: Pulled in six directions. After: **Evelyn has six tabs open**
- Before: The first ten of those minutes are a whirlwind for Evelyn: taxes, a customer's laundry, a party, her father, her daughter, her husband.
- After: Taxes, a customer's laundry, a party, her father, her daughter, her husband. In the film's first ten minutes, they all want her at once.
- Unchanged: "We've all been there. Spread attention so thin, nothing gets all of it." and the small note.

**cut**: unchanged (locked). It follows on from "Spread attention so thin" to "practiced what they preached".

**jump**
- Heading before: We all verse-jump in our own way. After: **Even the frame jumps**
- Before: The film changes frame shape as it jumps: memories in 4:3, everyday life in 1.85:1, hot dog fingers in 2:1, and big action in a wide 2.39:1. / Mine are one more reel, or getting lost in thought. Fun, and often a healthy escape.
- After: Memories shrink to a boxy 4:3. Everyday life sits at 1.85:1, hot dog fingers at 2:1, and big action stretches to 2.39:1. / We all verse-jump in our own way. Mine is one more reel, or a daydream. Fun, and often a healthy escape.
- The old heading line moved into the body.

**slowburn**
- Heading before: Opened in 10 cinemas. After: **Its biggest weekend was its fourth**
- Before: By its fourth weekend it was in 2,220, and that weekend was its biggest. That's what people telling each other looks like. / Even Jobu Tupaki, with every universe at hand, just wants someone who sees what she sees. We all want that connection. / Small: In week 5 it passed its reported budget of up to $25 million. Gross isn't profit, though.
- After: Meanwhile, in our universe, it opened in just 10 cinemas. Three weeks later it was in 2,220, and that was its biggest weekend. People told people. / Even Jobu Tupaki, with every universe at hand, just wants someone who sees what she sees. We all want that connection. / Small: It passed its reported budget (up to $25 million) in week 5. Gross isn't profit, though. Tap a week for more.
- "Meanwhile, in our universe" is the hand-off out of the verse-jump card.

**cycle**
- Heading before: Laundry and taxes, and back again. After: **Like laundry and taxes, it kept coming back**
- Before: Like laundry and taxes, the film kept coming back: in July, after the Oscar nominations, and again the week after the Oscars. / Waymond would have happily done laundry and taxes with Evelyn. Shared, even the mundane becomes extraordinary. / Small: Longer bars mean bigger weeks. Tap one to see its week.
- After: Back in July. Back after the Oscar nominations. And after the Oscars, almost a year in, it was in 1,633 cinemas, more than when it first went wide. / Waymond would have happily done laundry and taxes with Evelyn, again and again. Shared, even the mundane becomes extraordinary. / Small: Tap a bar for its week.

**awards**
- Heading before: Won seven Oscars, one for kindness. After: **And the Oscar for kindness goes to...**
- Before: Seven wins from eleven nominations. One went to Ke Huy Quan for Waymond, my favorite character, who meets every fight with kindness and laughter. / It's easy to mistake that for weakness. I think it's the film's real strength.
- After: Ke Huy Quan, for Waymond, my favorite character, who meets every fight with kindness and laughter. It was one of seven wins from eleven nominations. / It's easy to mistake kindness for weakness. I think it's the film's real strength.

**bagel**
- Heading before: A bagel, or a googly eye. After: **Flip the colors, flip the meaning**
- Body: locked, unchanged.

**here**
- Headings unchanged: "Press and hold. That's it." / "Tap to stay. That's it." (reduced motion)
- Before: Evelyn starts the film pulled six ways and ends it here, with the people she loves.
- After: Evelyn starts the film pulled six ways and ends it right here, with the people she loves. (The rest is unchanged in both the motion and reduced-motion versions.)

**end**: unchanged.

## Hints
Every tap hint is now the last small line of its card, in one pattern: "Tap a dot for its minute." / "Tap a week for more." / "Tap a bar for its week." / "Tap a dot for its category." / "Or tap a frame to jump there."

## Script strings
- scenes-a.js, jump status: "Jumps: N. You are in the 4:3 frame: ..." -> "Jumps: N. Now in the 4:3 frame: ..." (shorter, so it wraps less on small phones).
- No canvas labels changed.

## Fit (tools/measure.py, after build.py)
Card heights, before -> after (spare at the bottom is 16px unless noted):
- 360x640: minutes 240->198, pull 217->217, jump 273->273 (9px spare, as before), slowburn 198->240, cycle 260->263, awards 242->242, bagel 213->234.
- 390x844: every card has 16px spare.
- No console errors and no sideways scroll at 1440x900, 390x844 or 360x640.

Screenshots: shots-copy2/ (all cards at three sizes, plus pull and here with reduced motion).

## For the next pass
- With reduced motion at 360x640, the pull scene's "Pulls paused for reduced motion" canvas label overlaps and clips the "Her daughter" label. This is canvas layout, not wording, so it was left alone.
- The jump card still has only 9px spare at 360x640.
