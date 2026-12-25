# Reels animados

Cada carpeta es un reel vertical (1080×1920, 30 fps) dibujado con código.

`comun/` tiene lo que comparten los episodios desde el 2: dibujo con estilo de papel recortado, montaje, sonidos y scripts. `canserbero/` conserva sus propias copias, tal como se publicó.

Pasos para un episodio nuevo (carpeta `EP/`), con el entorno de voz en la carpeta de trabajo (`model.onnx`, `voices-v1.0.bin`, `ws/`):

1. `EP/guion.json`: frases y pausas. Si una palabra se pronuncia distinto, va en `voz`.
2. `python comun/narrar.py em_alex 0.95 EP/guion.json pre`: narración con Kokoro (`pre_narr.wav` y `.json`).
3. `ffmpeg -i pre_narr.wav -ar 16000 -ac 1 n16_pre.wav` y `python comun/transcribir.py pre`: tiempos de cada palabra.
4. `python comun/tiempos.py pre_narr.json asr_pre.json EP/tiempos.json`.
5. `EP/escenas.js`: las escenas; `EP/musica.py musica.wav EP/tiempos.json`: música y efectos originales.
6. `bash comun/mezcla.sh pre_narr.wav musica.wav final.wav EP/tiempos.json`: mezcla a -14 LUFS.
7. `node comun/render.cjs EP video 0 N salida.mp4`: dibuja los cuadros (se puede partir en tramos); después se une con el audio en ffmpeg.

`node comun/render.cjs EP fotos 1,5,9 carpeta` saca cuadros sueltos para revisar. Los videos terminados quedan en `EP/salida/`, fuera de git.

Fuentes: Anton, Nunito y Caveat Brush (OFL), Permanent Marker (Apache 2.0).
