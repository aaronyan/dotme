#!/bin/sh
# Build the WordPress theme's templates and upload the theme to the WordPress site.
# usage: tools/wp_deploy.sh        (needs SSH access to the site; see wordpress/README.md)
set -eu
cd "$(dirname "$0")/.."
SSH=aarontheintern.wordpress.com@ssh.wp.com
python3 build.py --wordpress
rsync -rlptz --delete --exclude .DS_Store wordpress/aaronyan/ "$SSH:htdocs/wp-content/themes/aaronyan/"
# the 2015 site's files that have an extension, to the web root (its pages come from the theme; see wordpress/README.md)
ssh "$SSH" 'mkdir -p htdocs/archive/2015'
rsync -rlptz --exclude .DS_Store --include '*/' --include '*.*' --exclude '*' site/archive/2015/ "$SSH:htdocs/archive/2015/"
# the folder is real on the server now, so it answers /archive/2015/ itself, from an index.html
rsync -ptz site/archive/2015/index "$SSH:htdocs/archive/2015/index.html"
# the object cache, then the edge cache in front of the site, which otherwise keeps serving readers the old pages
ssh "$SSH" 'cd htdocs && wp cache flush >/dev/null && wp edge-cache purge --domain --yes >/dev/null && echo "deployed: $(wp option get stylesheet)"'
