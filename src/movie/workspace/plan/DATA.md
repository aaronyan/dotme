# Everything on a bagel v2: data research

Collected 2026-12-03. Datasets live in `v2/data/`; each file opens with a comment naming its source and method. **Complete** means no missing periods or rows. Money, runtime minutes and cut length are left out on purpose.

## Ranked datasets (best fit for a Pudding-style ring first)

### 1. An average American day as a 24-hour ring: `atus-day-ring-2025.csv`
**Complete.** BLS American Time Use Survey, 2025 annual averages, people 15+. The major categories in Table 1 add up to 24.00 hours, so the ring closes. Laundry, household management, games, "relaxing and thinking" and computer leisure are split out from Table A-1; the "remainder" rows are derived by subtraction.
- Laundry: 0.17 h a day (about 10 minutes). Women 0.26 h, men 0.07 h. 16.3% of people do laundry on a given day.
- Household management (where paperwork and taxes fall): 0.17 h; financial management alone is 0.03 h.
- Relaxing and thinking: 0.35 h (21 minutes). Watching TV: 2.61 h. Sleep: 9.03 h. Socializing: 0.58 h.
- Sources: https://www.bls.gov/news.release/atus.t01.htm ; https://www.bls.gov/tus/tables/a1-2025.pdf
- **Use:** reuse the ring as a clock face that "goes round" like a washer drum. Spin it, then pull out the thin 10 minute laundry sliver. For "lost in thought", shade 46.9% of the waking arc (dataset 3) as an overlay.
- Caveat: the overlay mixes two studies, so label it illustrative. 46.9% of 14.97 waking hours comes to about 7 hours.

### 2. Taxes come round: 2025 filing season, week by week: `irs-filing-season-2025.csv`
**Complete for every week from opening day (Jan 27) through the Tax Day week (Apr 18), 12 weeks**, with the IRS's own matching 2024 weeks. After April the IRS posts less often, so the rest of the year is not a weekly series.
- About 9 to 10 million returns arrive per week in February and March. The Tax Day week alone brought 23.0 million (derived), against 19.5 million in the same week of 2024.
- By Apr 18, 140.6 million of the year's 165.8 million returns were in (about 85%, derived).
- Sources: weekly IRS releases, e.g. https://www.irs.gov/newsroom/filing-season-statistics-for-week-ending-april-18-2025 ; year end https://www.irs.gov/newsroom/filing-season-statistics-for-week-ending-dec-26-2025 ; season start https://www.irs.gov/newsroom/irs-announces-jan-27-start-to-2025-tax-filing-season-agency-continues-historic-improvements-to-expand-enhance-tools-and-filing-options-to-help-taxpayers
- **Use:** wrap the 12 weekly bars around the ring the way v1 wrapped box office, and overlay 2024 as a ghost ring. It shows the cycle literally repeating, with the April spike as the "IRS pulls them back in" beat.

### 3. Attention and the wandering mind: `attention.json`
- **Mind wandering (verified):** Killingsworth and Gilbert (Science, 2010) found minds wandering in 46.9% of samples. The study had 2,250 adults in 83 countries and 22 activities. Every activity hit at least 30% except making love. Wandering explained more of momentary happiness than the activity itself (10.8% vs 4.6%). Their closing line: "a wandering mind is an unhappy mind." Sources: https://news.harvard.edu/gazette/story/2010/11/wandering-mind-not-a-happy-mind/ ; paper PDF https://www.colegiomedico.cl/wp-content/uploads/2023/07/Killingsworth-and-Gilbert-2010-A-wandering-mind-is-an-unhappy-mind.pdf
- **Screen attention (Gloria Mark, UC Irvine):** average time on one screen before switching fell from about 150 seconds (2003 to 2004) to 75 (2012) to 47 (roughly the late 2010s to early 2020s). Median: 40 s. People spend about 10.5 minutes on a project before switching and about 25.5 minutes getting back to it after an interruption. Source: https://www.universityofcalifornia.edu/news/cant-pay-attention-youre-not-alone . Only three points, and the periods are approximate.
- **Online almost constantly:** 41% of US adults in 2025 (Pew, n=5,022). Smartphone ownership is 91%. https://www.pewresearch.org/short-reads/2026/01/08/internet-use-smartphone-ownership-digital-divides-in-u-s/
- **ADHD link:** researching ADHD for the script led Daniel Kwan to his own diagnosis. An early idea had Evelyn with undiagnosed ADHD. https://salon.com/2022/04/17/everything-everywhere-all-at-once-daniels-adhd
- **Use:** three concentric rings shrinking 150 to 75 to 47 (split attention); a ring 46.9% filled (lost in thought).
- Gaps: per-activity wandering rates exist only as a figure, so don't chart them. Phone pickup counts come only from marketing surveys and are not used.

### 4. Oscars, 11 nominations and 7 wins: `oscars-2023.csv`
**Complete.** It won Picture, Director, Actress (Yeoh), Supporting Actor (Quan), Supporting Actress (Curtis), Original Screenplay and Editing. Hsu (Supporting Actress), Score, Song and Costume were nominated but did not win. https://www.oscars.org/oscars/ceremonies/2023 ; https://en.wikipedia.org/wiki/List_of_accolades_received_by_Everything_Everywhere_All_at_Once
- Other wins out of nominations, from the Wikipedia tables: SAG 4 of 5, Independent Spirit 7 of 8, Critics' Choice 5 of 14, Golden Globes 2 of 6, BAFTA 1 of 10.
- **Use:** 11 segments around the ring with 7 lighting up, as a closing "kindness wins" beat.

### 5. Genres it mixes: `genres.csv`
**Complete for four sources.** Rotten Tomatoes lists Comedy, Adventure, Sci-Fi and Fantasy. AllMovie lists Action-Adventure, Comedy, Drama, Fantasy and Science Fiction. FilmAffinity lists Comedy, Action, Sci-Fi, Fantasy, Family Relationships, Martial Arts and Time Travel. Wikipedia's first line calls it an absurdist comedy-drama and names sci-fi, fantasy, martial arts and animation among its influences. Together that's **11 distinct labels**, and only Comedy, Sci-fi and Fantasy appear in all four. IMDb, TMDb and Letterboxd blocked fetching.
- **Use:** genre chips orbit the bagel for "it does it all", then snap into one ring.

### 6. Named universes: `universes.csv`
**Incomplete.** No reliable full list or count exists. The file has 15 universes drawn from Collider's ranking, colorist Alex Bickel, Wikipedia and the FYC screenplay, plus the flashbacks. A fan podcast's episode titles give a rough minute anchor for 10 of them. Aspect ratios are sourced only for 4:3 flashbacks (high), 2:1 hot dog (medium) and the 1.85 base frame (low). Everything else is marked unknown.
- **Use:** small multiples of frames, not a precise timeline.

### 7. "We put X on a bagel", minute by minute: `bagel-minutes.csv`
**Incomplete (minutes 1 to 116 of about 139).** Fan podcast, one episode per film minute, still releasing weekly. Fun texture (minute 109 is "Laundry And Taxes", 61 is "The Bagel"), but it can't close the ring. Use it only for captions. https://trustory.fm/every-minute-of-everything-everywhere-all-at-once/4

## Laundry vs taxes, per year: `chores.json`
Laundry works out to about 62 hours a year per person, derived from 0.17 h times 365. For women it's about 95 hours and for men about 26. The IRS estimates an average Form 1040 takes 12 hours: 8 for nonbusiness filers and 21 for business filers (https://www.irs.gov/instructions/i1040gi, 2025 instructions). So the average person spends roughly five times as long on laundry as on a tax return. The two bases differ (per person vs per return), so say "roughly".

## More facts for the themes
- **Connection:** the 2023 Surgeon General advisory said about half of US adults report loneliness. Time with friends in person fell from about 60 minutes a day to 20 by 2020. https://www.pbs.org/newshour/health/loneliness-poses-health-risks-as-deadly-as-smoking-u-s-surgeon-general-says
- **Compassion:** Waymond's plea to be kind, "especially when we don't know what's going on", is confirmed at https://www.moviequotesandmore.com/everything-everywhere-all-at-once-movie-quotes/
- **Ke Huy Quan's speech:** he traced his journey from a boat to a year in a refugee camp to the Oscar stage. His mother, 84, was watching at home. He credited his wife Echo with 20 years of encouragement. https://amp.cnn.com/cnn/2023/03/12/entertainment/ke-huy-quan-oscars-acceptance-speech ; https://www.rev.com/blog/transcripts/ke-huy-quan-accepts-the-oscar-for-supporting-actor-transcript . The camp was in Hong Kong, per https://www.nbcnews.com/news/asian-america/ke-huy-quan-says-oscars-speech-was-chance-publicly-thank-refugee-paren-rcna75147
- **Michelle Yeoh:** the first Asian woman to win Best Actress in the Academy's 95 years. She told women not to let anyone say they are past their prime, and dedicated the win to her mother. https://www.npr.org/2023/03/12/1158764789/michelle-yeoh-best-actress-oscar-everything-everywhere-all-at-once
- **Bagel and googly eye:** Wikipedia links the recurring bagel and googly-eye images to Daoist and Buddhist readings. In the FYC screenplay "bagel" appears about 60 times (counting speaker tags) and "googly" about 8. Those are approximate machine counts of a draft, so don't publish them as exact. Neither the script nor any source counts circles on screen.
- **Rotten Tomatoes:** 93% across 407 reviews. https://www.rottentomatoes.com/m/everything_everywhere_all_at_once

## Quote check: `quotes-check.json`
Checked against the FYC screenplay (a draft, so final dialogue may differ):
- "We're all small and stupid": exact.
- Laundry and taxes: the full line starts "In another life,".
- "Good side of things": one word differs (the script adds I've before learned).
- "Let me finish talking with my husband": split across an interruption in the script.
- Jobu's "see what I see" line: the script wording differs, but Screen Rant prints the essay's version.
- "Of all the places I could be...": appears to blend Joy's question with Evelyn's answer, so treat it as a paraphrase.
- "Just stop. Just let me go": not found anywhere. Aaron should check both of these last two against the film.

## Gaps
- No complete universe list or appearance timeline, and no aspect ratios for most universes.
- No Google Trends numbers (downloads not possible here).
- The ATUS annual laundry series 2003 to 2025 isn't pulled. BLS bulk files are blocked from this workspace, and 2020 has a data collection gap anyway.
- IMDb, TMDb and Letterboxd genre tags could not be fetched.
