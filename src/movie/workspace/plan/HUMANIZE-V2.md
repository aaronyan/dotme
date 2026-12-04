# Humanizer pass, v2 (round 4)

Builder C ran `/home/claude/humanizer-SKILL.md` over every word a reader or screen reader can meet, after A and B finished round 4. That covers:

- the hero, cards, buttons, live messages, quote credits and `.sr` twins
- the day table caption and the Oscars list
- About the numbers, the footer, `<title>` and the meta description
- every canvas label and tooltip in scenes-a.js and scenes-b.js

**Left alone on purpose:**
- The seven quotes, word for word.
- Every number and source.
- "Hi there!", "Thanks for reading!" and "Happy laundry and taxes!"
- Lines that are already Aaron's: the four closing lines, the essay dek and the butt plug joke.

Most of the page passed as is. Two things kept the edits small: the copy was trimmed to word budgets for four rounds, and it was written from the essay.

## 1. Story copy rewritten this round (Aaron's notes, before the humanizer pass)

These are content changes from REVIEW-3, listed so you can see what moved.

| Where | Before | After |
|---|---|---|
| Hero dek | Why my favorite movie is really about attention. | What *Everything Everywhere All at Once* taught me about attention, absurdity and choosing kindness. (your essay's own dek) |
| Card 1 | ...sometimes in one scene. Four sites I checked give it eleven genres between them. | ...sometimes in one scene. It's my favorite movie, so let's walk through a few of my favorite themes. |
| Card 2 | My favorite way to read it: It's about where our attention goes. I've practiced Vipassana meditation... About 1 in 6 US adults meditated in 2022... That yellow dot is yours. | Removed, with the meditation stat, its twin and its About the numbers paragraph. The yellow dot is now introduced in the tabs card ("The yellow dot is you.") and in card 1's twin. |
| Tabs card | In the opening scene, all six of these want Evelyn at once. On a computer, we now switch screens about every 47 seconds. | All six pull at Evelyn at once. The yellow dot is you. On a computer, we now switch screens about every 47 seconds. (Reduced motion adds ", though here they hold still".) |
| Rocks button | Add googly eyes | Make a rock hop (the rocks have eyes from the start now) |
| Bagel heading | Flip the colors, flip the meaning | It's all about perspective |
| Kindness card | He fights with kindness and a fanny pack, and people mistake that for weakness. | He fights with kindness, and people mistake that for weakness. |
| Twins | tabs (shrinking rings, slivers), jump (page re-crop, dimming card), rocks (eyes added on tap), bagel (no slider) | Rewritten to match the scenes as built: v1's pull, static frames with a hopping dot, rocks with eyes and a "hahaha" bubble, and the bagel slider with its help text |

## 2. Humanizer edits (applied)

| Where | Before | After | Tell |
|---|---|---|---|
| Kindness card | It's catching on: in 2024, 56% of adults worldwide had helped a stranger in the past month, up from 41% in 2006. | In 2024, 56% of adults worldwide had helped a stranger in the past month, up from 41% in 2006. | Colon before a reveal. "Catching on" also claimed a cause the poll doesn't show. |
| About, the day ring | ...so the slots are grouped by activity, starting with sleep. They aren't a clock. | ...so the slots are grouped by activity, starting with sleep, instead of laid out like a clock. | One-line closer, merged into the sentence it explains |
| Tabs twin | six labelled dots | six labeled dots | American spelling |
| Meta description | Why my favorite movie, Everything Everywhere All at Once, is really about attention. A scrolling story told in dots, by Aaron Yan. | What Everything Everywhere All at Once taught me about attention, absurdity and choosing kindness. A scrolling story told in dots, by Aaron Yan. | Matches the new dek |

## 3. Humanizer edits requested in B's file (scenes-b.js), not yet pasted

B owns these strings, so I posted exact replacements in NOTES-C (00:58). B finished round 4 without pasting them, so they are still open.

| Where | Before | After | Tell |
|---|---|---|---|
| `kind` tooltip | Softened. It came in swinging. Kindness got there first. | Softened. It came in swinging, got a googly eye and calmed down. | A saying that sounds deep, used as a closer |
| `bagel` tooltip (eye) | A googly eye. Waymond sticks these on things. Same shape, flipped: a choice to see the good. Tap to flip it. | A googly eye. Waymond sticks these on things. It's the bagel with its colors flipped, and it stands for seeing the good. Tap to flip it. | Colon before a reveal; stacked abstraction |
| `cycle` live label | Your day, going round like a wash. | Your day, going around like a load of laundry. | British "round"; plainer |

## 4. Read and kept (no tell, or the tell is the joke)

- **Cards:** "Verse-jumping is daydreaming with a budget"; "Nothing matters, and that's kind of funny"; "I think we all do."; "Most of life is this ordinary stuff." (from the essay); "Same shape, colors flipped, so which one you see is up to you."; "That has to come from Joy."
- **Tooltips:**
  - A's: "That's you. More exactly, your attention."; "144 dots. What they count comes later."; "Two of them were rocks a moment ago."; "The small rock finds all of this very funny."; "Small, like the rest of us."
  - B's: "Someone who sees what you see. She stays from here on."; "She strains, and goes nowhere. Let go."; "It looks wherever your attention goes."; "Your timer is yours, not data."
- **About the numbers:** "The two 47s are a coincidence." stays, because it adds a fact. So does "Some things here are play, not data:", because the contrast corrects a likely belief.

## Checks

- No em or en dashes (build check).
- Three exclamation marks in the story.
- Body word budgets hold: 40 or fewer on phones, 55 on desktop (`tools/measure.py`).
- The quotes are unchanged (build check: seven, each 14 words or fewer).

## Round 5: Aaron's new headlines and copy (his words, with a light polish and phone fit)

| Card | Aaron's text | On the page |
|---|---|---|
| 1 | (drop "Hi there!") | *Everything Everywhere All at Once* is a kung fu comedy... so let's walk through a few of my favorite themes. |
| Tabs | Our attention is a resource / The movie opens with Evelyn's attention being pulled in six directions at once. This models real life! Research shows that when we are on a computer, we switch screens about every 47 seconds. | Same headline. "The movie opens with Evelyn's attention pulled in six directions at once. That's a lot like real life! Research shows that on a computer, we switch screens about every 47 seconds." On phones, "Research shows that" drops. 360x640 reads "Evelyn gets pulled six ways. On a computer, we switch screens about every 47 seconds." |
| Jump | Our attention can drift sometimes too / Later on, Evelyn learns... by "verse jumping". I think this is a metaphor for our attention trailing off into "different universes"... | "Our attention can drift sometimes, too" / "Evelyn learns she can hop into other lives by "verse-jumping." I think it's a metaphor for our attention trailing off into different universes. Our minds are somewhere else about 47% of the time we're awake." "Later on" was cut to fit desktop. 360 has a shorter version. |
| Rocks | Life is absurd / The movie embraces absurdism by leaning into bizarre worlds like hot dogs for fingers, a raccoon controlling a chef Ratatouille-style, and Evelyn and Joy as two silent rocks. Look closely at life, and you'll find that life is just weird. Nothing really matters, and that can be freeing. | "The movie embraces absurdism: hot dogs for fingers, a raccoon steering a chef Ratatouille-style, and Evelyn and Joy as two silent rocks. Look closely, and life is just weird. Nothing really matters, and that can be freeing." (37 words, inside the 40 budget.) 360 drops "Look closely...". |
| Connection | Connection is the meaning / (body) | Verbatim. |
| Laundry ring | Most of life is full of the ordinary / Life is filled with repeating ordinary tasks like laundry and taxes... circular imagery throughout... | "Life is filled with ordinary tasks that keep coming back, like laundry and taxes. Finding connection and meaning in the mundane makes life more beautiful. The movie uses circles throughout to remind us of life's cycles." |
| Perspective | Perspective is a choice / The everything bagel black hole represents nihilism and says "nothing matters, so why care!". The googly eye ... says "nothing matters, so why care?" | "The everything bagel is a black hole. It represents nihilism and says, "nothing matters, so why care!" The googly eye represents hope and kindness and says, "nothing matters, so why care?"" The ! and ? are kept exactly. 360 drops "is a black hole. It". |
| Kindness | Fight with kindness | Headline only. |
| Oscars | Kindness wins, metaphorically / (humanize) | "The movie was nominated for eleven Oscars and won seven, including Best Picture. Ke Huy Quan had been away from acting for about twenty years. He came back to play Waymond and won Best Supporting Actor." |
| Letting go | (body) | "Evelyn fights to save Joy, then learns she can't fight someone else's battle. Change has to come from Joy. When someone I love is struggling, I want to fix everything, but sometimes the best thing I can do is be there, support them and trust that they'll find their own path." Phones drop the "When someone I love..." clause; 360 also drops "Change has to come from Joy." and "support them". The button is now "Let go". |
| Hold | Be in the moment / (body) | Verbatim. 360 drops "The world still demands her attention, but". |

Humanizer notes:
- Aaron's sentences are kept, including his two exclamation marks ("That's a lot like real life!" and "so why care!").
- His "This models real life!" became "That's a lot like real life!", because "models" read stiff.
- His "being pulled" became "pulled", and "circular imagery" became "circles".
- No other tells were found in his text.
