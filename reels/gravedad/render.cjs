// node render.cjs plan | portada salida.jpg [t] | fotos t1,t2,... carpeta | hoja t1,t2,... salida.jpg | video desde hasta salida.mp4
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const DIR = path.resolve(process.env.EPI ?? __dirname);   // EPI=../oxigeno dibuja otro episodio con el mismo motor
const FPS = +(process.env.FPS ?? 30),   // FPS=15 para borradores
   [modo, a, b, salida] = process.argv.slice(2);
(async () => {
  const br = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => { console.error('ERROR', e.message); process.exitCode = 1; }); p.on('console', m => m.type() === 'error' && console.error(m.text()));
  await p.goto('file://' + path.join(DIR, 'escena.html')); await p.waitForFunction(() => window.lista && window.preparar, null, { timeout: 90000 });
  const plan = await p.evaluate(d => preparar(d), JSON.parse(fs.readFileSync(path.join(DIR, 'tiempos.json'))));
  const shot = (t, q, e = 1, por = false) => p.evaluate(([t, q, e, por]) => { cuadro(t, por); let c = document.getElementById('cv'); if (e !== 1) { const k = document.createElement('canvas'); k.width = 1080 * e; k.height = 1920 * e; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, k.width, k.height); c = k; } return c.toDataURL('image/jpeg', q).slice(23); }, [t, q, e, por]).then(s => Buffer.from(s, 'base64'));
  if (modo === 'plan') { plan.forEach(q => console.log(q.join('\t'), (q[2] - q[1]).toFixed(2))); fs.writeFileSync(path.join(DIR, 'marcas.json'), JSON.stringify({ planos: Object.fromEntries(plan.map(q => [q[0], q[1]])), ...await p.evaluate(() => marcas) })); }
  else if (modo === 'portada') fs.writeFileSync(a, await shot(+(b ?? 0), .95, 1, true));
  else if (modo === 'fotos') { fs.mkdirSync(b, { recursive: true }); let i = 0; for (const t of a.split(',').map(Number)) fs.writeFileSync(path.join(b, String(i++).padStart(3, '0') + '.jpg'), await shot(t, .92, +(salida ?? 1))); }
  else {
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '13', '-pix_fmt', 'yuv420p', '-threads', '1', '-r', FPS, salida], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = +a; f < +b; f++) if (!ff.stdin.write(await shot(f / FPS, .95))) await new Promise(r => ff.stdin.once('drain', r));
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await br.close();
})();
