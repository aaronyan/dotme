"""Import the repo's posts (src/writing/posts/*.md) into the WordPress site, as ordinary blocks.

usage: python3 tools/wp_import.py [--dry-run]

For each post with the same slug on the site, this replaces the content (WordPress keeps the old one
as a revision), sets the excerpt to the dek, and sets the section and companion story custom fields
that the aaronyan theme reads. Images in src/writing/images/ are uploaded once and reused on later runs.
--dry-run writes the block markup to wordpress/import/ and touches nothing on the site.

The Markdown rules are the ones tools/writing.py supports; each maps to the core block that the
theme styles like the static site (see the render_block filter in wordpress/aaronyan/functions.php).
"""
import html
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "tools"))
import writing  # noqa: E402

SSH = "aarontheintern.wordpress.com@ssh.wp.com"
REMOTE = "ay-import"  # in the SSH user's home folder; removed after a run
OUT = ROOT / "wordpress/import"


def block(name, inner, attrs=None):
    """attrs: a dict, or a ready JSON string (for the image block, whose id is filled in on the site)."""
    a = " " + (attrs if isinstance(attrs, str) else json.dumps(attrs, separators=(",", ":"))) if attrs else ""
    return f"<!-- wp:{name}{a} -->\n{inner}\n<!-- /wp:{name} -->"


def code_text(code):
    # escaped like the code block saves it; [ and ] too, so WordPress never runs a shortcode inside code
    return html.escape(code, quote=False).replace("[", "&#91;").replace("]", "&#93;")


def image(img_line, caption):
    m = writing.IMG.match(img_line)
    alt, src = m.group(1), m.group(2)
    assert src.startswith("images/"), f"only local images are supported: {src}"
    name = src[len("images/"):]
    cap = f'<figcaption class="wp-element-caption">{writing.inline(caption)}</figcaption>' if caption else ""
    # {{ID:x}} and {{URL:x}} become the uploaded attachment's id and address on the site
    attrs = '{"id":{{ID:%s}},"sizeSlug":"full","linkDestination":"none"}' % name
    return block("image", f'<figure class="wp-block-image size-full"><img src="{{{{URL:{name}}}}}" alt="{writing._attr(alt)}" class="wp-image-{{{{ID:{name}}}}}"/>{cap}</figure>', attrs), name


def table(lines):
    caption = lines.pop()[3:] if lines[-1].startswith("^^ ") else None
    head, rule, rows = writing._cells(lines[0]), writing._cells(lines[1]), [writing._cells(r) for r in lines[2:]]
    align = ["center" if r.startswith(":") and r.endswith(":") else "" for r in rule]

    center = ' class="has-text-align-center" data-align="center"'

    def tr(cells, tag):
        return "<tr>" + "".join(
            f'<{tag}{center if i < len(align) and align[i] == "center" else ""}>{writing.inline(c)}</{tag}>'
            for i, c in enumerate(cells)) + "</tr>"

    body = '<figure class="wp-block-table"><table class="has-fixed-layout">'
    if any(head):
        body += "<thead>" + tr(head, "th") + "</thead>"
    body += "<tbody>" + "".join(tr(r, "td") for r in rows) + "</tbody></table>"
    if caption:
        body += f'<figcaption class="wp-element-caption">{writing.inline(caption)}</figcaption>'
    return block("table", body + "</figure>")


def blocks(md, images):
    """Markdown to block markup, block for block what writing.markdown turns into HTML."""
    out, ids = [], set()
    lines = md.split("\n")
    i = 0
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        if line.startswith("```"):
            info = line[3:].split()
            j = i + 1
            while j < len(lines) and not lines[j].startswith("```"):
                j += 1
            code = "\n".join(lines[i + 1:j]).rstrip("\n")
            pre = block("code", f'<pre class="wp-block-code"><code>{code_text(code)}</code></pre>')
            if "collapse" in info:
                n = code.count("\n") + 1
                pre = block("details", f'<details class="wp-block-details"><summary>Show the complete script ({n} lines)</summary>{pre}</details>')
            out.append(pre)
            i = j + 1
            continue
        j = i
        while j < len(lines) and lines[j].strip():
            j += 1
        blk = lines[i:j]
        i = j
        first = blk[0]
        h = re.match(r"(#{1,4}) (.*)", first)
        if h and len(blk) == 1:
            level = len(h.group(1))
            text = writing.inline(h.group(2))
            hid = writing._slugify(text) or "section"
            while hid in ids:
                hid += "-2"
            ids.add(hid)
            out.append(block("heading", f'<h{level} class="wp-block-heading" id="{hid}">{text}</h{level}>', None if level == 2 else {"level": level}))
        elif writing.IMG.match(first) and (len(blk) == 1 or (len(blk) == 2 and blk[1].startswith("^^ "))):
            markup, name = image(first, blk[1][3:] if len(blk) == 2 else None)
            images.add(name)
            out.append(markup)
        elif first.startswith("|"):
            out.append(table(blk))
        elif all(re.match(r"- ", ln) for ln in blk) or all(re.match(r"\d+\. ", ln) for ln in blk):
            ordered = blk[0][0].isdigit()
            items = "".join(block("list-item", "<li>" + writing.inline(re.sub(r"^(- |\d+\. )", "", ln)) + "</li>") for ln in blk)
            tag = "ol" if ordered else "ul"
            out.append(block("list", f'<{tag} class="wp-block-list">{items}</{tag}>', {"ordered": True} if ordered else None))
        elif first.startswith(">"):
            inner = [re.sub(r"^> ?", "", ln) for ln in blk]
            while i < len(lines) - 1 and not lines[i].strip() and lines[i + 1].startswith(">"):
                j = i + 1
                while j < len(lines) and lines[j].startswith(">"):
                    j += 1
                inner += [""] + [re.sub(r"^> ?", "", ln) for ln in lines[i + 1:j]]
                i = j
            out.append(block("quote", f'<blockquote class="wp-block-quote">{blocks(chr(10).join(inner), images)}</blockquote>'))
        elif first.strip() == "---" and len(blk) == 1:
            out.append(block("separator", '<hr class="wp-block-separator has-alpha-channel-opacity"/>'))
        else:
            out.append(block("paragraph", "<p>" + writing.inline("\n".join(blk)) + "</p>"))
    return "\n\n".join(out)


PHP = r"""<?php
// Run by tools/wp_import.py with `wp eval-file`: upload images once, then update each post by slug.
kses_remove_filters(); // the content is ours and already escaped; keep <sup>, ids and classes as written
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/image.php';
$dir  = $args[0]; // the upload folder, passed by tools/wp_import.py
$data = json_decode( file_get_contents( "$dir/payload.json" ), true );
$ids  = array();
foreach ( $data['images'] as $name ) {
	$found = get_posts( array( 'post_type' => 'attachment', 'post_status' => 'any', 'meta_key' => '_ay_source', 'meta_value' => $name, 'fields' => 'ids', 'numberposts' => 1 ) );
	if ( $found ) {
		$ids[ $name ] = $found[0];
		continue;
	}
	$tmp = wp_tempnam( $name );
	copy( "$dir/images/$name", $tmp );
	$id = media_handle_sideload( array( 'name' => $name, 'tmp_name' => $tmp ), 0 );
	if ( is_wp_error( $id ) ) {
		WP_CLI::error( "$name: " . $id->get_error_message() );
	}
	update_post_meta( $id, '_ay_source', $name );
	$ids[ $name ] = $id;
	WP_CLI::log( "uploaded $name as $id" );
}
foreach ( $data['posts'] as $p ) {
	$post = get_page_by_path( $p['slug'], OBJECT, 'post' );
	if ( ! $post ) {
		WP_CLI::warning( "no post with slug {$p['slug']}: skipped" );
		continue;
	}
	$content = preg_replace_callback( '/\{\{(ID|URL):([^}]+)\}\}/', function ( $m ) use ( $ids ) {
		return 'ID' === $m[1] ? $ids[ $m[2] ] : wp_get_attachment_url( $ids[ $m[2] ] );
	}, $p['content'] );
	$r = wp_update_post( wp_slash( array( 'ID' => $post->ID, 'post_content' => $content, 'post_excerpt' => $p['dek'] ) ), true );
	if ( is_wp_error( $r ) ) {
		WP_CLI::error( "{$p['slug']}: " . $r->get_error_message() );
	}
	foreach ( array( 'section', 'story', 'story_title' ) as $key ) {
		if ( '' === $p[ $key ] ) {
			delete_post_meta( $post->ID, $key );
		} else {
			update_post_meta( $post->ID, $key, $p[ $key ] );
		}
	}
	WP_CLI::log( "updated {$p['slug']} ({$post->ID})" );
}
"""


def run(*cmd):
    subprocess.run(cmd, check=True)


def main():
    posts, images = [], set()
    for p in writing.load_posts(ROOT / "src/writing/posts"):
        posts.append({"slug": p["slug"], "dek": p["dek"], "section": p["section"],
                      "story": p.get("story", ""), "story_title": p.get("story_title", ""),
                      "content": blocks(p["md"], images)})
    OUT.mkdir(parents=True, exist_ok=True)
    for p in posts:
        (OUT / f"{p['slug']}.html").write_text(p["content"] + "\n")
    payload = {"images": sorted(images), "posts": posts}
    (OUT / "payload.json").write_text(json.dumps(payload, ensure_ascii=False, indent=1))
    (OUT / "import.php").write_text(PHP)
    print(f"{len(posts)} posts, {len(images)} images -> {OUT.relative_to(ROOT)}")
    if "--dry-run" in sys.argv[1:]:
        return
    # Send the files through the SSH shell, into the home folder. (scp and SFTP land in the web root
    # on WordPress.com, where nothing temporary belongs.)
    stage = OUT / "stage"
    shutil.rmtree(stage, ignore_errors=True)
    (stage / "images").mkdir(parents=True)
    for f in ("payload.json", "import.php"):
        shutil.copy(OUT / f, stage / f)
    for n in images:
        shutil.copy(ROOT / "src/writing/images" / n, stage / "images" / n)
    tar = subprocess.run(["tar", "--no-xattrs", "-C", str(stage), "-cf", "-", "."], check=True, capture_output=True,
                         env={**os.environ, "COPYFILE_DISABLE": "1"}).stdout
    subprocess.run(["ssh", SSH, f"rm -rf ~/{REMOTE} && mkdir -p ~/{REMOTE} && tar -C ~/{REMOTE} -xf -"], input=tar, check=True)
    shutil.rmtree(stage)
    try:
        run("ssh", SSH, f"cd htdocs && wp eval-file ~/{REMOTE}/import.php ~/{REMOTE}")
    finally:
        run("ssh", SSH, f"rm -rf ~/{REMOTE}")


if __name__ == "__main__":
    main()
