#!/usr/bin/env bash
set -euo pipefail
# Published release asset digest from GitHub REST API; never use mutable latest.
version='6.1.1'
base='https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1'
[[ "$(uname -s)" == Linux && "$(uname -m)" == x86_64 ]]
cache="${RUNNER_TEMP:?}/studio-ffmpeg-cache"
mkdir -p "$cache"
work=$(mktemp -d "$RUNNER_TEMP/studio-ffmpeg.XXXXXX")
trap 'rm -rf "$work"' EXIT
bin=$(mktemp -d "$RUNNER_TEMP/studio-ffmpeg-bin.XXXXXX")
prepare() {
  local tool="$1" sha256="$2" archive="$cache/$1-linux-x64-$version.gz"
  if [[ -f "$archive" ]] && printf '%s  %s\n' "$sha256" "$archive" | sha256sum --check --status; then
    echo "FFMPEG_CACHE_HIT_VERIFIED $tool"
  else
    rm -f "$archive"
    echo "FFMPEG_CACHE_MISS $tool"
    curl --fail --silent --show-error --location --proto '=https' --proto-redir '=https' --connect-timeout 15 --max-time 120 --retry 2 --retry-delay 2 --retry-max-time 360 "$base/$tool-linux-x64.gz" -o "$work/$tool.gz"
    printf '%s  %s\n' "$sha256" "$work/$tool.gz" | sha256sum --check
    mv "$work/$tool.gz" "$archive"
  fi
  printf '%s  %s\n' "$sha256" "$archive" | sha256sum --check
  gzip -dc "$archive" > "$bin/$tool"
  chmod 0755 "$bin/$tool"
  "$bin/$tool" -version > "$work/$tool-version.txt"
  cat "$work/$tool-version.txt"
  local reported
  reported=$(awk 'NR == 1 {print $3}' "$work/$tool-version.txt")
  case "$reported" in
    6.1.1|n6.1.1|6.1.1-*|n6.1.1-*) ;;
    *) echo "::error::Unexpected $tool version: $reported (expected 6.1.1)" >&2; return 1 ;;
  esac
}
prepare ffmpeg bfe8a8fc511530457b528c48d77b5737527b504a3797a9bc4866aeca69c2dffa
prepare ffprobe 25d9b6ccb05e3d9de9e04e31e2506d8dd7f9f0418981965ac6df12e8d3afd067
"$bin/ffmpeg" -version
"$bin/ffprobe" -version
"$bin/ffmpeg" -v error -f lavfi -i color=c=blue:s=64x64:r=24 -f lavfi -i sine=frequency=440 -t 0.2 -c:v libx264 -pix_fmt yuv420p -c:a aac "$work/probe.mp4"
"$bin/ffprobe" -v error -select_streams v:0 -show_entries stream=codec_name -of csv=p=0 "$work/probe.mp4" | grep -x h264
"$bin/ffprobe" -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 "$work/probe.mp4" | grep -x aac
"$bin/ffmpeg" -v error -xerror -i "$work/probe.mp4" -f null -
printf '%s\n' "$bin" >> "${GITHUB_PATH:?}"
echo FFMPEG_DEPENDENCIES_READY
