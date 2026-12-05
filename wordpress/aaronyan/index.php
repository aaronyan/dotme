<?php
/**
 * Every front-end request: pick the page, fill it (functions.php) and send it.
 * Stories and the homepage are built templates; everything else goes in the writing shell.
 */

$ay_story = is_singular() ? ay_story_slug( get_queried_object() ) : '';

if ( $ay_story ) {
	the_post();
	ay_render( ay_story_likes( ay_story( $ay_story ) ), 'sn' );
} elseif ( is_front_page() ) {
	ay_render( ay_home(), 'hn' );
} elseif ( is_home() ) {
	ay_render( ay_index(), 'sn' );
} elseif ( is_singular( 'post' ) ) {
	the_post();
	ay_render( ay_article( get_post() ), 'sn' );
} elseif ( is_page() ) {
	the_post();
	ay_render( ay_page( get_post() ), 'sn' );
} elseif ( is_search() ) {
	ay_render( ay_index( $GLOBALS['wp_query']->posts, 'Search', 'Results for "' . get_search_query( false ) . '"', 'Posts that mention what you searched for.' ), 'sn' );
} elseif ( is_archive() ) {
	ay_render( ay_index( $GLOBALS['wp_query']->posts, 'Writing', wp_strip_all_tags( get_the_archive_title() ), 'Posts filed here.' ), 'sn' );
} else {
	ay_render( ay_not_found(), 'sn' );
}
