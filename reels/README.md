# Reels animados

Cada carpeta es un reel vertical (1080×1920, 30 fps) dibujado con código.

1. `guion.json`: frases y pausas.
2. `narrar.py VOZ VELOCIDAD`: narración con Kokoro (voz `em_alex`, 0.95). Necesita `model.onnx` y `voices-v1.0.bin` en la carpeta de trabajo, y la ruta del guion dentro del script.
3. `transcribir.py VOZ`: tiempos de cada palabra con faster-whisper (modelo en `ws/`, audio a 16 kHz en `n16_VOZ.wav`).
4. `tiempos.py narr.json asr.json`: genera `tiempos.json`.
5. `musica.py musica.wav`: música y efectos originales.
6. `mezcla.sh voz.wav musica.wav final.wav`: mezcla a -14 LUFS.
7. `node render.cjs video 0 N salida.mp4`: dibuja los cuadros (se puede partir en tramos); después se une con el audio en ffmpeg.

`node render.cjs fotos 1,5,9 carpeta` saca cuadros sueltos para revisar. Los videos terminados quedan en `salida/`, fuera de git.

Fuentes: Anton, Nunito y Caveat Brush (OFL), Permanent Marker (Apache 2.0).
