# Real-world stats next to the film's themes

Collected 2026-12-03. Files are in `plan/data/`, each opening with a header that names the source, the method and any gaps. **Complete** means no missing periods. Strength ratings: **strong** (government, peer review or a large probability survey), **medium** (company data or a single study), **weak** (marketing survey or vendor estimate; keep it off the page).

## Ranked by fit and visual potential

### 1. Connection: Americans socialize less every decade (`atus-socializing-2003-2025.csv`). Strong, top pick
- BLS Table A-1 gives "Socializing and communicating" for everyone 15+ each year. In 2003 it was 0.78 h a day (about 47 min); by 2025 it was 0.58 h (about 35 min), a drop of about a quarter. The fall is steady: 0.70 in 2009, 0.64 in 2019, 0.56 to 0.59 from 2021 on.
- **Complete 2003 to 2025 except 2020.** BLS published no annual 2020 estimate because collection stopped for two months. Draw 2020 as a visible break; don't fill it in.
- Same file: TV time held at 2.6 to 2.9 h a day the whole time. That's a nice contrast: we kept the screen time and lost the friend time.
- Sources: one PDF per year, e.g. https://www.bls.gov/tus/tables/a1_2003.pdf and https://www.bls.gov/tus/tables/a1-2025.pdf ; index https://www.bls.gov/tus/tables.htm
- **Visual:** 22 rings, one per year, each sized by minutes of socializing, shrinking like a spin cycle slowing, with a gap for 2020. Or one ring that thins as you scroll through the years.

### 2. Kindness: more of the world helps a stranger than 20 years ago (`gallup-helped-stranger-2006-2024.csv`). Strong
- Gallup World Poll (the data behind CAF's World Giving Index) asks whether people helped a stranger in the past month. The global share went 41% (2006), 49% (2019), 63% (2021 peak), 56% (2024). Donating and volunteering are in the same file.
- **Complete annual 2006 to 2024.** It's global, not US. Each country has about 1,000 respondents, and 144 countries were surveyed in 2024. https://news.gallup.com/poll/657200/global-generosity-world-felt-less-charitable-2024.aspx
- **Visual:** a ring of 100 dots where the "helped" share lights up year by year. The pandemic jump is the googly-eye moment: kindness rose when things were hardest.

### 3. Mindfulness: meditation went mainstream (`meditation-nhis.csv`). Strong, but sparse
- National Health Interview Survey, US adults, use in the past 12 months.
- CDC data brief: 4.1% in 2012 to 14.2% in 2017, more than triple in five years. https://www.cdc.gov/nchs/products/databriefs/db325.htm
- NIH (Nahin et al., JAMA 2024): 7.5% in 2002 to 17.3% in 2022, when meditation was the most-used complementary approach. https://www.nih.gov/news-events/news-releases/nih-analysis-reveals-significant-rise-use-complementary-health-approaches-especially-pain-management
- **Caveat:** these are two series with different definitions, so never join them into one line. NIH also notes the question wording changed. The survey runs only every 5 years, so the series is incomplete.
- **Visual:** a 100-dot grid going from about 1 in 13 adults (2002) to about 1 in 6 (2022), or a 2012 vs 2017 pair.
- Weak contrast, for a footnote at most: vendor estimates say Calm and Headspace downloads fell 61% and 74% from 2018 to April 2024. https://appfigures.com/resources/insights/20240510?f=3

### 4. Connection: one in five feel lonely on a given day (`gallup-loneliness-us.csv`). Strong
- Share of US adults lonely "a lot of the day yesterday": 24 to 25% in spring 2020, a low of 17% in several waves, 20% in August 2024. Latest wave n=6,289. https://news.gallup.com/poll/651881/loneliness-america-rising-particularly-young-people.aspx
- **Complete for Gallup's 31 waves, but unevenly spaced** (monthly, then quarterly). Plot on a real time axis.
- Headline extras: 25% of US men aged 15 to 34 feel daily loneliness, versus an OECD median of 15% for young men (https://news.gallup.com/poll/690788/younger-men-among-loneliest-west.aspx). The 2023 Surgeon General advisory says about half of US adults report loneliness, with health risks likened to smoking up to 15 cigarettes a day (https://www.pbs.org/newshour/health/loneliness-poses-health-risks-as-deadly-as-smoking-u-s-surgeon-general-says).
- **Visual:** five dots, one of them dim (1 in 5), next to Jobu's search.

### 5. Connection and being present: who we spend time with (`social-time-2003-2020.csv`). Strong source, endpoints only
- Kannan and Veazie analyzed 219,368 ATUS diaries (this is the analysis the Surgeon General used). Time with friends fell from 60 min a day (2003) to 34 (2019) and 20 (2020). Time alone rose from 285 to 309 to 333. Time with household family went 262, 243, 252. https://pmc.ncbi.nlm.nih.gov/articles/PMC9811250 ; chart https://www.hhs.gov/sites/default/files/sg-social-connection-graphic-trends.pdf
- **Incomplete:** the yearly values are in a supplement we couldn't fetch, and 2020 is partial. Lead with 2003 vs 2019 (60 to 34) to stay pandemic-proof.
- Why it differs from #1: this counts time *with* friends during any activity, while #1 counts time spent socializing as an activity.
- **Visual:** two dots orbiting each other, the orbit time shrinking from 60 to 34 minutes.

### 6. Split attention (`real-world-facts.json`, plus `attention.json` from earlier)
- Online "almost constantly" (Pew): 21% of US adults in 2015, 31% in 2021, 41% in 2025. Three points, strong. https://www.pewresearch.org/short-reads/2021/03/26/about-three-in-ten-u-s-adults-say-they-are-almost-constantly-online/ ; https://www.pewresearch.org/short-reads/2026/01/08/internet-use-smartphone-ownership-digital-divides-in-u-s/
- 53% of US adults say they spend too much time on their phone; 70% of those aged 18 to 29 say so. Strong (Pew 2026, n=9,750). https://www.pewresearch.org/short-reads/2026/09/01/about-half-of-americans-say-they-spend-too-much-time-on-their-smartphone/
- Task switching: heavy Microsoft 365 users get about 275 pings a day, roughly one every 2 minutes of the workday. **Medium:** the methodology covers the top 20% of users by ping volume, not the average worker. https://microsoft.com/en-us/worklab/work-trend-index/breaking-down-infinite-workday
- Gloria Mark's 150 to 75 to 47 seconds per screen is still the best "switching" series.
- **Weak, skip:** phone pickups per day (e.g. 205) come from a marketing survey (Reviews.org).

### 7. Absurdism and laughter (`gallup-smiled-laughed-2006-2024.csv`). Strong
- About three in four adults worldwide smiled or laughed a lot yesterday. The share stays between 71% and 75% every year from 2006 to 2024 (complete). https://news.gallup.com/poll/695963/tracking-world-emotional-health.aspx
- Robert Provine observed several thousand laughs: people laughed about 30 times more with others than alone, and only 10 to 15% of what came right before a laugh was even mildly funny. **Medium** (observational). https://www.apa.org/monitor/jun06/laughing
- **Visual:** a flat, steady ring, the one constant. The Provine stat suits the rocks scene: alone, nobody laughs.

### 8. Being in the moment
- Minds wander in 46.9% of waking moments, and people are less happy then than when focused (already in `attention.json`). https://news.harvard.edu/gazette/story/2010/11/wandering-mind-not-a-happy-mind/
- Time with family: see #5.

### 9. Kindness at home: volunteering (`real-world-facts.json`). Strong source, messy series
- 28% of Americans 16+ formally volunteered in 2022 to 2023 (75.7 million people, about 5 billion hours). 54% informally helped neighbors. https://americorps.gov/sites/default/files/document/2025-01/CEV2023_HeadlineReport_12192024_508.pdf
- The trend isn't clean: 2017's 30% may be inflated by a question-order change, and 2021 hit a low of about 23%. Use it as a headline, not a chart.

### 10. Acceptance (context only)
- About 4 in 10 US parents (40%) are extremely or very worried their kids will struggle with anxiety or depression, their top worry. Pew, n=3,757, 2022. https://www.pewresearch.org/social-trends/2023/01/24/parenting-in-america-today/
- It measures worry, not letting go. It's honest as a mirror of Evelyn's fear for Joy; skip it if that feels stretched. I found no credible stat on "letting go" itself.

## Laundry and taxes: what "paperwork" means (`taxes-in-atus.json`)
**Plain sentence for Aaron:** in the time-use survey, doing your own taxes is logged as "financial management" (filling out tax forms sits alongside paying bills and budgeting), which is part of "household management", the slot the page calls paperwork.
- Taxes can't be split out. BLS publishes financial management as one row: 0.03 h a day, done by 3.2% of people on an average day in 2025, out of 0.17 h for all household management. Paying property tax at a government office and meeting an accountant are separate codes. Lexicon: https://www.bls.gov/tus/lexicons/lexiconwex2024.pdf ; values: https://www.bls.gov/tus/tables/a1-2025.pdf
- **IRS taxpayer burden (2025 Form 1040):** 12 hours on average, 8 for nonbusiness filers (71% of returns) and 21 for business filers. The IRS notes most people spend less than the average. https://www.irs.gov/instructions/i1040gi
- Pairing for the cycle scene: laundry is about 62 hours a year per person against about 12 hours per tax return (derived, in `chores.json`).

## Weak or skipped
- Phone pickup counts, app download estimates and Cigna's generational loneliness shares (medium; the scoring threshold wasn't in the fetched report).
- Google Trends: no actual numbers can be downloaded here.
- Pew's "almost constantly" trend has no 2018 or 2019 values in the fetched pages.
