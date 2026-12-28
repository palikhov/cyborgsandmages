#!/bin/bash
# This script is installed by the administrator, never run from the checkout.
set -euo pipefail
umask 022
base=/srv/cnm
repo=$base/build/repo
release=$PWD
export PATH=$base/build/tools/node_modules/.bin:/usr/bin:/bin
export ASTRO_TELEMETRY_DISABLED=1 NODE_OPTIONS=--max-old-space-size=4336
export MALLOC_ARENA_MAX=2 UV_THREADPOOL_SIZE=3 VIPSHIGHWATER=256m
export GIT_TERMINAL_PROMPT=0
git -C "$repo" fetch --no-tags --depth=1 origin +refs/heads/main:refs/remotes/origin/main
test "$(git -C "$repo" rev-parse origin/main)" = "$1"
git -C "$repo" checkout -f --detach "$1"
git -C "$repo" ls-tree -r "$1" -- public src scripts deploy | awk '$1 == "120000" || $1 == "160000" {exit 1}'
# Use tracked files only. Do not carry over untracked build files or .env.
git -C "$repo" checkout-index --all --prefix="$release/"
mp3=public/files/downloads/DnDPodcast_02_02_2017.mp3
if [[ ! -e "$mp3" ]]; then
  install -m 0644 "$base/shared/${mp3##*/}" "$mp3"
fi
test -s "$mp3"
pnpm install --frozen-lockfile --package-import-method=copy
mkdir -p node_modules/.astro
for cache in assets article-images; do
  src="$base/current/node_modules/.astro/$cache"
  if [[ -d "$src" ]]; then cp -R --reflink=auto "$src" node_modules/.astro/; fi
done
pnpm build:contabo
for f in client/index.html client/404.html client/pagefind/pagefind-entry.json client/sitemap-index.xml server/entry.mjs; do
  test -s "dist/$f"
done
test -z "$(find dist/client -type l -print -quit)"
