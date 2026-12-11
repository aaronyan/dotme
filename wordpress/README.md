# aaronyan.me on WordPress

aaronyan.me is a WordPress.com site: the same pages, served by a small theme, so posts can be written and edited in the WordPress editor. Every push to master deploys it (see Deploying the theme).

## How it works

The stories, the homepage and the writing page shell are still designed and built in this repo. `python3 build.py --wordpress` builds them like `site/`, with the same checks, and writes them into the theme as templates (`wordpress/aaronyan/templates/`). Anything that depends on the posts is left as a marker. The theme (`wordpress/aaronyan/`) is a small classic theme that serves those templates and fills the markers from WordPress when a page is requested:

- The latest posts in the nav, the writing list and the post count come from the published posts.
- A post page is the writing shell around the post's own content, rendered from its blocks.
- Links to posts use the site's permalinks (`/2025/01/26/<slug>/`).
- Core blocks get the classes the static post CSS already styles (`render_block` in `functions.php`), so images, tables, pull quotes and code look the same as on the static site.
- WordPress, Jetpack and plugin stylesheets are dropped on the front end. The templates carry every style they need.
- Posts end with a row of reaction buttons (`ay_boops` in `functions.php`), and the film has the same row in its last card, under the sign-off (`<!--LIKES-->` in its template, `ay_story_likes`). A story without the marker has none.
- The first button is the Like (`ay_like`): a real WordPress.com Like, so the Reader and notifications see it, drawn as a Boop button. It is not Jetpack's iframe: it casts the Like through the WordPress.com REST API with the reader's own account. The first press opens WordPress.com's sign-in in a popup, asking only for the `posts` scope, and `assets/like-callback.html` keeps the token for two weeks. It signs in with the WordPress.com app [aaronyan.me](https://developer.wordpress.com/apps/155482/) (`AY_LIKE_CLIENT`), whose settings must list `https://aaronyan.me` as a JavaScript origin and the theme's `assets/like-callback.html` as a redirect URL. Keep Jetpack Likes switched on in the site's settings: they are what lets a post be liked.
- After it come the [Boop](https://boop.space.fast) buttons: 🙌 💡 😂 on posts, 🥯 🪨 🌭 on the film. Boop counts the presses per page under the site key in `AY_BOOPS_STYLE` (public, it is in every page); see them at boop.space.fast/dashboard. The emoji sets are `AY_BOOPS_POST` and `AY_BOOPS_FILM`. The Like button borrows Boop's stylesheet, so it looks the same.
- Through the Automattic proxy (or logged in), WordPress.com adds the admin bar, a PROXIED badge and Debug Bar. Readers don't get them.

| Page | Served from |
| --- | --- |
| `/` | `templates/home.html`, with the writing list filled in |
| `/story/impact-machine/`, `/story/compounding/`, `/story/your-attention-is-everything/` | `templates/<slug>.html`, drawn in place of the story's post or page (see The stories in WordPress) |
| `/impact-machine/` and the other old story addresses | a permanent redirect to `/story/<slug>/` (`/story/` itself goes to the front page) |
| `/writing/` | the writing shell with every post listed (the site's posts page) |
| a post | the writing shell with the post |
| pages, archives, search, not found | the writing shell |
| `/writing/<slug>/` (the static site's post addresses) | a permanent redirect to the post |
| `/archive/2015/` | the 2015 site, as-is: its four pages from the theme (`archive/2015/`, copied by the build), its other files from the web root (uploaded by `tools/wp_deploy.sh`) |

## The stories in WordPress

Each story is a WordPress post or page at its address, so WordPress knows it as an item of its own: Jetpack Stats counts its visits under its title, it is in the sitemap, and it has a link preview of its own. The theme draws the story's built template in its place, so editing its content in WordPress changes nothing on the site.

- A story can be a post (the film story is): the post has the hidden field `_ay_story` set to the story's slug. Its address is `/story/<slug>/`, its dated address and `?p=` redirect there, and it stays out of the Writing list and the nav. It is in the feed and the WordPress.com Reader, which show its content: a one-line teaser with a link, since they can't play the story.
- Any other story is an empty page under the parent page "story". `ay_story_pages()` in `functions.php` creates the parent and any missing story page, titled from the story's template, the first time the site loads after `AY_STORIES` changes. A new story only needs its line in `AY_STORIES`.
- To turn a story page into a post, change its post type (the ID, likes and stats stay), set `_ay_story`, and write the teaser. Changing the type is not a new publish; set `_jetpack_dont_email_post_to_subs` and `_wpas_done_all` first anyway, so subscribers get no email and nothing is shared.

The parent page is left out of the sitemap, `/story/` itself goes to the front page, and search looks through posts only.

## Writing a post

Write it in the WordPress editor. Fill in the excerpt: it is the dek, the one line under the title and in the lists. In the Custom Fields panel, set `section` (for example Work, Data or Film). To link a post to its story, set `story` to the story's key and a short blurb (`MOVIE A few fun stats on the film...`) and `story_title` to the story's title. The card only shows while that story is live.

The repo's build checks (for example, no em or en dashes) do not run on posts written in WordPress.

## Deploying the theme

Every push to master deploys: `.github/workflows/deploy.yml` builds the site with its checks, checks the theme's PHP, then runs `tools/wp_deploy.sh` with a deploy key kept in the repo's secrets (`WPCOM_SSH_KEY`, attached to the site as `github-actions-dot-me`, and `WPCOM_KNOWN_HOSTS`, the fingerprint of `ssh.wp.com`). It can also be started by hand from the Actions tab. To cut it off, detach or delete that key in WordPress.com.

`tools/wp_deploy.sh` builds the templates, uploads the theme and the 2015 site's files over SSH, and clears the cache. The 2015 site's css, js, images and fonts live in the web root (`htdocs/archive/2015/`), because the web server answers requests for those file types itself and never passes them to WordPress. Its pages have no file extension, which the server would send as downloads, so the theme sends them as HTML. It needs your SSH key attached to the site (WordPress.com, Hosting, Settings, SFTP/SSH) and loaded in your SSH agent.

## Importing the repo's posts

`python3 tools/wp_import.py` converts `src/writing/posts/*.md` into core blocks and replaces the content of the post with the same slug (WordPress keeps the old content as a revision). It also sets the excerpt and custom fields, and uploads the images once. `--dry-run` only writes the block markup to `wordpress/import/`. This was a one-time move: once posts are edited in WordPress, running it again would overwrite those edits.

## Site settings it relies on

- Theme: Aaron Yan (`aaronyan`).
- Settings, Reading: a static homepage, page "Home", posts page "Writing".
- Permalinks: unchanged (`/%year%/%monthnum%/%day%/%postname%/`).
