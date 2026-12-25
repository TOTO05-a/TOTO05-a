// node render.cjs EPISODIO fotos t1,t2,... carpeta   |   node render.cjs EPISODIO video desde hasta salida.mp4
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const FPS = 30, [ep, modo, a, b, salida] = process.argv.slice(2), DIR = path.resolve(ep);
(async () => {
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => { console.error('ERROR', e.message); process.exitCode = 1; });
  await p.goto('file://' + path.join(DIR, 'escena.html'));
  await p.evaluate(async () => { await Promise.all(["40px Anton", "900 40px Nunito", "40px 'Permanent Marker'", "40px 'Caveat Brush'"].map(f => document.fonts.load(f, 'ÁÉáéíóúñ¿A'))); });
  await p.evaluate(d => preparar(d), JSON.parse(fs.readFileSync(path.join(DIR, 'tiempos.json'))));
  const shot = (t, q) => p.evaluate(([t, q]) => { cuadro(t); return cv.toDataURL('image/jpeg', q).slice(23); }, [t, q]).then(s => Buffer.from(s, 'base64'));
  if (modo === 'plan') console.log(JSON.stringify(await p.evaluate(() => PLAN.map(p => [p.n, +p.a.toFixed(2), +(p.b - p.a).toFixed(2)]))));
  else if (modo === 'fotos') { fs.mkdirSync(b, { recursive: true }); let i = 0; for (const t of a.split(',').map(Number)) fs.writeFileSync(path.join(b, String(i++).padStart(3, '0') + '.jpg'), await shot(t, .9)); }
  else {
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', '-threads', '1', '-r', FPS, salida], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = +a; f < +b; f++) if (!ff.stdin.write(await shot(f / FPS, .95))) await new Promise(r => ff.stdin.once('drain', r));
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await br.close();
})();
