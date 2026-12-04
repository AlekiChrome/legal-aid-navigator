#!/usr/bin/env bash
# Turns one Brooklyn clip into the small landing-page files in public/hero/.
# Usage: npm run hero:encode -- path/to/clip.mp4 [start-second] [length-seconds]
# Needs ffmpeg (on a Mac: brew install ffmpeg).
set -euo pipefail
export SVT_LOG=1 # quiet the AV1 encoder

IN="${1:?Give the path to a video clip}"
START="${2:-0}"
LEN="${3:-12}"
OUT="public/hero"
mkdir -p "$OUT"

# Silent, 24 frames a second, a slight blur (the headline sits on top), no audio track.
TRIM=(-ss "$START" -t "$LEN" -i "$IN" -an -r 24)
LOOK="eq=saturation=0.9,gblur=sigma=0.6"

encode() { # name size-filter av1-crf h264-crf
  local name=$1 size=$2 av1=$3 h264=$4
  local vf="${size},${LOOK},format=yuv420p"
  ffmpeg -y -loglevel error "${TRIM[@]}" -vf "$vf" -c:v libsvtav1 -crf "$av1" -preset 8 -g 240 "$OUT/brooklyn-$name.webm"
  ffmpeg -y -loglevel error "${TRIM[@]}" -vf "$vf" -c:v libx264 -crf "$h264" -preset veryfast -profile:v main \
    -movflags +faststart "$OUT/brooklyn-$name.mp4"
  ffmpeg -y -loglevel error -ss "$START" -i "$IN" -frames:v 1 -vf "${size},${LOOK}" -q:v 5 \
    "$OUT/brooklyn-poster-$name.jpg"
}

# Desktop: wide, 1280 pixels across. Phones: cropped to a tall 3:4 frame from the middle, 540x720.
encode desktop "scale=1280:-2:flags=lanczos" 46 30
encode mobile "crop=trunc(ih*3/8)*2:ih,scale=540:720:flags=lanczos" 48 32

# Switch the landing page from the drawn scene to this footage.
perl -pi -e 's/export const HERO_FOOTAGE = false;/export const HERO_FOOTAGE = true;/' src/lib/media/heroVideo.ts

echo "Done. The landing page now uses this footage. Sizes:"
ls -lh "$OUT" | awk 'NR>1 {print "  " $5 "\t" $9}'
