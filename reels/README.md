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

## Reels en 3D (`gravedad/` y `oxigeno/`)

La serie "En este pueblo" usa Three.js y no comparte el dibujo de papel recortado. El motor está en `gravedad/src/motor.js` y sirve para todos los episodios: cada uno tiene su `guion.json`, sus planos (`src/escenas.js`) y su `musica.py`, que toma los instrumentos de `gravedad/instrumentos.py`. `src/gente.js` tiene los personajes, `src/mundo.js` los escenarios, `src/escenas.js` los planos y `src/efectos.js` los textos y partículas.

1. `npm install && npm run build` dentro de `gravedad/`.
2. Voces, con Qwen3-TTS (`pip install qwen-tts`, modelo `Qwen3-TTS-12Hz-1.7B-Base`, licencia Apache 2.0). `gravedad/voces/` tiene la muestra de cada personaje: son voces inventadas con el modelo VoiceDesign, no imitan a nadie. Para otro episodio se usan las mismas.
   - `MODELO=ruta python gravedad/actuar.py gravedad/guion.json gravedad/voces tomas 5` graba cinco tomas de cada frase.
   - `python gravedad/elegir.py gravedad/guion.json tomas WHISPER UTMOS` mide las tomas y elige la mejor. Con `"toma": "archivo.wav"` en el guion se manda a mano.
   - `python gravedad/narrar.py gravedad/guion.json grav tomas` las une. Después va `comun/transcribir.py grav`, como en los demás.
3. `python comun/tiempos.py grav_narr.json asr_grav.json gravedad/tiempos.json` y `python gravedad/extras.py gravedad/tiempos.json grav_narr.json grav_narr.wav`.
4. `node render.cjs plan` escribe `marcas.json` (momentos de cada golpe) y `python musica.py musica.wav tiempos.json marcas.json` pone la música y los efectos en esos momentos.
5. `bash mezcla.sh grav_narr.wav musica.wav final.wav tiempos.json` y `./render.sh final.wav salida/video.mp4`.

Para la parte 2 se compila con `npm run oxigeno` y se agrega `EPI=../oxigeno` antes de `node render.cjs`, `./render.sh` y `./hoja.sh`.

`./hoja.sh 1,5,9 hoja.jpg` arma una hoja de contacto para revisar cuadros. Fuente: Lilita One (OFL).

## Casting de voces
`casting/` hace un video con cada voz numerada para elegir: `guion.json` dice qué personaje habla, con qué muestra (`ref`) y qué frase; las muestras inventadas están en `casting/voces/` y las que ya usan los episodios en `gravedad/voces/`. Se arma igual que un episodio, con las dos carpetas de voces juntas, y se dibuja con `FPS=15 EPI=../casting ./render.sh ...`. Para usar una voz elegida, copiar su `.wav` y su `.txt` sobre los del personaje en `gravedad/voces/`.

### Segunda ronda
Las 23 voces de la primera ronda (Qwen3-TTS) quedaron descartadas. `casting/ronda2/` tiene ocho de otros programas, todas con la misma frase y sin video:

| Voz | Programa | Voz del programa |
|---|---|---|
| 1, 2, 3, 7 | ZONOS3-Mini (Apache 2.0) | Rodrigo, Lorenzo, Thiago, Ximena (semilla 1) |
| 4, 5 | ZONOS3-Mini (Apache 2.0) | inventadas por el modelo (semillas 3 y 7) |
| 6, 8 | Supertonic 3 (OpenRAIL-M) | M5, F3 |

`casting/zonos.py carpeta "texto" Rodrigo:1 -:3` vuelve a hacerlas (`RITMO=14` habla más rápido). La licencia de Supertonic pide avisar que el audio está hecho con IA.
