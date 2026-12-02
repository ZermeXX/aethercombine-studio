#!/usr/bin/env bash
set -euo pipefail
verify() {
  command -v ffmpeg >/dev/null && command -v ffprobe >/dev/null &&
  ffmpeg -v error -f lavfi -i color=c=blue:s=64x64:r=24 -f lavfi -i sine=frequency=440 -t 0.2 -c:v libx264 -pix_fmt yuv420p -c:a aac -f null - &&
  ffprobe -version >/dev/null
}
if ! verify; then
  for attempt in 1 2 3; do
    if sudo apt-get -o Acquire::Retries=3 -o Acquire::http::Timeout=30 -o Acquire::https::Timeout=30 update -qq &&
       sudo apt-get -o Acquire::Retries=3 -o Acquire::http::Timeout=30 -o Acquire::https::Timeout=30 install -y --no-install-recommends ffmpeg &&
       verify; then break; fi
    if [ "$attempt" = 3 ]; then exit 1; fi
    sleep "$((attempt * 5))"
  done
fi
verify
ffmpeg -version
echo FFMPEG_DEPENDENCIES_READY
