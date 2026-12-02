#!/bin/sh
# Re-export the installed web app icons from the approved Tich Rooms iOS artwork (macOS).
set -eu
web=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
source=$web/../mobile/assets/tich-rooms/icon.png
dest=$web/public/tich-rooms
work=$(mktemp -d "${TMPDIR:-/tmp}/tich-rooms-pwa.XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
trap 'exit 1' HUP INT TERM
mkdir -p "$dest"
for size in 192 512; do
  sips -z "$size" "$size" "$source" --out "$dest/icon-$size.png" >/dev/null
done
sips -z 180 180 "$source" --out "$dest/apple-touch-icon.png" >/dev/null
# Keep all of the artwork inside the icon mask's central 80% diameter safe circle.
sips -z 288 288 "$source" --out "$work/maskable.png" >/dev/null
sips -p 512 512 --padColor 101B46 "$work/maskable.png" --out "$dest/icon-maskable-512.png" >/dev/null
