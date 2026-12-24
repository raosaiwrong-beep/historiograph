#!/bin/sh
# Builds everything and writes the release files to release/.
set -e
cd "$(dirname "$0")/.."
name="historiograph-$(node -p "require('./package.json').version")"
npm run build:all
node scripts/collect-licenses.mjs
work=$(mktemp -d)
mkdir -p release "$work/$name"
cp -r README.md LICENSE THIRD_PARTY_NOTICES.md docs src content tests scripts index.html package.json package-lock.json tsconfig.json vite.config.ts .gitignore dist "$work/$name/"
cp dist-standalone/index.html "$work/$name/Historiograph.html"
cp dist-standalone/index.html release/Historiograph.html
(cd "$work" && zip -qr9 "$name.zip" "$name")
cp "$work/$name.zip" release/
echo "release/Historiograph.html and release/$name.zip are ready"
