#!/bin/sh
# Build the WordPress theme's templates and upload the theme to the WordPress site.
# usage: tools/wp_deploy.sh        (needs SSH access to the site; see wordpress/README.md)
set -eu
cd "$(dirname "$0")/.."
SSH=aarontheintern.wordpress.com@ssh.wp.com
python3 build.py --wordpress
rsync -rlptz --delete --exclude .DS_Store wordpress/aaronyan/ "$SSH:htdocs/wp-content/themes/aaronyan/"
ssh "$SSH" 'cd htdocs && wp cache flush >/dev/null && echo "deployed: $(wp option get stylesheet)"'
