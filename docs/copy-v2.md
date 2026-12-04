# Copy v2: The Coin-Flip Machine

Rewritten in Aaron's voice (see voice.md). Rules followed: "I" only to introduce, then "my team and I" / "we"; core line worked into the hero; each layer card has 1 to 2 `<mark>` accomplishment phrases; layer headlines are verb-led past tense, sentence case (his P2 heading habit); cards under ~70 words; no em dashes; exclamation marks only in the greeting and the sign-off (his habit), with no-exclamation alternates given.

Keep all existing markup hooks (`.term` buttons, `data-arm` spans, `data-variant-copy`, chips, legend, chain). Text in `[brackets]` is an instruction, not copy.

---

## HEAD

LOCATION: `<title>`
NEW TEXT: The Coin-Flip Machine

LOCATION: `<meta name="description">`
NEW TEXT: How I built, maintain, and improve ExPlat, Automattic's experimentation platform, told one dot at a time.

---

## HERO

LOCATION: `.hero h1`
NEW TEXT: The Coin‑Flip Machine   [keep the non-breaking hyphen]

LOCATION: `.hero .dek`
NEW TEXT: Hi there! I'm Aaron, and I've been a data scientist at Automattic for ten years. I built, maintain, and improve our internal experimentation platform (ExPlat) to help teams measure the impact of their work, and I'm now one of its sole maintainers. Here's what my team and I built, one dot at a time.
ALT (no exclamation): Hi, I'm Aaron. [rest identical]

LOCATION: NEW byline under `.dek` (suggest `<p class="small">`)
NEW TEXT: Aaron Yan, Data Wrangler at Automattic   [or "Inference Wrangler"; confirm which title he wants public]

LOCATION: `.hero .cue`
NEW TEXT: Scroll to find your dot

LOCATION: `.graphic .note`
NEW TEXT: 4,096 simulated people

---

## STEP 1 (data-scene="flip")

LOCATION: h2
NEW TEXT: This dot is you

LOCATION: p 1
NEW TEXT: When this page loaded, a coin flipped. Your browser drew a random ID, hashed it, and put you in group <span class="arm" data-arm>B</span>.

LOCATION: p 2
NEW TEXT: Every A/B test starts with a flip like this. At Automattic, my team and I build the machine behind those coins.

---

## STEP 2 (data-scene="field")

LOCATION: .kicker
NEW TEXT: The platform

LOCATION: h2
NEW TEXT: One platform, a lot of products

LOCATION: p 1
NEW TEXT: ExPlat is Automattic's experimentation platform. Teams across WordPress.com, WooCommerce, Pocket Casts and Day One use it to measure the impact of their work with A/B tests.

LOCATION: p 2
NEW TEXT: We built its metric side end to end, and we keep every layer running. Here's how it fits together.

LOCATION: p.sr (screen reader only)
NEW TEXT: The graphic shows 4,096 dots grouped into four clusters, one per product.

---

## STEP 3, LAYER 1 (data-scene="sdk")

LOCATION: .kicker
NEW TEXT: Layer 1: the flip

LOCATION: h2
NEW TEXT: Wrote the code that flips the coin

LOCATION: p 1
NEW TEXT: <mark>The ExPlat <button class="term" data-tip="Software development kit: a small library each app ships with. Ours asks the platform which version a person should see.">SDKs</button></mark> live inside each product: a web app, a store, a podcast player, a journal. Each one asks the platform which version a person should see, so every team gets the same fair coin.

LOCATION: p 2
NEW TEXT: Each cluster now splits in two. Discs saw A, squares saw B.

---

## STEP 4, LAYER 2 (data-scene="pipe", first half)

LOCATION: .kicker
NEW TEXT: Layer 2: the count

LOCATION: h2
NEW TEXT: Defined what counts

LOCATION: p 1
NEW TEXT: Next, something has to count it. We wrote the <mark>metric definitions</mark>, one shared meaning for things like "started a blog" or "kept a subscription", and <mark>the metric <button class="term" data-tip="Extract, transform, load: scheduled SQL jobs that turn raw events into clean daily tables.">ETL</button></mark> in SQL that computes them in the warehouse.

LOCATION: p 2
NEW TEXT: Scroll and follow your dot down the pipe.

---

## STEP 5, LAYER 3 (data-scene="pipe", second half)

LOCATION: .kicker
NEW TEXT: Layer 3: the join

LOCATION: h2
NEW TEXT: Brought everyone into one table

LOCATION: p 1
NEW TEXT: <mark>The <button class="term" data-tip="A distributed engine for processing very large tables across many machines at once.">Spark</button> metric layer</mark> joins who saw which version to what they did next, across millions of participants. This is where a coin flip becomes something you can measure.

---

## STEP 6, LAYER 4 (data-scene="replays")

LOCATION: .kicker
NEW TEXT: Layer 4: the math

LOCATION: h2
NEW TEXT: Showed a range, not one number

LOCATION: p 1
NEW TEXT: <mark>The Python analysis library</mark> turns those tables into answers a team can act on. It reports a likely range of outcomes instead of one exciting number. The dots here are simulated replays of one test.

LOCATION: p 2
NEW TEXT: If the band crosses zero, we can't tell A and B apart yet, and the results say so.

---

## STEP 7, LAYER 5 (data-scene="scorecard")

LOCATION: .kicker
NEW TEXT: Layer 5: the answer

LOCATION: h2
NEW TEXT: Made results readable at a glance

LOCATION: p 1
NEW TEXT: Most people meet ExPlat through <mark>the results UI</mark>. We designed it so business leads can digest a test without the math: what changed, by how much, and whether we can tell yet. The math stays correct underneath. The story on top stays simple.

LOCATION: p.small
NEW TEXT: Example scorecard with simulated numbers.

---

## STEP 8, LAYER 6 (data-scene="wall")

LOCATION: .kicker
NEW TEXT: Layer 6: the questions

LOCATION: h2
NEW TEXT: Helped teams bring better questions

LOCATION: p 1
NEW TEXT: A platform is only as good as the questions people bring. We wrote <mark>the ExPlat field guide</mark> and review experiment designs with teams: what's the hypothesis, what would change our minds, how long should it run. Every square is one experiment a team ran.

LOCATION: chips (unchanged)
NEW TEXT: All / WordPress.com / WooCommerce / Pocket Casts / Day One

LOCATION: legend (unchanged)
NEW TEXT: Won, [n]% / No clear change, [n]% / Lost, [n]% / This page

LOCATION: p.small
NEW TEXT: Illustrative counts and shares, not Automattic's real figures.

---

## STEP 9, LAYER 7 (data-scene="threads")

LOCATION: .kicker
NEW TEXT: Layer 7: the loop

LOCATION: h2
NEW TEXT: Turned flat results into directions

LOCATION: p 1
NEW TEXT: Most ideas don't move the numbers, and that's still learning. So we build <mark>feedback loops</mark> that help teams sharpen the next hypothesis and capture what they learned. A gray square still shapes the next decision.

LOCATION: ol.chain (unchanged)
NEW TEXT:
1. Shorter signup form: no change. Ask for the site's goal first: no change. Suggest a theme by goal: more sites launched
2. Bigger upgrade button: fewer upgrades. Plan features shown in context: no change. Offer the plan when a feature is needed: more upgrades
3. Daily reminders: fewer entries. Weekly digest: no change. A prompt after a streak: more entries written

LOCATION: p.small
NEW TEXT: Made-up examples to show the pattern, not real Automattic tests.

---

## STEP 10 (data-scene="yours")

LOCATION: h2
NEW TEXT: Remember your coin flip?

LOCATION: p 1
NEW TEXT: You're in group <span class="arm" data-arm>B</span>. <span data-variant-copy>[variant text from script.js, unchanged]</span> We'd love to know whether it helps people finish.

LOCATION: script.js variant strings (unchanged, already in voice)
NEW TEXT:
- B: Group B readers get a thin progress bar along the top of this page. Group A readers don't.
- A: Group A readers like you see this page with no progress bar. Group B readers get a thin one along the top.

LOCATION: p 2
NEW TEXT: But this page sends nothing anywhere. With no pipe, no metric and no join, this experiment can never end. A coin flip only becomes knowledge when something counts it.

LOCATION: p 3
NEW TEXT: That counting is what my team and I do.

---

## STEP 11 (data-scene="end")

LOCATION: h2
NEW TEXT: Ten years in

LOCATION: p 1
NEW TEXT: What we care about most isn't any single result. It's making an idea cheap enough to test that a team can try it, learn what works and what doesn't, and move on.

LOCATION: p 2
NEW TEXT: Good decisions don't come from being right. They come from making it cheap to be wrong.

LOCATION: p.small
NEW TEXT: Your dot is back in the deck, filed right where it started.

---

## NOTES / COLOPHON

LOCATION: `#notes-h`
NEW TEXT: What we built, in one place

LOCATION: `.lede`
NEW TEXT: The pieces of ExPlat my team and I designed, wrote and keep running, from the code in each app to the conversations with the teams who use it.

LOCATION: `.stack` dt / dd
NEW TEXT:
- **SDKs**: Assignment code inside WordPress.com, WooCommerce, Pocket Casts, Day One and more, each asking the platform which version a person sees.
- **Metric definitions**: One shared meaning for each thing a team wants to move, reused from test to test.
- **Metric ETL**: SQL pipelines in the warehouse that compute experiment metrics.
- **Spark metric layer**: The processing layer that joins exposures to outcomes across millions of participants.
- **Python analysis library**: The statistics behind the results: ranges, not single numbers.
- **Results UI**: Scorecards that help business leads digest a test and trust it.
- **The field guide**: How to run an experiment at Automattic, from hypothesis to decision.
- **Design reviews and feedback loops**: Working with teams before a test starts, and making sure what it taught gets used.

LOCATION: `.method` h3 (1)
NEW TEXT: About the numbers

LOCATION: `.method` p (1a)
NEW TEXT: The 4,096 people, the scorecard and the wall of experiments are simulated from simple rates so the story can be told in public. They are not Automattic's real figures.

LOCATION: `.method` p (1b)
NEW TEXT: Your coin flip is real. A random ID lives in your browser's local storage, and nothing is sent anywhere.

LOCATION: `.method` h3 (2)
NEW TEXT: How this page flipped your coin

LOCATION: `pre code` (unchanged)

---

## FOOTER

LOCATION: `footer`
NEW TEXT: The Coin-Flip Machine, by Aaron Yan. Thanks to every team that ever brought us a hypothesis. Happy experimenting!
ALT (no exclamation): The Coin-Flip Machine, by Aaron Yan. Thanks to every team that ever brought us a hypothesis.

---

## CANVAS LABELS (script.js, unchanged)
"Started a blog", "Published a post in 7 days", "Upgraded to a paid plan", "Saw A", "Saw B", "Gets its flip", "Waiting", "Simulated replays of one test", "Metric", "Result", "Can't tell yet", "Group A", "Group B, with a progress bar", "This page", "you, group ...". These are neutral and already fit; no change needed.

---

## OPTIONAL ADDITIONS (confirm with user)
All from his own posts; public-safe as worded here, but confirm before shipping.
1. Layer 5 extra line: "We also made launch day feel like a celebration, not a source of anxiety, by showing early assignments right after a test starts." (his own phrasing)
2. Layer 4: name the method. "It's Bayesian, so it reports credible intervals: a likely range, not one exciting number."
3. Layer 6 or colophon: "We also trained a group of experiment reviewers and ran an educational series that explains the stats in plain language."
4. Colophon entries:
   - **A/B/n tests**: Support for testing more than two versions at once.
   - **Minimum-difference calculator**: Built into test setup, so teams know how big a change they can detect.
   - **Guardrail metrics**: Added automatically for each product, so a test can't quietly break something else.
   - **Quick setup**: A new test needs just a name and a product.
   - **An MCP server for ExPlat**: Lets people and AI agents set up tests and ask follow-up questions about results.
5. Field card or colophon: "ExPlat opened in beta in 2020 and replaced the older A/B testing tools." And: "We helped bring Pocket Casts and Jetpack onto the platform." (Jetpack would add a fifth product name; the chips only show four.)
6. The results UI is open source. Saying so is a nice credibility point, but it means naming the repo/tool, which is an internal project name. Confirm.
7. Closing card alt line, one of his own aphorisms: "Ship the experience, not the feature."
8. Hero alt opener echoing his bio: "I love getting people excited about their data."

Deliberately left out: experiment counts, win rates, revenue or lift figures, team and colleague names, internal tool names, internal URLs.
