#!/usr/bin/env bash
# Pulls the Higgsfield media bundle (realistic photos + "chaos to system" film)
# into ./assets at build time. Skips the download if the files are already committed.
set -euo pipefail

URL="https://d2ol7oe51mr4n9.cloudfront.net/user_3MS5OuNCRoN6C4NdDQa0KdAgrpS/4316a48b-c4b1-4b3b-befb-84f4964ce5e8.zip"
SHA="17db843be194169a0b7e7889a5fe31433163fc4271914ec15fbc8e6f4c3963ea"

if [ -f assets/film/chaos-to-system.mp4 ] && [ -f assets/photos/speed-to-lead.jpg ]; then
  echo "Media already present, skipping download."
  exit 0
fi

tmp="$(mktemp -d)"
curl -fsSL "$URL" -o "$tmp/assets.zip"
echo "$SHA  $tmp/assets.zip" | sha256sum -c -
unzip -oq "$tmp/assets.zip" -d .
rm -rf "$tmp"
echo "Media installed:"
ls -R assets | head -40
