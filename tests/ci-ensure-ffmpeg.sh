#!/usr/bin/env bash
set -euo pipefail
# AMD64 manifest published in madbrolab/dian115 release notes.
# Docker verifies content-addressed layers; never fall back to a tag.
image='mwader/static-ffmpeg@sha256:1a986bde9516b0e57564395f9ad843db96ae8214b2704b190247c5ed85920bf6'
[[ "$(uname -s)" == Linux && "$(uname -m)" == x86_64 ]]
cache="${RUNNER_TEMP:?}/studio-ffmpeg-cache"
mkdir -p "$cache"
work=$(mktemp -d "$RUNNER_TEMP/studio-ffmpeg.XXXXXX")
cid=''
trap 'if [[ -n "$cid" ]]; then docker rm "$cid" >/dev/null || true; fi; rm -rf "$work"' EXIT
bin=$(mktemp -d "$RUNNER_TEMP/studio-ffmpeg-bin.XXXXXX")
# Pull by digest every time: Docker reuses verified local layers.
docker pull --platform linux/amd64 "$image"
[[ "$(docker image inspect --format '{{.Os}}/{{.Architecture}}' "$image")" == linux/amd64 ]]
cid=$(docker create --platform linux/amd64 "$image")
for tool in ffmpeg ffprobe; do
  docker cp "$cid:/$tool" "$work/$tool"
  digest=$(sha256sum "$work/$tool" | cut -d ' ' -f1)
  archive="$cache/$tool-$digest"
  if [[ -f "$archive" ]] && printf '%s  %s\n' "$digest" "$archive" | sha256sum --check --status; then
    echo "FFMPEG_CACHE_HIT_VERIFIED $tool"
  else
    echo "FFMPEG_CACHE_MISS $tool"
    cp "$work/$tool" "$work/$tool.cache"
    mv -f "$work/$tool.cache" "$archive"
  fi
  printf '%s  %s\n' "$digest" "$archive" | sha256sum --check
  install -m 0755 "$archive" "$bin/$tool"
  "$bin/$tool" -version > "$work/$tool-version.txt"
  cat "$work/$tool-version.txt"
  reported=''
  reported=$(awk 'NR == 1 {print $3}' "$work/$tool-version.txt")
  case "$reported" in
    6.1.1|n6.1.1|6.1.1-*|n6.1.1-*) ;;
    *) echo "::error::Unexpected $tool version: $reported (expected 6.1.1)" >&2; exit 1 ;;
  esac
done
"$bin/ffmpeg" -version
"$bin/ffprobe" -version
"$bin/ffmpeg" -v error -f lavfi -i color=c=blue:s=64x64:r=24 -f lavfi -i sine=frequency=440 -t 0.2 -c:v libx264 -pix_fmt yuv420p -c:a aac "$work/probe.mp4"
"$bin/ffprobe" -v error -select_streams v:0 -show_entries stream=codec_name -of csv=p=0 "$work/probe.mp4" | grep -x h264
"$bin/ffprobe" -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 "$work/probe.mp4" | grep -x aac
"$bin/ffmpeg" -v error -xerror -i "$work/probe.mp4" -f null -
printf '%s\n' "$bin" >> "${GITHUB_PATH:?}"
echo FFMPEG_DEPENDENCIES_READY
