# Copy pass 1: flow

Scope: flow, rhythm, transitions, clarity, consistency. No facts added, no numbers changed, no structure or class names touched. Locked lines untouched (checked by script). One film quote (14 words), two exclamation marks, no em or en dashes. build.py passes; tools/measure.py shows no console errors and no sideways scroll at 1440x900, 390x844, 360x640. Screenshots: shots-copy1/.

## Cards (src/page.html)

**A movie in three parts**
- Before: Hi there! Everything Everywhere All at Once is my favorite film, so here it is as 139 dots, one per minute.
- After: Hi there! Here's the whole film as 139 dots, one for each minute. (The hero subtitle just said it's my favorite film.)
- Before: The title only shows up on three part cards. Before Part 1 there's a 12-minute untitled opening. Then Everything runs 76 minutes, Everywhere 42, and All at Once only about 2, followed by the title card and about 7 minutes of credits.
- After: The title only shows up in pieces, on three part cards. After a 12-minute untitled opening, Everything runs 76 minutes, Everywhere runs 42, and All at Once gets only about 2. Then come the title card and about 7 minutes of credits.
- Small note: semicolon swapped for ", and".

**Pulled in six directions**
- Before: Evelyn's first ten minutes are a whirlwind: taxes, her father, a customer's laundry, a party, her daughter, her husband.
- After: The first ten of those minutes are a whirlwind for Evelyn: taxes, a customer's laundry, a party, her father, her daughter, her husband. (Picks up from the 139 minutes; list order now matches the canvas labels: things, then people.)
- sr text: the six names moved to the end of the sentence so it reads in one go.

**We all verse-jump in our own way**
- Before: Each universe got its own frame shape. Here are four, in their true shapes: memories in 4:3, everyday life in 1.85:1, the hot dog fingers universe in 2:1, and the big action moments in a wide 2.39:1.
- After: The film changes frame shape as it jumps: memories in 4:3, everyday life in 1.85:1, hot dog fingers in 2:1, and big action in a wide 2.39:1. ("Each universe" overclaimed against research.json, which only names four.)
- Before: My verse-jumps are one more reel, or just my own thoughts. Fun, and often a healthy escape.
- After: Mine are one more reel, or getting lost in thought. Fun, and often a healthy escape.
- Layout: this card overflowed the 360x640 screen by 33px before the pass. It now fits (9px to spare).

**Opened in 10 cinemas**
- Before: Connection, at scale.
- After: We all want that connection.
- Before: It passed its reported budget (up to $25 million) in week 5. Gross isn't profit.
- After: In week 5 it passed its reported budget of up to $25 million. Gross isn't profit, though.

**Laundry and taxes, and back again**
- Before: Like laundry and taxes, it kept coming back: in July, after the Oscar nominations, and the week after the Oscars.
- After: Like laundry and taxes, the film kept coming back: in July, after the Oscar nominations, and again the week after the Oscars.
- Before: Waymond would happily have done laundry and taxes with Evelyn. The mundane, shared, becomes extraordinary.
- After: Waymond would have happily done laundry and taxes with Evelyn. Shared, even the mundane becomes extraordinary.
- Before: Bars point out by weekly gross. Tap one for its week.
- After: Longer bars mean bigger weeks. Tap one to see its week.

**Won seven Oscars, one for kindness**
- Before: Eleven nominations, seven wins. Ke Huy Quan won for Waymond, my favorite character, who meets every fight with kindness and laughter.
- After: Seven wins from eleven nominations. One went to Ke Huy Quan for Waymond, my favorite character, who meets every fight with kindness and laughter. (Echoes the heading's "one for kindness".)
- Before: People mistake that for weakness.
- After: It's easy to mistake that for weakness.

**Press and hold. That's it.**
- Before: Evelyn goes from pulled by everything to here with the people she loves.
- After: Evelyn starts the film pulled six ways and ends it here, with the people she loves. (Calls back to "Pulled in six directions".)
- Before (full motion): Let go, and you drift off gently. / (reduced motion): Tap Let go to drift off again.
- After: Let go, and you drift off again. / Tap Let go, and you drift off again. (Both variants now match.)

Unchanged: hero, cut card, bagel card, end card.

## About the numbers
- "Cutting to 139 removes about 26 minutes, or 16%." -> "Getting down to 139 meant cutting about 26 minutes, or 16%."
- "...and laundry and taxes in minute 109 come from a minute-by-minute podcast, [link], whose minutes may differ by one from a disc." -> "...and the laundry and taxes scene in minute 109 come from a minute-by-minute podcast, [link]. Its minutes may differ by one from a disc."
- "Weeks 29 to 44 aren't reported and are drawn as no data, not zero." -> "...aren't reported, so they're drawn as no data, not zero."
- What's illustrative, before: The six pulls in Part 1, the hold timer in Part 3, and which minutes were cut are simulated or spread evenly to show an idea. They're labeled where they appear. The quote is from the film.
- After: A few things here show an idea, not data. The six pulls in Parts 1 and 3 are simulated. The cut minutes are spread evenly, because which ones went isn't public. The hold timer only counts your own hold. Each is labeled where it appears. The one quote is from the film.

## Canvas text (string literals only)
- scenes-a.js, pull tooltip: "Illustrative, not data. Point at it and it pulls harder." -> "Illustrative, not data. Get close and it tugs harder." (Works for touch and pointer; matches the card's "tugs".)
- scenes-b.js, yellow dot tooltip at the end of the box office chart: "Here, two years later, still thinking about it." -> "Here, years later, still thinking about it." (The chart ends in April 2023, so "two years" was no longer right.)

## For the next pass
- The jump card has 9px of bottom margin at 360x640 (others have 16), so it has no room to grow. After a jump its status line wraps to two lines on that screen, as it did before.
- A few tooltips say "Point" on touch screens (the googly eye one in scenes-b.js); left alone since fixing it needs logic, not wording.
