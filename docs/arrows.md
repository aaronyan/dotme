# The story arrow: middle or side?

**Update: the arrow now sits at the bottom centre.** Aaron preferred a button-like arrow at the bottom, so it moved there, with a progress rail of squares down the right edge. The problem below (it would cover card text) is solved by pulling a resting card's bottom above the arrow, lifting the arrow over a card that reaches it, and hiding it at the end. Every story keeps the bottom 86px and the right 50px clear for them. The rest of this note is the original reasoning, kept for history.

**Where a press lands.** A press scrolls until the next card's top sits just past its scene line, pulled up further if its bottom would reach the arrow, never so far its top goes under the nav. A sticky card that rests below the line (the film's short quotes, which are `[data-card]` blockquotes, on a tall screen) can never reach the line while it rests, so it counts as arrived once it reaches its resting place, and the press lands just after it comes to rest there, never past the point where the end of its step starts pushing it up. Before this, such a quote was scrolled on until its step's end pushed it up to the line, and by then the film had faded it out (the film fades a card that has come unstuck). The rule for the active step (`active()`) matches the film's engine: a card is on once its top crosses the line, or once it comes to rest, whichever is lower.

**Center-bottom arrow.** This is The Pudding's convention: a "Scroll" cue centred under the title. On phones every card sits centre-bottom at full width, and so do the bagel's cards on desktop. It would cover card text in nearly every step, so it can only be a hero cue, not a system.

**Side control.** Desktop cards sit left (impact), right (money) or centre (bagel); phone cards fill the bottom band. The bottom-right corner looks free at 1440px, but below about 1200px money's slips and impact's "4,096 simulated people" caption reach it. On phones it would sit on card text, right where the thumb swipes, inviting accidental jumps.

**Pick: a side control at the right end of the nav row.** Every story already keeps that 64px band clear; no resting card enters it. It mirrors the nav: home and menu top-left, "next" top-right. It reuses the nav's switch between field and paper colours and stays out of the thumb's path. On phones, swiping is still the main way down; the arrow is the cue and the keyboard route.

No "previous" button: readers rarely go back, a swipe or Page Up does it, and a second button is clutter.

Discoverability: the card peek, a one-time nudge (the yellow "you" square drops into the chevron) and the arrow staying visible in the hero. It steps aside while a departing card passes under it and leaves at More stories.
