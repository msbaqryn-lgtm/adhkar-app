#!/usr/bin/env bash
# يحمّل تلاوات الآيات المستخدمة في التطبيق من everyayah.com إلى www/audio
RECS="Alafasy_128kbps Abdurrahmaan_As-Sudais_192kbps Saood_ash-Shuraym_128kbps"
RANGES="1 1 7;2 255 255;2 285 286;112 1 4;113 1 5;114 1 6;7 117 122;10 81 82;20 69 69;37 1 10;7 54 56;23 115 118;59 21 24;68 51 52"
cd "$(dirname "$0")/.."
for r in $RECS; do
  mkdir -p "www/audio/$r"
  IFS=';' read -ra RG <<< "$RANGES"
  for g in "${RG[@]}"; do
    read s a b <<< "$g"
    for ((i=a;i<=b;i++)); do
      f=$(printf "%03d%03d.mp3" "$s" "$i")
      [ -s "www/audio/$r/$f" ] || curl -fsSL --retry 3 -o "www/audio/$r/$f" "https://everyayah.com/data/$r/$f" || echo "FAILED $r/$f"
    done
  done
done
du -sh www/audio
