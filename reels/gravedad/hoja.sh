#!/bin/bash
# hoja.sh t1,t2,... salida.jpg [columnas] [escala] : hoja de contacto para revisar
D=$(mktemp -d); node "$(dirname "$0")/render.cjs" fotos "$1" "$D" "${4:-.3}" && ffmpeg -v error -y -framerate 1 -i "$D/%03d.jpg" -vf "tile=${3:-6}x$(( ($(ls $D | wc -l) + ${3:-6} - 1) / ${3:-6} )):padding=6" -frames:v 1 -q:v 3 "$2"; rm -r "$D"
