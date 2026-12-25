#!/bin/bash
# render.sh audio.wav salida.mp4 : dibuja en 4 tramos a la vez, une y agrega el audio
# EPI=../oxigeno ./render.sh ... dibuja otro episodio
set -e; cd "$(dirname "$0")"; E=${EPI:-.}; T=$(python3 -c "import json;print(round(json.load(open('$E/tiempos.json'))['total']*${FPS:-30}))"); W=${TRAMOS:-$(mktemp -d)}; mkdir -p "$W"; N=4; : > $W/lista.txt
for i in $(seq 0 $((N-1))); do node render.cjs video $((T*i/N)) $((T*(i+1)/N)) $W/t$i.mp4 & echo "file '$W/t$i.mp4'" >> $W/lista.txt; done; wait
ffmpeg -v error -y -f concat -safe 0 -i $W/lista.txt -i "$1" -c:v libx264 -preset slow -crf 18 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -r 30 -c:a aac -b:a 256k -movflags +faststart -shortest "$2"; echo listo
