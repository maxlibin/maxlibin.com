#!/bin/sh
# Builds the fish tank from github.com/maxlibin/threejs-fish-tank and uploads every
# file to the R2 bucket living-room-fish-tank, which the Worker serves at
# /living-room-fish-tank/ (cloudflare/fish-tank.ts).
#
#   yarn wrangler login            # once
#   sh scripts/upload-fish-tank.sh  # from this repo's root
#
# Pass --local to fill the local bucket that `yarn cf:dev` uses instead.
set -eu

target=--remote
if [ "${1:-}" = "--local" ]; then target=--local; fi

# Built outside this repo, so its own Yarn 1 setup isn't mixed up with this repo's Yarn 4.
rm -rf /tmp/maxlibin-fish-tank
git clone --depth 1 https://github.com/maxlibin/threejs-fish-tank /tmp/maxlibin-fish-tank
(cd /tmp/maxlibin-fish-tank && npx -y yarn@1 install --frozen-lockfile && npx -y yarn@1 build)

count=0
for file in $(cd /tmp/maxlibin-fish-tank/dist && find . -type f | sed 's|^\./||'); do
  case "$file" in
    *.html) type="text/html; charset=utf-8" ;;
    *.js) type="text/javascript; charset=utf-8" ;;
    *.css) type="text/css; charset=utf-8" ;;
    *.json) type="application/json" ;;
    *.png) type="image/png" ;;
    *.jpg | *.jpeg) type="image/jpeg" ;;
    *.webp) type="image/webp" ;;
    *.svg) type="image/svg+xml" ;;
    *.glb) type="model/gltf-binary" ;;
    *.exr) type="image/x-exr" ;;
    *.hdr) type="image/vnd.radiance" ;;
    *.ktx2) type="image/ktx2" ;;
    *.wasm) type="application/wasm" ;;
    *) type="application/octet-stream" ;;
  esac
  yarn wrangler r2 object put "living-room-fish-tank/$file" \
    --file "/tmp/maxlibin-fish-tank/dist/$file" --content-type "$type" "$target"
  count=$((count + 1))
done

rm -rf /tmp/maxlibin-fish-tank
echo "Uploaded $count files to living-room-fish-tank ($target)."
