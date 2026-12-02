#!/usr/bin/env bash
set -euo pipefail
# Published release asset digest from GitHub REST API; never use mutable latest.
version='ffmpeg-N-129419-gf45a79f629-linux64-gpl'
url="https://github.com/yt-dlp/FFmpeg-Builds/releases/download/autobuild-2026-12-01-04-42/$version.tar.xz"
sha256='faef0e50a3139266f578d07be1fe7938778ff24c00441e0e6a8f69c82d4b550c'
[[ "$(uname -s)" == Linux && "$(uname -m)" == x86_64 ]]
cache="${RUNNER_TEMP:?}/studio-ffmpeg-cache"
mkdir -p "$cache"
archive="$cache/$version.tar.xz"
check() { printf '%s  %s\n' "$sha256" "$1" | sha256sum --check --status; }
work=$(mktemp -d "$RUNNER_TEMP/studio-ffmpeg.XXXXXX")
trap 'rm -rf "$work"' EXIT
if [[ -f "$archive" ]] && check "$archive"; then
  echo FFMPEG_CACHE_HIT_VERIFIED
else
  rm -f "$archive"
  echo FFMPEG_CACHE_MISS
  curl --fail --silent --show-error --location --proto '=https' --proto-redir '=https' --connect-timeout 15 --max-time 120 --retry 2 --retry-delay 2 --retry-max-time 360 "$url" -o "$work/archive.tar.xz"
  check "$work/archive.tar.xz"
  mv "$work/archive.tar.xz" "$archive"
fi
check "$archive"
tar -xJf "$archive" -C "$work" --no-same-owner --no-same-permissions "$version/bin/ffmpeg" "$version/bin/ffprobe"
bin=$(mktemp -d "$RUNNER_TEMP/studio-ffmpeg-bin.XXXXXX")
install -m 0755 "$work/$version/bin/ffmpeg" "$work/$version/bin/ffprobe" "$bin/"
"$bin/ffmpeg" -version
"$bin/ffprobe" -version
"$bin/ffmpeg" -v error -f lavfi -i color=c=blue:s=64x64:r=24 -f lavfi -i sine=frequency=440 -t 0.2 -c:v libx264 -pix_fmt yuv420p -c:a aac "$work/probe.mp4"
"$bin/ffprobe" -v error -select_streams v:0 -show_entries stream=codec_name -of csv=p=0 "$work/probe.mp4" | grep -x h264
"$bin/ffprobe" -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 "$work/probe.mp4" | grep -x aac
"$bin/ffmpeg" -v error -xerror -i "$work/probe.mp4" -f null -
printf '%s\n' "$bin" >> "${GITHUB_PATH:?}"
echo FFMPEG_DEPENDENCIES_READY
