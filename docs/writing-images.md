# Writing images (still remote)

The 10 images in the posts (9 files; the histogram is used twice) are still served from the WordPress CDN. The build cannot download them, so for now each post's Markdown points at the CDN URL. Each one renders with `loading="lazy"`, `decoding="async"`, alt text and a fixed aspect box (`aspect-ratio` from its width and height), so nothing jumps while it loads.

The original posts had no alt text (one had the file name `number_count_labels`), so the alt text below is new, written from looking at each image.

| # | Post | CDN URL | Size in post (natural size) | Alt text | Caption (Aaron's) |
|---|---|---|---|---|---|
| 1 | aarontheintern | https://i0.wp.com/aarontheintern.wpcomstaging.com/wp-content/uploads/2015/05/2013-03-30-11-02-53.jpg | 462x346 (462x346) | A computer lab full of players gaming on laptops at a Dota 2 tournament | A Dota 2 Tournament @ The University of Texas at Austin (2013) |
| 2 | winning-the-reddit-lottery | https://i0.wp.com/aarontheintern.wpcomstaging.com/wp-content/uploads/2015/07/the-steam-summer-sale1.jpg | 854x480 (854x480) | A grid of discounted Steam games, including Skyrim, Far Cry 3 and XCOM, each tagged with its sale percentage | The 2015 Steam Summer Sale <sup>1</sup> |
| 3 | winning-the-reddit-lottery | https://i0.wp.com/aarontheintern.wpcomstaging.com/wp-content/uploads/2015/07/number_count_labels1.png | 1035x540 (1035x540) | Histogram of submitted numbers from 0 to 50,000, with tall labelled spikes at 1,337, 12,345, 33,333 and 42,069 | Frequency of submitted numbers (bin size = 100) |
| 4 | winning-the-reddit-lottery | same file as 3 (used again in "5. Visualize results with R") | 1035x540 | same as 3 | same as 3 |
| 5 | working-remotely-qa | https://i0.wp.com/aarontheintern.wpcomstaging.com/wp-content/uploads/2020/05/distrubuted2.png | 1100x606 (1397x769) | A world map dotted with photos of Automatticians, clustered by where they live | We're a distributed company with 1,191 Automatticians in 75 countries. |
| 6 | working-remotely-qa | https://i0.wp.com/aarontheintern.wpcomstaging.com/wp-content/uploads/2020/05/distributedcompany_v1.jpg | 1100x642 (1568x915) | Illustration of a blue ring surrounded by map pins, people and devices joined by lines | Matt Mullenweg reflects on the power of async communication in On Building Automattic. |
| 7 | working-remotely-qa | https://i0.wp.com/aarontheintern.wpcomstaging.com/wp-content/uploads/2020/05/img_20170208_181620.jpg | 1100x825 (4048x3036) | A resort pool lined with palm trees in Kauai, with a teammate in the water | We had a team meetup in Kauai! |
| 8 | working-remotely-qa | https://i0.wp.com/aarontheintern.wpcomstaging.com/wp-content/uploads/2020/05/img_20190515_121804_1.jpg | 1100x825 (2975x2231) | Four teammates smiling for a selfie above the gardens of Schönbrunn Palace | Meeting new teammates in Schönbrunn Palace, Austria. |
| 9 | working-remotely-qa | https://i0.wp.com/aarontheintern.wpcomstaging.com/wp-content/uploads/2020/05/img_20200520_100740.jpg | 1100x825 (4032x3024) | A laptop with a glowing WordPress logo on a wooden desk | A gift from Automattic celebrating four years of work! |
| 10 | lessons-from-laundry-taxes-and-bagels | https://i0.wp.com/aarontheintern.wpcomstaging.com/wp-content/uploads/2025/01/cad4bf1f-3582-478d-8f4c-36b2ed9532d6_1713x1031.jpg | 1100x662 (1713x1031) | Waymond, played by Ke Huy Quan, holding a red paper lantern with googly eyes | (none) |

All 9 files were checked to load from the CDN in Aaron's browser on 2026-12-03.

## Moving them local later

1. Download each file (resize the three phone photos to about 1600px wide; they are 3000 to 4000px).
2. Put them next to the post, for example `src/writing/posts/img/<slug>/<file>`, and have `build.py` copy that folder to `site/writing/<slug>/` (like it copies `src/home/*.jpg`).
3. In the post's Markdown, replace the CDN URL with the file name (the page lives in `writing/<slug>/`, so a bare file name works). Keep the `{width=.. height=..}` part so the aspect box stays.
4. For the claude.ai artifact build, relative image paths do not resolve: keep the CDN URL there or inline a `data:` URI.
5. When the staging site goes away, the CDN URLs stop working, so do this before then.
