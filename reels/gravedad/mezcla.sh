#!/bin/bash
# mezcla.sh voz.wav musica.wav salida.wav tiempos.json : limpia las voces, baja la música cuando hablan y deja todo a -14 LUFS
set -e; T=$(python3 -c "import json;print(json.load(open('$4'))['total'])"); W=$(mktemp -d)
ffmpeg -v error -y -i "$1" -i "$2" -filter_complex "[0:a]highpass=f=80,equalizer=f=160:t=q:w=1:g=1.5,equalizer=f=420:t=q:w=1.2:g=-2,equalizer=f=3400:t=q:w=1:g=3,acompressor=threshold=-22dB:ratio=3:attack=5:release=110:makeup=7dB,alimiter=limit=.85,apad=whole_dur=$T,asplit=2[v][sc];[1:a][sc]sidechaincompress=threshold=.03:ratio=6:attack=10:release=240:makeup=1[m];[v]volume=1.3,aformat=channel_layouts=stereo[v2];[m]volume=.72[m2];[v2][m2]amix=inputs=2:normalize=0,atrim=0:$T[a]" -map "[a]" -ar 48000 $W/p.wav
J=$(ffmpeg -hide_banner -i $W/p.wav -af loudnorm=I=-14:TP=-1.2:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p'); g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i $W/p.wav -af "loudnorm=I=-14:TP=-1.2:LRA=9:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$3"; rm -r $W
