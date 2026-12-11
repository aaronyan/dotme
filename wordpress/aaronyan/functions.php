<?php
/**
 * Aaron Yan: aaronyan.me on WordPress.
 *
 * Every page is built by `python3 build.py --wordpress` into templates/, checked the same way as site/.
 * This file only fills in what depends on the posts, which live in WordPress:
 *
 *   <!--WRITING-MENU-->    the latest posts in a nav (homepage header: hn-, story and writing nav: sn-)
 *   <!--WRITING-LIST-->    every post as the typographic list (homepage)
 *   <!--WRITING-COUNT-->   how many posts there are (homepage)
 *   {W_<slug>}             a post's permalink (a story that links to a post)
 *   [[TITLE]] [[DESC]] [[BODY]] <!--MAIN-->   the writing shell (templates/writing.html): one post,
 *                          the writing list, a page, an archive or "not found"
 *
 * The markup mirrors tools/writing.py, so a post looks the same as it does on the static site.
 * index.php picks the page; this file has the pieces.
 */

const AY_MENU_LIMIT = 3;
const AY_WORDS_PER_MINUTE = 230;
const AY_REWRITE_VERSION = '5';

/**
 * The stories: built templates (templates/<slug>.html), each drawn at /story/<slug>/ in place of a WordPress
 * post or page, so WordPress knows each story as an item of its own: Jetpack Stats counts it under its title,
 * and it is in the sitemap and the editor. A story is either
 * - a post with the hidden field _ay_story set to its slug: it is in the WordPress.com Reader and the feed, its
 *   content is what they show (a short teaser with a link), and it stays out of the Writing list; or
 * - a page under the "story" page, which only WordPress itself sees. ay_story_pages() creates one for any
 *   story that has neither.
 * Slug => the key in data/stories.json.
 */
const AY_STORIES = array(
	'impact-machine'                => 'impact',
	'compounding'                   => 'money',
	'your-attention-is-everything'  => 'movie',
);
/** A post's companion story ("story: MOVIE ..." in the old front matter): link and colour key. */
const AY_STORY_LINKS = array(
	'IMPACT' => array( '/story/impact-machine/', 'impact' ),
	'MONEY'  => array( '/story/compounding/', 'money' ),
	'MOVIE'  => array( '/story/your-attention-is-everything/', 'movie' ),
);

/* ---------------------------------------------------------------- setup */

add_action(
	'init',
	function () {
		ay_story_pages();
		// a story's address: ay_story_request() turns it into its post or page
		foreach ( array_keys( AY_STORIES ) as $slug ) {
			add_rewrite_rule( '^story/' . $slug . '/?$', 'index.php?ay_story=' . $slug, 'top' );
		}
		// the 2015 site, served as-is from the theme (ay_old_addresses)
		add_rewrite_rule( '^archive/2015(/.*)?$', 'index.php?ay_archive=$matches[1]', 'top' );
		// The post fields the old front matter had: editable in the editor's Custom Fields panel.
		foreach ( array( 'section', 'story', 'story_title' ) as $key ) {
			register_post_meta(
				'post',
				$key,
				array(
					'type'         => 'string',
					'single'       => true,
					'show_in_rest' => true,
				)
			);
		}
		add_post_type_support( 'post', 'custom-fields' );
		// New rewrite rules take effect once, without a manual Permalinks save.
		if ( get_option( 'ay_rewrite_version' ) !== AY_REWRITE_VERSION ) {
			flush_rewrite_rules( false );
			update_option( 'ay_rewrite_version', AY_REWRITE_VERSION );
		}
	}
);

add_filter(
	'query_vars',
	function ( $vars ) {
		$vars[] = 'ay_story';
		$vars[] = 'ay_archive';
		return $vars;
	}
);

/** /story/<slug>/ asks for the story's post, or its page, or is not found. */
add_filter(
	'request',
	function ( $vars ) {
		if ( empty( $vars['ay_story'] ) ) {
			return $vars;
		}
		$story = ay_story_object( $vars['ay_story'] );
		if ( ! $story ) {
			return array( 'error' => '404' );
		}
		return 'post' === $story->post_type ? array( 'p' => $story->ID ) : array( 'page_id' => $story->ID );
	}
);

/** A story post's address is its story's, /story/<slug>/, not the dated one (which WordPress then redirects). */
add_filter(
	'post_link',
	function ( $url, $post ) {
		$slug = ay_story_slug( $post );
		return $slug ? home_url( '/story/' . $slug . '/' ) : $url;
	},
	10,
	2
);

/**
 * Addresses from the static aaronyan.me that WordPress would not know:
 * - /writing/<slug>/, where every post lived, moves for good to the post's WordPress address.
 * - A story's old root address (/compounding/) moves for good to /story/<slug>/, and /story/ itself
 *   goes to the front page, where the stories are listed.
 * - /archive/2015/ is the original 2015 site, kept as-is. Its pages are files without an extension,
 *   which the web server would send as downloads, so build.py --wordpress copies them into the theme
 *   and they are sent from here as HTML (as vercel.json did). Its css, js, images and fonts sit in the
 *   web root at the same addresses (tools/wp_deploy.sh), where the server sends them itself. Its own
 *   links are relative, so the folder address needs its slash.
 * This runs before WordPress's own redirects, which would otherwise guess at these addresses.
 */
add_action(
	'template_redirect',
	function () {
		$path = (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		if ( preg_match( '#^/writing/([a-z0-9-]+)/?$#', $path, $m ) ) {
			$post = get_page_by_path( $m[1], OBJECT, 'post' );
			if ( $post && 'publish' === $post->post_status ) {
				wp_safe_redirect( get_permalink( $post ), 301 );
				exit;
			}
		}
		if ( preg_match( '#^/(' . implode( '|', array_map( 'preg_quote', array_keys( AY_STORIES ) ) ) . ')/?$#', $path, $m ) ) {
			wp_safe_redirect( '/story/' . $m[1] . '/', 301 );
			exit;
		}
		// a story post asked for at any other address (its dated one, say) moves to its story's address
		if ( is_singular( 'post' ) && ! is_preview() ) {
			$slug = ay_story_slug( get_queried_object() );
			if ( $slug && ! preg_match( '#^/story/' . preg_quote( $slug, '#' ) . '/?$#', $path ) ) {
				wp_safe_redirect( get_permalink( get_queried_object() ), 301 );
				exit;
			}
		}
		if ( preg_match( '#^/story/?$#', $path ) ) {
			wp_safe_redirect( '/', 301 );
			exit;
		}
		if ( preg_match( '#^/archive/2015(/.*)?$#', $path ) ) {
			if ( '/archive/2015' === $path ) {
				wp_safe_redirect( '/archive/2015/', 301 );
				exit;
			}
			ay_archive_file( (string) get_query_var( 'ay_archive' ) );
		}
	},
	0
);

/** The story a WordPress post or page stands for (its slug), or '' when it is not a story. */
function ay_story_slug( $post ) {
	if ( ! $post instanceof WP_Post ) {
		return '';
	}
	if ( 'post' === $post->post_type ) {
		$slug = (string) get_post_meta( $post->ID, '_ay_story', true );
		return isset( AY_STORIES[ $slug ] ) ? $slug : '';
	}
	if ( 'page' !== $post->post_type || ! $post->post_parent || ! isset( AY_STORIES[ $post->post_name ] ) ) {
		return '';
	}
	$parent = get_post( $post->post_parent );
	return $parent && 'story' === $parent->post_name && ! $parent->post_parent ? $post->post_name : '';
}

/** A story's published post, or else its page, or null. */
function ay_story_object( $slug ) {
	if ( ! isset( AY_STORIES[ $slug ] ) ) {
		return null;
	}
	$posts = get_posts(
		array(
			'post_type'   => 'post',
			'post_status' => 'publish',
			'numberposts' => 1,
			'meta_key'    => '_ay_story', // phpcs:ignore WordPress.DB.SlowDBQuery
			'meta_value'  => $slug, // phpcs:ignore WordPress.DB.SlowDBQuery
		)
	);
	if ( $posts ) {
		return $posts[0];
	}
	$page = get_page_by_path( 'story/' . $slug );
	return $page && 'publish' === $page->post_status ? $page : null;
}

/** A story's title and description, from its built template. */
function ay_story_meta( $slug ) {
	$page  = ay_tpl( $slug . '.html' );
	$title = preg_match( '#<title>([^<]*)</title>#', $page, $m ) ? html_entity_decode( $m[1], ENT_QUOTES ) : $slug;
	$desc  = preg_match( '#<meta name="description" content="([^"]*)"#', $page, $m ) ? html_entity_decode( $m[1], ENT_QUOTES ) : '';
	return array( $title, $desc );
}

/**
 * Create the "story" page and a child page for each story that has none, titled from its template. Runs on
 * init, but only does anything when AY_STORIES has changed since the last time (a new story, a new site).
 */
function ay_story_pages() {
	$want = implode( ',', array_keys( AY_STORIES ) );
	if ( get_option( 'ay_story_pages' ) === $want ) {
		return;
	}
	$note   = '<!-- wp:paragraph --><p>The theme draws this page from its built story template. Edit the story in the site repo, not here.</p><!-- /wp:paragraph -->';
	$base   = array(
		'post_type'      => 'page',
		'post_status'    => 'publish',
		'post_content'   => $note,
		'comment_status' => 'closed',
		'ping_status'    => 'closed',
	);
	$parent = get_page_by_path( 'story' );
	$top    = $parent ? $parent->ID : wp_insert_post( $base + array( 'post_title' => 'Stories', 'post_name' => 'story' ), true );
	if ( is_wp_error( $top ) ) {
		return;
	}
	foreach ( array_keys( AY_STORIES ) as $slug ) {
		if ( ay_story_object( $slug ) ) {
			continue;
		}
		list( $title, $desc ) = ay_story_meta( $slug );
		$id                   = wp_insert_post( $base + array( 'post_title' => $title, 'post_name' => $slug, 'post_parent' => $top, 'post_excerpt' => $desc ), true );
		if ( is_wp_error( $id ) ) {
			return;
		}
	}
	update_option( 'ay_story_pages', $want );
}

/** The "story" page only holds the story pages, and /story/ sends you to the front page: leave it out of the sitemap. */
add_filter(
	'jetpack_sitemap_skip_post',
	function ( $skip, $post ) {
		return $skip || ( isset( $post->post_type, $post->post_name ) && 'page' === $post->post_type && 'story' === $post->post_name && empty( $post->post_parent ) );
	},
	10,
	2
);

/** Search looks through the writing only: the story pages have no text of their own to find. */
add_action(
	'pre_get_posts',
	function ( $q ) {
		if ( ! is_admin() && $q->is_main_query() && $q->is_search() ) {
			$q->set( 'post_type', 'post' );
		}
	}
);

/**
 * Link previews (Jetpack's Open Graph tags). A story's page holds nothing, so its preview takes the
 * description from the story's template, and its picture from assets/share/<slug>.png when there is one
 * (2400 by 1260, a scene from the story; AY_SHARE_ALT says what it shows).
 */
const AY_SHARE_ALT = array(
	'your-attention-is-everything' => 'Two googly-eyed rocks made of dots sit on a horizon, one saying hahaha, above the quote "We\'re all small and stupid."',
);

add_filter(
	'jetpack_open_graph_tags',
	function ( $tags ) {
		$slug = is_singular() ? ay_story_slug( get_queried_object() ) : '';
		if ( ! $slug ) {
			return $tags;
		}
		list( $title, $desc )       = ay_story_meta( $slug );
		$tags['og:type']            = 'article';
		$tags['og:title']           = $title;
		$tags['og:description']     = $desc;
		$tags['og:url']             = get_permalink( get_queried_object() );
		$tags['twitter:text:title'] = $title;
		$file                       = 'assets/share/' . $slug . '.png';
		if ( file_exists( get_theme_file_path( $file ) ) ) {
			$img                         = add_query_arg( 'v', filemtime( get_theme_file_path( $file ) ), get_theme_file_uri( $file ) );
			$tags['og:image']            = $img;
			$tags['og:image:width']      = 2400;
			$tags['og:image:height']     = 1260;
			$tags['og:image:alt']        = AY_SHARE_ALT[ $slug ] ?? $title;
			$tags['twitter:image']       = $img;
			$tags['twitter:image:alt']   = $tags['og:image:alt'];
			$tags['twitter:card']        = 'summary_large_image';
		}
		return $tags;
	}
);

/** Send one page of the 2015 site, or the not found page. */
function ay_archive_file( $rel ) {
	$base = realpath( get_theme_file_path( 'archive/2015' ) );
	$rel  = trim( $rel, '/' );
	$file = $base ? realpath( $base . '/' . ( '' === $rel ? 'index' : $rel ) ) : false;
	// only the archive's own pages: files inside its folder
	if ( ! $file || ! is_file( $file ) || 0 !== strpos( $file, $base . '/' ) ) {
		status_header( 404 );
		ay_render( ay_not_found(), 'sn' );
		exit;
	}
	status_header( 200 );
	header( 'Content-Type: text/html; charset=utf-8' );
	header( 'Content-Length: ' . filesize( $file ) );
	header( 'Cache-Control: public, max-age=3600' );
	readfile( $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions
	exit;
}

add_action( 'after_switch_theme', 'flush_rewrite_rules' );
add_filter( 'feed_links_show_comments_feed', '__return_false' );

/**
 * Make room for the admin bar. WordPress calls this only when it draws the bar (logged in, or through the
 * Automattic proxy), in <head>, so the room is there before the stories' scripts measure the window.
 *
 * Pushing the page down moves what scrolls with it, but not what the stories and writing pages pin to
 * the window: the nav, the reading rails and a story's sticky graphic. Those move down by the bar's
 * height too (--wpbar). On phones (600px and less) WordPress lets the bar scroll away with the page,
 * so nothing pinned needs to move there.
 */
add_action(
	'after_setup_theme',
	function () {
		add_theme_support( 'admin-bar', array( 'callback' => 'ay_admin_bar_bump' ) );
		// the feed's <link> in <head>, so feed readers find /feed/ from any page; posts only, no comments feed
		add_theme_support( 'automatic-feed-links' );
	}
);
function ay_admin_bar_bump() {
	echo <<<'HTML'
<style id="ay-admin-bar-bump">
@media screen{html{margin-top:32px!important;--wpbar:32px}}
@media screen and (max-width:782px){html{margin-top:46px!important;--wpbar:46px}}
@media screen and (max-width:600px){html{--wpbar:0px}}
:is(.sn,.rp,#rail){translate:0 var(--wpbar)}
.scrolly .graphic{top:var(--wpbar);height:calc(100lvh - var(--wpbar))}
.scrolly .graphic canvas{height:calc(100svh - var(--wpbar))}
</style>

HTML;
}

/**
 * The templates bring every style they need. Stylesheets that WordPress, Jetpack and plugins add
 * would restyle the pages (one of them pushed the whole page down 32px), so the front end drops
 * them all, in the head and in the footer. The admin bar and Debug Bar keep theirs, for when they show.
 */
function ay_drop_styles() {
	if ( is_admin() ) {
		return;
	}
	// with the bar come its tools: Debug Bar on WordPress.com shows for logged-in and proxied a12s
	$keep = is_admin_bar_showing() ? array( 'admin-bar', 'dashicons', 'debug-bar' ) : array();
	foreach ( wp_styles()->queue as $handle ) {
		if ( ! in_array( $handle, $keep, true ) ) {
			wp_dequeue_style( $handle );
		}
	}
}
add_action( 'wp_enqueue_scripts', 'ay_drop_styles', PHP_INT_MAX );
add_action( 'wp_print_styles', 'ay_drop_styles', PHP_INT_MAX );
add_action( 'wp_print_footer_scripts', 'ay_drop_styles', 1 );
remove_action( 'wp_head', 'wp_print_auto_sizes_contain_css_fix', 1 );
remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
remove_action( 'wp_print_styles', 'print_emoji_styles' );
remove_action( 'wp_head', 'wp_site_icon', 99 ); // the templates carry the site's own icons

// Jetpack extras that would land inside a post: sharing buttons, likes, related posts. The Like
// button comes back at the end of a post, in the footer (ay_likes).
add_filter( 'sharing_show', '__return_false' );
add_filter( 'wpl_is_likes_visible', '__return_false' );
add_filter( 'jetpack_relatedposts_filter_enabled_for_request', '__return_false' );
add_filter( 'jp_carousel_maybe_disable', '__return_true' ); // its lightbox; pictures stay in the page, as on the static site

/**
 * Blocks get the classes the static site's post CSS already styles (templates/writing.html):
 * pictures in the clipped-corner frame, tables, pull quotes, code and the collapsible script.
 */
add_filter(
	'render_block',
	function ( $html, $block ) {
		switch ( $block['blockName'] ) {
			case 'core/image':
				$html  = preg_replace( '/<figure class="/', '<figure class="fig ', $html, 1 );
				$style = '';
				$meta  = empty( $block['attrs']['id'] ) ? null : wp_get_attachment_metadata( $block['attrs']['id'] );
				if ( ! empty( $meta['width'] ) && ! empty( $meta['height'] ) ) {
					$style = sprintf( ' style="aspect-ratio:%d / %d"', $meta['width'], $meta['height'] );
				}
				return preg_replace( '/(<img\b[^>]*>)/', '<div class="ph"' . $style . '>$1</div>', $html, 1 );
			case 'core/table':
				$html = preg_replace( '/<figure class="/', '<figure class="tbl ', $html, 1 );
				$html = str_replace( 'class="has-text-align-center"', 'class="has-text-align-center c"', $html ); // centred columns
				return preg_replace( '#(<table\b.*?</table>)#s', '<div class="tbl-in">$1</div>', $html, 1 );
			case 'core/quote':
				return preg_replace( '/<blockquote class="/', '<blockquote class="pull ', $html, 1 );
			case 'core/code':
				return preg_replace( '/<pre class="/', '<pre class="code ', $html, 1 );
			case 'core/details':
				return preg_replace( '/<details class="/', '<details class="code-more ', $html, 1 );
		}
		return $html;
	},
	10,
	2
);

/* ---------------------------------------------------------------- posts */

/** Every published post, newest first. */
function ay_posts() {
	static $posts = null;
	if ( null === $posts ) {
		$posts = get_posts(
			array(
				'post_type'        => 'post',
				'post_status'      => 'publish',
				'numberposts'      => -1,
				'orderby'          => 'date',
				'order'            => 'DESC',
				'suppress_filters' => false,
				// a story that is a post is listed with the stories, not the writing
				'meta_query'       => array( array( 'key' => '_ay_story', 'compare' => 'NOT EXISTS' ) ), // phpcs:ignore WordPress.DB.SlowDBQuery
			)
		);
	}
	return $posts;
}

function ay_section( $post ) {
	return (string) get_post_meta( $post->ID, 'section', true );
}

function ay_dek( $post ) {
	return $post->post_excerpt;
}

/** Reading time, counted the way tools/writing.py counts it: words outside code, 230 a minute. */
function ay_minutes( $post ) {
	$text = preg_replace( '#<pre\b.*?</pre>#is', '', $post->post_content );
	$text = html_entity_decode( wp_strip_all_tags( $text ), ENT_QUOTES );
	preg_match_all( '/\w+/u', $text, $m );
	return max( 1, (int) ceil( count( $m[0] ) / AY_WORDS_PER_MINUTE ) );
}

function ay_post_url( $slug ) {
	$post = get_page_by_path( $slug, OBJECT, 'post' );
	return $post ? get_permalink( $post ) : home_url( '/writing/' );
}

/** One row of the typographic list (writing.py _row). */
function ay_row( $post ) {
	return sprintf(
		'<li><a class="wl-row" href="%s"><time class="wl-date" datetime="%s">%s</time>'
		. '<span class="wl-main"><span class="wl-t">%s</span><span class="wl-d">%s</span></span>'
		. '<span class="wl-meta"><span>%s</span><span>%d minute read</span></span></a></li>',
		esc_url( get_permalink( $post ) ),
		esc_attr( get_the_date( 'Y-m-d', $post ) ),
		esc_html( get_the_date( 'M j, Y', $post ) ),
		esc_html( $post->post_title ),
		esc_html( ay_dek( $post ) ),
		esc_html( ay_section( $post ) ),
		ay_minutes( $post )
	);
}

/** The list of posts, with its shared CSS (templates/list.html) in front (writing.py list_html). */
function ay_list( $posts, $cls = '' ) {
	return rtrim( ay_tpl( 'list.html' ) ) . "\n" . '<ol class="wl' . ( $cls ? ' ' . $cls : '' ) . '" reversed>'
		. implode( '', array_map( 'ay_row', $posts ) ) . '</ol>';
}

/** The latest posts as menu items: prefix hn on the homepage, sn in the story and writing nav (writing.py menu_html). */
function ay_menu( $prefix ) {
	$out = '';
	foreach ( array_slice( ay_posts(), 0, AY_MENU_LIMIT ) as $post ) {
		$out .= sprintf(
			'<li><a href="%s" data-w="%s"><span class="%3$s-gl" aria-hidden="true"></span><span class="%3$s-wt">%4$s</span><small>%5$s</small></a></li>',
			esc_url( get_permalink( $post ) ),
			esc_attr( $post->post_name ),
			$prefix,
			esc_html( $post->post_title ),
			esc_html( get_the_date( 'Y', $post ) )
		);
	}
	return $out;
}

/* ---------------------------------------------------------------- pages */

function ay_tpl( $name ) {
	return file_get_contents( get_theme_file_path( 'templates/' . $name ) );
}

/** Replace a marker that must appear exactly once (writing.py _put). */
function ay_put( $page, $marker, $text ) {
	$at = strpos( $page, $marker );
	if ( false === $at || false !== strpos( $page, $marker, $at + 1 ) ) {
		trigger_error( esc_html( "aaronyan: $marker must appear once" ), E_USER_WARNING );
		return $page;
	}
	return substr_replace( $page, $text, $at, strlen( $marker ) );
}

function ay_home() {
	$page = ay_tpl( 'home.html' );
	$page = ay_put( $page, '<!--WRITING-LIST-->', ay_list( ay_posts() ) );
	return ay_put( $page, '<!--WRITING-COUNT-->', (string) count( ay_posts() ) );
}

function ay_story( $slug ) {
	return ay_tpl( $slug . '.html' );
}

/** The writing shell around one main (writing.py _shell). */
function ay_shell( $title, $desc, $body_attr, $main ) {
	$page = ay_tpl( 'writing.html' );
	$page = ay_put( $page, '[[TITLE]]', esc_html( $title ) );
	$page = ay_put( $page, '[[DESC]]', esc_attr( $desc ) );
	$page = ay_put( $page, '[[BODY]]', $body_attr );
	return ay_put( $page, '<!--MAIN-->', $main );
}

/** The companion story card, only for a live story (writing.py article). */
function ay_story_card( $post ) {
	list( $key, $blurb ) = array_pad( explode( ' ', (string) get_post_meta( $post->ID, 'story', true ), 2 ), 2, '' );
	if ( ! isset( AY_STORY_LINKS[ $key ] ) ) {
		return '';
	}
	list( $href, $sw ) = AY_STORY_LINKS[ $key ];
	$live = json_decode( ay_tpl( 'live.json' ), true );
	if ( ! in_array( $sw, (array) $live, true ) ) {
		return '';
	}
	$title = get_post_meta( $post->ID, 'story_title', true );
	return sprintf(
		'<a class="art-story" href="%s" style="--sf:var(--%2$s-field);--so:var(--%2$s-on-field);--sb:var(--%2$s-bit)">'
		. '<span class="art-story-k">The scroll-driven story</span><span class="art-story-t">%3$s</span><span class="art-story-d">%4$s</span></a>',
		esc_url( $href ),
		$sw,
		esc_html( $title ? $title : 'Read the story' ),
		esc_html( $blurb )
	);
}

/**
 * The WordPress.com Like button and count for the current post, from Jetpack. The button itself is an
 * iframe drawn by WordPress.com: the page can only hand it colours and a font (read from the two empty
 * sd-*-color spans), and style the frame around it.
 */
function ay_likes() {
	if ( ! class_exists( 'Jetpack_Likes' ) ) {
		return '';
	}
	// Jetpack checks both filters that keep its extras out of the post body; lift them for this one call
	remove_filter( 'sharing_show', '__return_false' );
	remove_filter( 'wpl_is_likes_visible', '__return_false' );
	$html = Jetpack_Likes::init()->post_likes( '' );
	add_filter( 'sharing_show', '__return_false' );
	add_filter( 'wpl_is_likes_visible', '__return_false' );
	return $html ? '<div class="likes">' . $html . '</div>' . AY_LIKES_STYLE : '';
}

// The Boop buttons under the Like button (https://boop.space.fast): posts get these, the film story its own.
const AY_BOOPS_POST = array( '🙌', '💡', '😂' );
const AY_BOOPS_FILM = array( '🥯', '🪨', '🌭' );

/**
 * A row of Boop reaction buttons, one per emoji, counted per page by boop.space.fast under the site key
 * 4d821746b57a (public: it is in every page). Boop's script draws each button in the .boop span; this only
 * sets its colours from the theme tokens, and a button you pressed turns yellow, since that one is you.
 */
function ay_boops( $emojis ) {
	$spans = implode( '', array_map( fn( $e ) => '<span class="boop" data-emoji="' . esc_attr( $e ) . '"></span>', $emojis ) );
	return '<div class="boops">' . $spans . '</div>' . AY_BOOPS_STYLE;
}

const AY_BOOPS_STYLE = <<<'HTML'
<script src="https://boop.space.fast/embed.js" data-site="4d821746b57a" defer></script>
<style id="ay-boops">
.boops{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 20px;font:600 15px/1 var(--display)}
.boops .boop{--boop-bg:transparent;--boop-border:var(--rule);--boop-accent:var(--ink)}
.boops .boop--mine .boop__btn{background:var(--you);color:var(--on-you);border-color:var(--on-you)}
@media print{.boops{display:none}}
</style>
HTML;

/**
 * Jetpack loads a Like button only once it is near the screen and the scrolling has stopped. A story's last card
 * waits far down the page until the last scene, so its button would still say Loading... when the last press lands.
 * This loads it as soon as Jetpack's master frame is ready, the way Jetpack's own script does (whose functions are
 * not reachable from the page): a frame after the placeholder, then loadLikeWidget to the master once it loads.
 * Jetpack then finds the widget loaded and leaves it alone.
 */
const AY_STORY_LIKES_EARLY = <<<'HTML'
<script>
(() => {
  const ws = [...document.querySelectorAll('.card .jetpack-likes-widget-unloaded')];
  if (!ws.length) return;
  const say = data => { const m = window.frames['likes-master']; if (m) m.postMessage(JSON.stringify({ type: 'likesMessage', data }), '*'); };
  let ready = false;
  const load = () => ws.forEach(w => {
    const ph = w.querySelector('.post-likes-widget-placeholder');
    if (!ph || !w.classList.contains('jetpack-likes-widget-unloaded')) return; // Jetpack got there first
    const f = document.createElement('iframe');
    f.className = 'post-likes-widget jetpack-likes-widget'; f.name = w.dataset.name; f.src = w.dataset.src; f.title = w.dataset.title;
    f.height = '55px'; f.width = '100%'; f.frameBorder = '0'; f.scrolling = 'no';
    ph.after(f); w.classList.replace('jetpack-likes-widget-unloaded', 'jetpack-likes-widget-loading');
    f.addEventListener('load', () => {
      say({ event: 'loadLikeWidget', name: f.name, width: f.width });
      ph.style.display = 'none'; w.classList.replace('jetpack-likes-widget-loading', 'jetpack-likes-widget-loaded');
    });
  });
  addEventListener('message', e => {
    if (ready || e.origin !== 'https://widgets.wp.com') return;
    let d = e.data; try { d = typeof d === 'string' ? JSON.parse(d) : d; } catch (err) { return; }
    // after Jetpack's own handler has sent the master the colours
    if (d && d.data && d.data.event === 'masterReady') { ready = true; setTimeout(load, 0); }
  });
  // the master says it is ready once, maybe before this listens: ask again until it answers
  const ping = () => { if (ready) return; say({ event: 'queryMasterReady' }); setTimeout(ping, 500); };
  ping();
})();
</script>
HTML;

/**
 * A story's Like button, at <!--LIKES--> in its template: the film puts it in its last card, under the sign-off,
 * so the last press of the next arrow lands on it, still in the story and before About the numbers. The card
 * sits on the story's coloured field, so the widget's text takes the light on-field colour. A story without the
 * marker has no Like button.
 */
function ay_story_likes( $page ) {
	if ( false === strpos( $page, '<!--LIKES-->' ) ) {
		return $page;
	}
	add_filter( 'wpl_is_likes_visible', '__return_true', 99 ); // Jetpack leaves pages out by default
	$likes = ay_likes();
	remove_filter( 'wpl_is_likes_visible', '__return_true', 99 );
	if ( $likes ) {
		$likes .= '<style>.card.bare:has(.likes){max-height:none}.card .likes{margin:22px 0 0}'
			. '.card .likes .sd-text-color{color:var(--on-field)}.card .likes .sd-link-color{color:var(--on-field);text-decoration:underline}</style>'
			. AY_STORY_LIKES_EARLY;
	}
	$likes .= ay_boops( AY_BOOPS_FILM )
		. '<style>.card .boops{margin:12px 0 0}.card .boops .boop{--boop-border:color-mix(in srgb,var(--on-field) 45%,transparent);--boop-accent:var(--on-field)}</style>';
	return ay_put( $page, '<!--LIKES-->', $likes );
}

/*
 * The Like frame in the site's tokens, in place of Jetpack's stylesheet (dropped with the rest). The two
 * sd-*-color spans are what Jetpack reads to colour the button's text, so they carry the tokens too.
 * color-scheme:light on the frame keeps the browser from painting a white box behind it in dark mode.
 * Jetpack sends those colours once, when the frame loads; when the theme flips (the themechange event
 * from theme-head.tpl.html) the script sends the new ones and reloads the frame. The popup's own border
 * marks it, so it drops the focus outline Jetpack's focus() would draw around it.
 */
const AY_LIKES_STYLE = <<<'HTML'
<style id="ay-likes">
.likes{margin:0 0 8px}
.likes .sd-title,.post-likes-widget-placeholder .button{display:none}
.likes .sd-text-color{color:var(--muted);font:500 14px/1.4 var(--display)}
.likes .sd-link-color{color:var(--ink);font:600 14px/1.4 var(--display);text-decoration:none}
.likes iframe{display:block;border:0;color-scheme:light}
.jetpack-likes-widget-loaded .likes-widget-placeholder,.jetpack-likes-widget-unloaded iframe,.jetpack-likes-widget-loading iframe{display:none}
.post-likes-widget-placeholder .loading{display:flex;align-items:center;height:100%;font:500 14px/1 var(--display);color:var(--muted)}
#likes-other-gravatars{display:none;position:absolute;z-index:40;min-width:220px;max-height:240px;overflow:auto;padding:10px 12px;background:var(--paper);color:var(--ink);border:1.5px solid var(--ink);font:500 13px/1.3 var(--display)}
#likes-other-gravatars:focus{outline:none}
#likes-other-gravatars .likes-text{padding-bottom:8px;color:var(--muted)}
#likes-other-gravatars ul{margin:0;padding:0;list-style:none}
#likes-other-gravatars li{margin:0 0 4px}
#likes-other-gravatars a{display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none}
#likes-other-gravatars a:hover span{text-decoration:underline;text-underline-offset:3px}
#likes-other-gravatars img{border-radius:50%}
#likes-other-gravatars .wpl-likes-remaining{color:var(--muted)}
@media print{.likes{display:none}}
</style>
<script>
document.addEventListener('themechange', () => {
  const master = window.frames['likes-master'], t = document.querySelector('.likes .sd-text-color'), l = document.querySelector('.likes .sd-link-color');
  if (!master || !t || !l) return;
  const pick = e => { const s = getComputedStyle(e); return { color: s.color, fontFamily: s.fontFamily, fontSize: s.fontSize, fontWeight: s.fontWeight, fontStyle: s.fontStyle, textDecoration: s.textDecoration, direction: s.direction }; };
  master.postMessage(JSON.stringify({ type: 'likesMessage', data: { event: 'injectStyles', textStyles: pick(t), linkStyles: pick(l) } }), '*');
  // a loaded frame keeps its first colours until the master draws it again: ask it to, in place, so the button
  // never reloads or shows "Loading..." (frames not loaded yet pick up the new colours when they load)
  document.querySelectorAll('.likes .jetpack-likes-widget-loaded iframe').forEach(f => {
    master.postMessage(JSON.stringify({ type: 'likesMessage', data: { event: 'loadLikeWidget', name: f.name, width: f.width } }), '*');
  });
});
</script>
HTML;

function ay_article( $post ) {
	$cats = array();
	foreach ( get_the_category( $post->ID ) as $cat ) {
		if ( 'uncategorized' !== strtolower( $cat->name ) ) {
			$cats[] = esc_html( $cat->name );
		}
	}
	$tags  = array_map( fn( $t ) => esc_html( $t->name ), get_the_tags( $post->ID ) ? get_the_tags( $post->ID ) : array() );
	$filed = '';
	if ( $cats ) {
		$filed .= 'Filed under ' . implode( ', ', $cats ) . '.';
	}
	if ( $tags ) {
		$filed .= ( $filed ? ' ' : '' ) . 'Tagged ' . implode( ', ', $tags ) . '.';
	}
	$others  = array_values( array_filter( ay_posts(), fn( $p ) => $p->ID !== $post->ID ) );
	$section = esc_html( ay_section( $post ) );
	$title   = esc_html( $post->post_title );
	$dek     = esc_html( ay_dek( $post ) );
	$iso     = esc_attr( get_the_date( 'Y-m-d', $post ) );
	$date    = esc_html( get_the_date( 'F j, Y', $post ) );
	$minutes = ay_minutes( $post );
	$content = apply_filters( 'the_content', $post->post_content );
	$card    = ay_story_card( $post );
	$likes   = ay_likes() . ay_boops( AY_BOOPS_POST );
	$follow  = ay_tpl( 'follow.html' );
	$filed   = $filed ? '<p class="filed">' . $filed . '</p>' : '';
	$more    = $others ? ay_more_writing( $others ) : '';
	$main    = <<<HTML
<main id="top">
<article class="art" aria-labelledby="art-t">
  <header class="art-h col">
    <p class="kick"><a href="/writing/"><i class="g-writing" aria-hidden="true"></i>Writing</a><span aria-hidden="true">/</span><span>{$section}</span></p>
    <h1 id="art-t">{$title}</h1>
    <p class="art-dek">{$dek}</p>
    <p class="art-meta"><time datetime="{$iso}">{$date}</time><span>{$minutes} minute read</span></p>
  </header>
  <div class="prose col">
{$content}
  </div>
  <footer class="art-f col">
    {$likes}
    {$follow}
    {$card}
    {$filed}
  </footer>
</article>
{$more}
</main>
HTML;
	return ay_shell( $post->post_title . ' | Aaron Yan', ay_dek( $post ), ' data-w="' . esc_attr( $post->post_name ) . '"', $main );
}

function ay_more_writing( $posts ) {
	$list = ay_list( $posts );
	return <<<HTML
<section class="mw" aria-labelledby="mw-h">
  <div class="mw-in">
    <div class="mw-top"><h2 id="mw-h"><i class="g-writing" aria-hidden="true"></i>More writing</h2><a class="mw-all" href="/writing/">All writing</a></div>
    {$list}
  </div>
</section>
HTML;
}

/**
 * The writing list. /writing/ is writing.py's own page (templates/writing-index.html, built by build.py) with
 * the posts filled in. Archives, search and not found reuse its look, with their own heading and line.
 */
function ay_index( $posts = null, $kicker = 'Writing', $heading = 'Essays and notes', $dek = '' ) {
	if ( null === $posts ) {
		return ay_put( ay_tpl( 'writing-index.html' ), '<!--WRITING-LIST-->', ay_list( ay_posts(), 'wl-big' ) );
	}
	$list     = $posts ? ay_list( $posts, 'wl-big' ) : '<p class="art-dek">Nothing here yet.</p>';
	$kicker   = esc_html( $kicker );
	$heading  = esc_html( $heading );
	$dek      = esc_html( $dek );
	$main     = <<<HTML
<main id="top" class="wi">
  <header class="wi-h">
    <p class="kick"><i class="g-writing" aria-hidden="true"></i>{$kicker}</p>
    <h1>{$heading}</h1>
    <p class="art-dek">{$dek}</p>
  </header>
  {$list}
</main>
HTML;
	return ay_shell( wp_strip_all_tags( $heading ) . ' | Aaron Yan', $dek, ' data-w="index"', $main );
}

/** A WordPress page, in the post column. */
function ay_page( $post ) {
	$title   = esc_html( $post->post_title );
	$content = apply_filters( 'the_content', $post->post_content );
	$main    = <<<HTML
<main id="top">
<article class="art" aria-labelledby="art-t">
  <header class="art-h col"><h1 id="art-t">{$title}</h1></header>
  <div class="prose col">
{$content}
  </div>
</article>
</main>
HTML;
	return ay_shell( $post->post_title . ' | Aaron Yan', wp_strip_all_tags( get_the_excerpt( $post ) ), ' data-w="index"', $main );
}

function ay_not_found() {
	return ay_index( ay_posts(), 'Not found', 'That page isn\'t here', 'It may have moved. Everything I have written is below, and the stories are on the front page.' );
}

/* ---------------------------------------------------------------- output */

/** Fill the post markers and links, add what WordPress puts in the head and at the end of the body, and send the page. */
function ay_render( $page, $menu_prefix ) {
	if ( false !== strpos( $page, '<!--WRITING-MENU-->' ) ) {
		$page = ay_put( $page, '<!--WRITING-MENU-->', ay_menu( $menu_prefix ) );
	}
	$page = preg_replace_callback( '/\{W_([a-z0-9-]+)\}/', fn( $m ) => esc_url( ay_post_url( $m[1] ) ), $page );
	ob_start();
	wp_head();
	$head = ob_get_clean();
	ob_start();
	wp_footer();
	$foot = ob_get_clean();
	$page = ay_put( $page, '</head>', $head . '</head>' );
	// the last </body>: the site footer's CSS comment mentions the tag too
	$page = substr_replace( $page, $foot, strrpos( $page, '</body>' ), 0 );
	echo $page; // phpcs:ignore WordPress.Security.EscapeOutput -- built and checked templates, escaped parts above
}
