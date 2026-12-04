# Humanizer pass: every change

## Homepage, menus and The Impact Measurement Machine


Originals are saved in /home/claude/humanize-a-before/. Screenshots and the overflow check are in /home/claude/humanize-a-shots/.

## site/index.tpl.html (1 edit)

1. Impact card dek (§2 dramatic fragment "Yours.")
   - Before: 10+ years building Automattic's experimentation platform, told with 4,096 readers and one coin flip. Yours.
   - After: 10+ years building Automattic's experimentation platform, told with 4,096 readers and a coin flip of your own.

## site/more.tpl.html (1 edit)

2. Movie card dek (vague, staged phrasing)
   - Before: My favorite film, counted in dots, and one place to put your attention.
   - After: A few fun stats on my favorite film, with flavors of its themes sprinkled throughout. (Aaron's own wording, same as the homepage card)

## scrolly/index.src.html (10 edits)

3. Layer 3 card (§2 closer that names what the paragraph showed)
   - Before: ...across millions of participants. This is where a coin flip becomes something you can measure.
   - After: ...across millions of participants. After the join, we can compare what group A did with what group B did.

4. Layer 4 heading (§1 not X but Y)
   - Before: Showed a range, not one number
   - After: Showed the range of likely outcomes

5. Layer 4 body (§1 X instead of Y)
   - Before: It reports a likely range of outcomes instead of one exciting number.
   - After: It reports a likely range of outcomes, so a team can see how big or small the effect might be.

6. Layer 5 body (§2 pair of closing fragments)
   - Before: The math stays correct underneath. The story on top stays simple.
   - After: Keeping it simple on top doesn't change the math underneath.

7. Layer 6 body (saying that sounds deep)
   - Before: A platform is only as good as the questions people bring. We wrote the ExPlat field guide...
   - After: We also help teams ask better questions. We wrote the ExPlat field guide...

8. Layer 7 body (§2 one-line closer restating the paragraph)
   - Before: Most ideas don't move the numbers, and that's still learning. So we build feedback loops that help teams sharpen the next hypothesis and capture what they learned. A gray square still shapes the next decision.
   - After: Most ideas don't move the numbers, and a flat result still teaches something. We build feedback loops that help teams write down what they learned and sharpen the next hypothesis, so a gray square still shapes the next decision.

9. "Remember your coin flip?" card (§3 saying plus §2 one-line closing paragraph)
   - Before: But this page sends nothing anywhere. With no pipe, no metric and no join, this experiment can never end. A coin flip only becomes knowledge when something counts it. / That counting is what my team and I do.
   - After: But this page sends nothing anywhere. With no pipe, no metric and no join, nothing ever counts the results, so this experiment can never end. That counting is what my team and I do.

10. "10+ years in" card (§1 twice, one split across sentences)
    - Before: What we care about most isn't any single result. It's making an idea cheap enough to test that a team can try it, learn what works and what doesn't, and move on. / Good decisions don't come from being right. They come from making it cheap to be wrong.
    - After: What we care about most is making an idea cheap enough to test that a team can try it, learn whether it works, and move on. When being wrong is cheap, teams make better decisions.

11. Colophon lede (forced triad)
    - Before: The pieces of ExPlat my team and I designed, wrote and keep running, from the code in each app to the conversations with the teams who use it.
    - After: The pieces of ExPlat my team and I built and still run, from the code in each app to our conversations with the teams who use it.

12. Colophon, Python analysis library (§1 clipped tail)
    - Before: The statistics behind the results: ranges, not single numbers.
    - After: The statistics behind the results, which report each effect as a likely range.

## Reviewed, no change

- site/story-nav.tpl.html, site/article.tpl.html, site/writing-list.tpl.html: labels and aria text are already plain.
- Homepage section labels, Elsewhere band and the four [data-verse] lines: the "in this universe" contrasts are the film's conceit and both halves carry the joke, so they stay.
- writing/posts front matter deks (4): specific and accurate to each post; no change.
- scrolly/script.js: canvas labels and tooltips are plain and short; no change, so canvas label lengths are unchanged.
- Aaron's own lines (h1, .dek, both .bio paragraphs, both footers): no strong §1 or §2 tell, left verbatim, no suggestions.

## Checks

- python3 /home/claude/assemble.py: assembled, dash check passed.
- Playwright at 1440x900 and 390x844, homepage and the Impact story scrolled top to bottom: no horizontal overflow, scrollWidth equals viewport width.

## The Power of Compounding and Everything on a bagel


Embedded mode. Every fact, number, name and link kept. Aaron's own lines were left verbatim; suggestions for them are at the end.

## The Power of Compounding (money/index.tpl.html): 4 edits

1. Hero dek (§2 dramatic fragment)
   - Before: Why the dullest chart in personal finance is my favorite one. Ninety-eight years of market data, and one dollar.
   - After: Why the dullest chart in personal finance is my favorite one, told with ninety-eight years of market data and one dollar.

2. "Interest on the interest" card (§2 one-line closer)
   - Before: For the first decade they look almost the same. Then they don't.
   - After: For the first decade they look almost the same, and then compound pulls away.

3. Buffett card, second paragraph (inflated claim, stock phrasing)
   - Before: He also started investing seriously at 10 and kept at it for the rest of his life, and that much time is one of compounding's most important ingredients.
   - After: He also started investing seriously at 10 and kept at it for the rest of his life, so his money had far more time to compound than most people's ever gets.

4. "Boring, on purpose" card (§2 closer split off as its own sentence)
   - Before: That last part is the hard one, and it's why this is my favorite chart. It rewards the thing that feels like doing nothing.
   - After: That last part is the hard one, and it's why this is my favorite chart: it rewards the thing that feels like doing nothing.

Reviewed and left alone: all other card copy, calculator text, notes, footer and canvas or tooltip strings. Canvas labels are unchanged, so phone fit is unchanged.

## Everything on a bagel: 6 edits (src/page.html 5, src/scenes-b.js 1)

1. Jump card (§2 dramatic fragment)
   - Before: Mine is one more reel, or a daydream. Fun, and often a healthy escape.
   - After: Mine is one more reel or a daydream. It's fun, and often a healthy escape.

2. Slow-burn card (§2 fragment closer)
   - Before: Three weeks later it was in 2,220, and that was its biggest weekend. People told people.
   - After: People told people, and three weeks later it was in 2,220 for its biggest weekend.

3. Slow-burn card (§2 one-line closer that restates)
   - Before: Even Jobu Tupaki, with every universe at hand, just wants someone who sees what she sees. We all want that connection.
   - After: Even Jobu Tupaki, with every universe at hand, just wants what we all want: someone who sees what she sees.

4. Cycle card (§2 row of fragments)
   - Before: Back in July. Back after the Oscar nominations. And after the Oscars, almost a year in, it was in 1,633 cinemas, more than when it first went wide.
   - After: It came back in July and again after the Oscar nominations. After the Oscars, almost a year in, it was in 1,633 cinemas, more than when it first went wide.

5. Awards card (§1 split contrast with a staged "real")
   - Before: It's easy to mistake kindness for weakness. I think it's the film's real strength.
   - After: It's easy to mistake kindness for weakness, but in this film it's what wins the final fight.

6. scenes-b.js, yellow-dot tooltip in the cycle scene (forced triad of fragments)
   - Before: Going round again. Laundry, taxes, a favorite film.
   - After: Going round again, like laundry and taxes.

Card heights after the edits are the same as or smaller than before at all three sizes. The jump card at 360x640 is still 273px tall with 9px to spare.

## Suggestions for Aaron's own lines (not applied)

- Bagel card body, last sentence (strong §1 "isn't X; it's Y"):
  - Now: These contrasting symbols remind us that life's meaning isn't fixed; it's shaped by our perspective and the choices we make.
  - Suggest: These opposite symbols are a reminder that what life means depends on our perspective and the choices we make.
- Cut card closer (§2: a one-line paragraph that names what the example just showed):
  - Now: Editing is choosing where attention goes.
  - Suggest merging it into the paragraph before: "The final film shaved off 16% and kept 139, which is the film's own lesson: editing is choosing where attention goes."

## Checks

- `python3 eeaao/build.py`: passes (no dashes).
- `python3 assemble.py`: passes.
- Playwright, both stories at 1440x900, 390x844 and 360x640: no horizontal overflow, no page errors. Screenshots are in /home/claude/humanize-b-shots/. Compounding cards that run below the fold on phones are the same height as before, so that is the existing scroll-through layout.

## Blog posts


Skill: /home/claude/humanizer-SKILL.md. I used §1, §2, "How to work", "Voice" and "File mode" in full. For the patterns cut off after §2, I went by the description's list. Each post was treated as its own voice sample. I changed only post bodies. Front matter, code, inline code, tables, link targets, image and caption lines, film blockquotes and the quoted interview questions are unchanged.

Originals: /home/claude/writing/posts-original/
Edited files: /home/claude/writing/posts/, mirrored to /home/claude/pkg/aaron-site/src/writing/posts/
`python3 /home/claude/assemble.py` passes, including the dash check. Only the laundry post changed, and it had no dashes before or after.

Sections reviewed: all sections of all four posts. I skipped none.

---

## aarontheintern (2015): no changes

The post sounds personal and specific (the gamer-tag origin story, the team names), with no staging, closers or inflation. The philosophy lines are a blockquote, so they are out of scope.

## winning-the-reddit-lottery (2015): no changes

It's informal 2015 writing ("420 = dank goodness", "They're tough, they're ugly; but..."), and that register stays. The only near-tell is "This example shows how important it is to calculate the chances to win for every number." That's a lone weak §2 instance in informal text, and it sets up the next line ("And that's what we're going to do!"), so I kept it.

## working-remotely-qa (2020): no changes

This is a 2020 Q&A with emoji and en dashes (12, all kept), and its bold lead-ins answer each question in the post's own format. I considered and kept "Remote work is a different way of working – it's not just working at an office that's located in the home." It's a §1 form, but the negative half corrects a belief a newly remote team actually holds, which the skill allows. Other contrasts ("and not just feeling busy", "rather, that information exists") carry information.

## lessons-from-laundry-taxes-and-bagels (2025): 8 edits

Tells found: two "It's a reminder that..." closers (§2), several sentences that only name what the example just showed (§2), a §1 "isn't X; it's Y" contrast, a staged opener ("This speaks to something deeply human:"), a vague "From X to Y" range, a saying that sounds deep, and inflated or stock words ("powerfully", "profoundly", "highlights", "woven throughout", "echo this truth").

I kept the voice: the puns ("literally verse-jumps"), the absurdism jokes, the direct-address lines ("I don't need anything else; you are enough." / "I love you, and I'm here for you."), "Insignificance is a gift", and the closing list of imperatives. These are deliberate and match the post's personal register. I also kept "not to fight her, but to find someone who can truly understand her", because it corrects what the viewer believes and the film quote below it confirms that.

1. Intro (inflation, stock words)
   - Before: "...choreographs comedic action, and powerfully suggests that compassion is a form of strength. This film has quickly become one of my all-time favorites for its innovative storytelling and for how profoundly its themes resonate with me. In this post, I'll share how the film highlights the power to choose where we focus our attention (mindfulness) and its connection to the many life lessons woven throughout the story."
   - After: "...choreographs comedic action, and suggests that compassion is a form of strength. This film has quickly become one of my all-time favorites for its innovative storytelling and for how much its themes resonate with me. In this post, I'll share how the film shows our power to choose where we focus our attention (mindfulness) and how that connects to the other life lessons in the story."

2. Our Fragmented Attention (§2 "It's a reminder" closer restating the line before)
   - Before: "The film subtly critiques this fragmented attention, showing how it erodes our ability to focus and fully engage in any one thing. It's a reminder that when we divide our attention too thinly, we rob ourselves of the chance to engage with what matters most."
   - After: "The film subtly critiques this fragmented attention. When we divide our attention too thinly, we can't fully engage with any one thing, including what matters most."

3. Lost in Thought (§2 closer naming what the paragraph showed)
   - Before: "...by the temptation of our own mental wanderings. The film captures the experience of getting lost in thought in a way that's both creative and relatable."
   - After: "...by the temptation of our own mental wanderings."

4. Connection (staged opener)
   - Before: "This speaks to something deeply human: we can have everything, but it's meaningless without..."
   - After: "We can have everything, but it's meaningless without..."

5. Laundry and Taxes, para 1 (vague "From X to Y" range)
   - Before: "From the opening scene's round mirror, capturing a fleeting moment of family joy before pulling us into the harsh reality of responsibilities, to the way objects symbolize deeper truths, many details reinforce this theme."
   - After: "The opening scene's round mirror captures a fleeting moment of family joy before pulling us into the harsh reality of responsibilities, and circles keep showing up after that."

6. Laundry and Taxes, para 2 (§2 "remind us" closer plus §1 "isn't fixed; it's shaped")
   - Before: "These contrasting symbols remind us that life's meaning isn't fixed; it's shaped by our perspective and the choices we make."
   - After: "Which one you see depends on your perspective and the choices you make."

7. Laundry and Taxes, para 3 (stock "echo this truth", §2 "It's a reminder" closer, deep-sounding saying)
   - Before: "In the Crazy Rich Asian universe, Waymond's words echo this truth: even in a world of wealth and fame, he would have cherished "just doing taxes and laundry" with Evelyn. It's a reminder that the glamour of other realities pales in comparison to the beauty of being present with those we love. The mundane, when shared meaningfully, becomes extraordinary. I don't need anything else; you are enough."
   - After: "In the Crazy Rich Asian universe, Waymond says it himself: even in a world of wealth and fame, he would have cherished "just doing taxes and laundry" with Evelyn. The glamour of other realities pales next to being present with those we love. I don't need anything else; you are enough."

8. Choosing Compassion (§2 line naming what the contrast just showed)
   - Before: "This contrast highlights the strength of compassion. By opening ourselves to multiple perspectives..."
   - After: "By opening ourselves to multiple perspectives..."
