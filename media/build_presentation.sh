#!/usr/bin/env bash
# Build media/presentation.mp4 and media/voiceover.mp3 from presentation_silent.mp4
# and per-scene narration clips (default: /home/miki/.tmp-grok/take/s1.mp3 … s8.mp3).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SILENT="${SILENT:-$ROOT/media/presentation_silent.mp4}"
# Voice variant: VOICE=mykola (default) or VOICE=michal; or set CLIPS_DIR explicitly.
VOICE="${VOICE:-mykola}"
CLIPS_DIR="${CLIPS_DIR:-$ROOT/media/vo_clips/$VOICE}"
OUT_VIDEO="$ROOT/media/presentation.mp4"
OUT_AUDIO="$ROOT/media/voiceover.mp3"
WORK="${WORK:-$(mktemp -d)}"
trap 'rm -rf "$WORK"' EXIT

# Verified scene boundaries (seconds) in presentation_silent.mp4
# s1 title 0–4 | s2 4–12 | s3 12–20 | s4 20–24 | s5 24–32 | s6 32–40 | s7 40–45 | s8 45–50
BOUNDARIES=(0 4 12 20 24 32 40 45 50)
SCENE_PAD=0.4
VOICE_LEAD=0.2
TAIL_AFTER_LAST=0.8
FADE_IN=0.3
FADE_OUT=0.6
FPS=30
CRF=20

clip_dur() {
  ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"
}

echo "== Clip durations (seconds) =="
DURS=()
for k in $(seq 1 8); do
  f="$CLIPS_DIR/s${k}.mp3"
  [[ -f "$f" ]] || { echo "Missing $f" >&2; exit 1; }
  d="$(clip_dur "$f")"
  DURS+=("$d")
  printf "  s%d: %s\n" "$k" "$d"
done

echo "== Scene target durations =="
SCENE_DURS=()
for k in $(seq 1 8); do
  start="${BOUNDARIES[$((k - 1))]}"
  end="${BOUNDARIES[$k]}"
  orig="$(awk "BEGIN {print $end - $start}")"
  need="$(awk "BEGIN {print ${DURS[$((k - 1))]} + $SCENE_PAD}")"
  target="$(awk "BEGIN {if ($orig > $need) print $orig; else print $need}")"
  if [[ "$k" -eq 8 ]]; then
    tail_need="$(awk "BEGIN {print ${DURS[$((k - 1))]} + $VOICE_LEAD + $TAIL_AFTER_LAST}")"
    target="$(awk "BEGIN {if ($target > $tail_need) print $target; else print $tail_need}")"
  fi
  # Ensure room for voice after scene lead
  voice_end="$(awk "BEGIN {print $VOICE_LEAD + ${DURS[$((k - 1))]}}")"
  target="$(awk "BEGIN {if ($target > $voice_end) print $target; else print $voice_end}")"
  SCENE_DURS+=("$target")
  pad_extra="$(awk "BEGIN {print $target - $orig}")"
  printf "  scene %d: orig=%ss -> target=%ss (+%ss)\n" "$k" "$orig" "$target" "$pad_extra"
done

TOTAL_DUR=0
for d in "${SCENE_DURS[@]}"; do
  TOTAL_DUR="$(awk "BEGIN {print $TOTAL_DUR + $d}")"
done
echo "  total video: ${TOTAL_DUR}s"
if awk "BEGIN {exit !($TOTAL_DUR > 62)}"; then
  echo "ERROR: total duration ${TOTAL_DUR}s exceeds 62s limit" >&2
  exit 1
fi

echo "== Per-scene video segments =="
CONCAT_LIST="$WORK/concat.txt"
: >"$CONCAT_LIST"
for k in $(seq 1 8); do
  start="${BOUNDARIES[$((k - 1))]}"
  end="${BOUNDARIES[$k]}"
  orig="$(awk "BEGIN {print $end - $start}")"
  target="${SCENE_DURS[$((k - 1))]}"
  extend="$(awk "BEGIN {print $target - $orig}")"
  seg="$WORK/scene_${k}.mp4"
  # Do not use output -t here: it would truncate tpad freeze frames.
  # fps must come before tpad or the pad frames are dropped.
  vf="trim=duration=${orig},setpts=PTS-STARTPTS,fps=${FPS}"
  if awk "BEGIN {exit !($extend > 0.001)}"; then
    vf="${vf},tpad=stop_mode=clone:stop_duration=${extend}"
  fi
  ffmpeg -y -hide_banner -loglevel error \
    -ss "$start" -i "$SILENT" \
    -vf "$vf" -an \
    -c:v libx264 -preset medium -crf "$CRF" -pix_fmt yuv420p \
    "$seg"
  echo "file '$seg'" >>"$CONCAT_LIST"
done

VIDEO_ONLY="$WORK/video_only.mp4"
ffmpeg -y -hide_banner -loglevel error -f concat -safe 0 -i "$CONCAT_LIST" \
  -c:v libx264 -preset medium -crf "$CRF" -pix_fmt yuv420p -r "$FPS" \
  "$VIDEO_ONLY"

echo "== Audio mix =="
# Cumulative scene starts for adelay (ms)
OFFSET=0
FILTER=""
INPUTS=()
for k in $(seq 1 8); do
  INPUTS+=(-i "$CLIPS_DIR/s${k}.mp3")
  delay_ms="$(awk "BEGIN {printf \"%.0f\", ($OFFSET + $VOICE_LEAD) * 1000}")"
  lbl="a${k}"
  fade_in=""
  if [[ "$k" -eq 1 ]]; then
    fade_in=",afade=t=in:st=0:d=$FADE_IN"
  fi
  idx=$((k - 1))
  FILTER+="[${idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,aresample=48000,adelay=${delay_ms}|${delay_ms}${fade_in}[${lbl}];"
  OFFSET="$(awk "BEGIN {print $OFFSET + ${SCENE_DURS[$((k - 1))]}}")"
done

MIX_LABELS=""
for k in $(seq 1 8); do
  MIX_LABELS+="[a${k}]"
done

RAW_MIX="$WORK/mix_raw.wav"
AUDIO_DUR="$(awk "BEGIN {print $OFFSET}")"
FADE_OUT_START="$(awk "BEGIN {if ($AUDIO_DUR - $FADE_OUT > 0) print $AUDIO_DUR - $FADE_OUT; else print 0}")"

ffmpeg -y -hide_banner -loglevel error \
  "${INPUTS[@]}" \
  -filter_complex "${FILTER}${MIX_LABELS}amix=inputs=8:duration=longest:normalize=0,apad=pad_dur=1[mix]" \
  -map "[mix]" -t "$AUDIO_DUR" "$RAW_MIX"

# Two-pass loudnorm
LN_STATS="$(ffmpeg -hide_banner -nostats -i "$RAW_MIX" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1)" || true
MEASURE="$(printf '%s\n' "$LN_STATS" | python3 -c "
import json, re, sys
text = sys.stdin.read()
m = re.search(r'\{[\s\S]*\}', text)
if not m:
    sys.exit(1)
j = json.loads(m.group(0))
print(j['input_i'], j['input_tp'], j['input_lra'], j['input_thresh'], j['target_offset'])
")"
[[ -n "$MEASURE" ]] || { echo "loudnorm measure failed" >&2; printf '%s\n' "$LN_STATS" >&2; exit 1; }
read -r INPUT_I INPUT_TP INPUT_LRA INPUT_THRESH TARGET_OFFSET <<<"$MEASURE"

NORM_WAV="$WORK/mix_norm.wav"
ffmpeg -y -hide_banner -loglevel error -i "$RAW_MIX" \
  -af "loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=${INPUT_I}:measured_TP=${INPUT_TP}:measured_LRA=${INPUT_LRA}:measured_thresh=${INPUT_THRESH}:offset=${TARGET_OFFSET}:linear=true,afade=t=out:st=${FADE_OUT_START}:d=${FADE_OUT}" \
  "$NORM_WAV"

ffmpeg -y -hide_banner -loglevel error -i "$NORM_WAV" \
  -codec:a libmp3lame -b:a 192k "$OUT_AUDIO"

ffmpeg -y -hide_banner -loglevel error -i "$VIDEO_ONLY" -i "$NORM_WAV" \
  -c:v libx264 -preset medium -crf "$CRF" -pix_fmt yuv420p -r "$FPS" \
  -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -movflags +faststart \
  -map 0:v:0 -map 1:a:0 \
  "$OUT_VIDEO"

echo "== Done =="
echo "  $OUT_VIDEO"
echo "  $OUT_AUDIO"