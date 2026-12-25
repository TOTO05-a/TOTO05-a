// Utilidades de dibujo: teatro de papel recortado. Todo es determinista: mismo t, mismo cuadro.
const W = 1080, H = 1920, OUT = '#3b2030', CREMA = '#fff4df';
let HALO = 0, CAPA = 0, TT = 0; // HALO: borde de papel en px · CAPA: dentro de un recorte · TT: tiempo del cuadro
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
let c = cv.getContext('2d');

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo = k => 1 - Math.pow(1 - clamp(k), 3);
const eio = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const back = k => { k = clamp(k); const s = 1.9; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TAU = Math.PI * 2;

const caches = {}, MG = 200;
function cache(key, fn, blur = 0) {
  if (!caches[key]) {
    const o = document.createElement('canvas'); o.width = W + MG * 2; o.height = H + MG * 2;
    const prev = c; c = o.getContext('2d'); c.translate(MG, MG); fn(); c = prev;
    if (blur) {
      const b = document.createElement('canvas'); b.width = o.width; b.height = o.height;
      const bc = b.getContext('2d'); bc.filter = `blur(${blur}px)`;
      bc.drawImage(o, 0, 0); caches[key] = b;
    } else caches[key] = o;
  }
  c.drawImage(caches[key], -MG, -MG);
}
function cam(zoom, x, y, rot, fn) {
  c.save(); c.translate(W / 2, H / 2); c.rotate(rot); c.scale(zoom, zoom); c.translate(-x, -y); fn(); c.restore();
}
function lin(x0, y0, x1, y1, st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, v]) => g.addColorStop(k, v)); return g; }
function rad(x, y, r0, r1, st) { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([k, v]) => g.addColorStop(k, v)); return g; }
function fillAll(f) { c.fillStyle = f; c.fillRect(-W, -H, W * 3, H * 3); }
function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
const bordes = new Map();
function borde(f) { // el contorno es el mismo color, más oscuro
  if (typeof f !== 'string') return OUT; if (bordes.has(f)) return bordes.get(f); let v = null;
  if (/^#[0-9a-f]{6}$/i.test(f)) { const n = parseInt(f.slice(1), 16); v = [n >> 16, n >> 8 & 255, n & 255]; } else if (f.startsWith('rgb(')) v = f.match(/\d+/g).map(Number);
  const r = v ? `rgb(${Math.round(v[0] * .56 + 14)},${Math.round(v[1] * .5 + 6)},${Math.round(v[2] * .54 + 14)})` : OUT; bordes.set(f, r); return r;
}
const px = () => { const m = c.getTransform(); return HALO / Math.hypot(m.a, m.b); };
function ink(fill, lw = 9, col = OUT) {
  c.lineJoin = c.lineCap = 'round';
  if (HALO) { c.fillStyle = c.strokeStyle = CREMA; c.lineWidth = lw * .6 + px() * 2; if (fill) c.fill(); c.stroke(); return; }
  if (fill) { const sh = !CAPA && lw >= 7; if (sh) { c.shadowColor = 'rgba(35,8,28,.42)'; c.shadowBlur = 13; c.shadowOffsetX = 3; c.shadowOffsetY = 8; } c.fillStyle = fill; c.fill(); if (sh) { c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetX = c.shadowOffsetY = 0; } }
  if (lw) { c.lineWidth = lw * .6; c.strokeStyle = col === OUT && fill ? borde(fill) : col; c.stroke(); }
}
// Dibuja fn como una pieza recortada: borde crema alrededor de toda la silueta y sombra sobre el fondo.
const capas = {};
function recorte(fn, { hal = 9, alpha = 1, vibra = 0, cx = 0, cy = 0, sombra = 1 } = {}) {
  if (CAPA) return fn(); if (alpha <= 0) return;
  const p = c, k = p.canvas.width + 'x' + p.canvas.height, L = capas[k] ??= Object.assign(document.createElement('canvas'), { width: p.canvas.width, height: p.canvas.height });
  c = L.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, L.width, L.height); c.setTransform(p.getTransform()); CAPA = 1;
  if (vibra) { c.translate(cx, cy); c.rotate((rnd(Math.floor(TT * 9) + cx) - .5) * vibra); c.translate(-cx, -cy); }
  c.save(); HALO = hal; fn(); HALO = 0; c.restore(); c.save(); fn(); c.restore(); CAPA = 0; c = p;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= alpha; if (sombra) { c.shadowColor = 'rgba(30,6,26,.5)'; c.shadowBlur = 20; c.shadowOffsetX = 7; c.shadowOffsetY = 13; } c.drawImage(L, 0, 0); c.restore();
}
function box(x, y, w, h, r, fill, lw = 9, col = OUT) { rr(x, y, w, h, r); ink(fill, lw, col); }
function ell(x, y, rx, ry, fill, lw = 9, rot = 0, col = OUT) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); ink(fill, lw, col); }
function poly(p, fill, lw = 9, closed = true, col = OUT) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (closed) c.closePath(); ink(fill, lw, col); }
function line(p, lw, col) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = HALO ? lw + px() * 2 : lw; c.strokeStyle = HALO ? CREMA : col; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
function glow(x, y, r, col, a = 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; c.fillStyle = rad(x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
function limb(a, m, b, w, col, lw) {
  const go = () => { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); };
  c.lineCap = c.lineJoin = 'round'; go(); if (HALO) { c.lineWidth = w + lw + px() * 2; c.strokeStyle = CREMA; c.stroke(); return; }
  c.lineWidth = w + lw * 1.2; c.strokeStyle = borde(col); c.stroke(); go(); c.lineWidth = w; c.strokeStyle = col; c.stroke();
}

// ---------- Personaje ----------
// o: x,y (pies), s, skin, hair, hairC, top, topC, pants, armL/armR [codo,mano], face, cap, back, blank...
function person(o) {
  if (!CAPA) { if (o.shadow !== false && !o.bust) { c.save(); c.globalAlpha *= .35 * (o.alpha ?? 1); c.fillStyle = '#1a0818'; c.beginPath(); c.ellipse(o.x, o.y + 4, 135 * (o.s || 1), 20 * (o.s || 1), 0, 0, TAU); c.fill(); c.restore(); } return recorte(() => person({ ...o, alpha: 1 }), { alpha: o.alpha ?? 1, vibra: .011, cx: o.x, cy: o.y }); }
  const s = o.s || 1, lw = (o.lw || 9) / s, hs = o.headS || 1, skin = o.skin || '#c68a60', hc = o.hairC || '#22151d';
  c.save(); c.globalAlpha *= o.alpha ?? 1; c.translate(o.x, o.y); c.rotate(o.rot || 0); c.scale(s * (o.flip ? -1 : 1), s);
  const bob = o.bob || 0, leg = o.leg || 0, kid = o.kid ? 60 : 0;
  c.translate(0, bob);
  // piernas
  if (!o.bust) {
    if (o.sit) {
      limb([-36, -205], [-46, -185], [-50, -60 + leg], 58, o.pants, lw); limb([36, -205], [46, -185], [50, -60 - leg], 58, o.pants, lw);
      [-50, 50].forEach((x, i) => { c.beginPath(); c.ellipse(x, -38 + (i ? -leg : leg), 38, 24, 0, 0, TAU); ink(o.shoes || '#f2ece0', lw); });
    } else {
      limb([-36, -215 + kid], [-40, -120], [-42 - leg, -30 - bob], 58, o.pants, lw); limb([36, -215 + kid], [40, -120], [42 + leg, -30 - bob], 58, o.pants, lw);
      [[-48 - leg], [48 + leg]].forEach(([x]) => { c.beginPath(); c.ellipse(x, -18 - bob, 42, 22, 0, 0, TAU); ink(o.shoes || '#f2ece0', lw); });
    }
  }
  if (o.shorts) { [-1, 1].forEach(k => limb([k * 36, -212 + kid], [k * 40, -165], [k * 43, -122 - bob * .5], 72, o.shorts, lw)); }
  c.translate(0, kid);
  // pelo largo por detrás
  c.save(); c.translate(0, -535); c.scale(hs, hs); c.translate(0, 535);
  if (o.hair === 'largo' && !o.back) { c.beginPath(); c.moveTo(-118, -560); c.bezierCurveTo(-150, -420, -140, -360, -112, -335); c.lineTo(112, -335); c.bezierCurveTo(140, -360, 150, -420, 118, -560); c.closePath(); ink(hc, lw); }
  if (o.hood && !o.back) { c.beginPath(); c.moveTo(-150, -420); c.bezierCurveTo(-190, -600, -120, -705, 0, -708); c.bezierCurveTo(120, -705, 190, -600, 150, -420); c.closePath(); ink(shade(o.topC, -.25), lw); }
  c.restore();
  const arm = (sd, a) => { const A = a || [[sd * 112, -300], [sd * 100, -225]]; limb([sd * 70, -385], A[0], A[1], o.topKind === 'tee' ? 44 : 50, o.topKind === 'tee' ? skin : o.topC, lw); if (o.topKind === 'tee') limb([sd * 68, -388], [sd * 86, -370], [lerp(sd * 70, A[0][0], .55), lerp(-385, A[0][1], .55)], 56, o.topC, lw); c.beginPath(); c.arc(A[1][0], A[1][1], o.guante ? 48 : 27, 0, TAU); ink(o.guante || skin, lw); if (o.guante) { c.save(); c.globalAlpha *= .4; c.beginPath(); c.ellipse(A[1][0] - 14, A[1][1] - 18, 15, 8, -.6, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.restore(); } };
  if (o.back) { arm(-1, o.armL); arm(1, o.armR); }
  // torso
  c.beginPath(); c.moveTo(-60, -432); c.quadraticCurveTo(-100, -424, -100, -370); c.lineTo(o.dress ? -112 : -84, o.dress ? -130 : -205); c.quadraticCurveTo(0, o.dress ? -112 : -188, o.dress ? 112 : 84, o.dress ? -130 : -205); c.lineTo(100, -370); c.quadraticCurveTo(100, -424, 60, -432); c.closePath(); ink(o.topC, lw);
  if (o.dress) { c.beginPath(); c.moveTo(-90, -268); c.lineTo(-112, -130); c.quadraticCurveTo(0, -112, 112, -130); c.lineTo(90, -268); c.closePath(); ink(o.dress, lw); }
  c.save(); c.globalAlpha *= .16; c.fillStyle = '#000'; c.beginPath(); c.moveTo(38, -430); c.quadraticCurveTo(98, -424, 98, -370); c.lineTo(82, -207); c.lineTo(48, -198); c.closePath(); c.fill(); c.restore();
  if (o.topKind === 'hoodie' && !o.back) { line([[-24, -420], [-27, -350]], 6, '#e9e2d6'); line([[24, -420], [27, -345]], 6, '#e9e2d6'); c.beginPath(); c.moveTo(-52, -206); c.lineTo(-38, -270); c.lineTo(38, -270); c.lineTo(52, -206); ink(null, lw * .7); }
  if (o.saco && !o.back) { poly([[-34, -434], [34, -434], [0, -250]], o.camisa || '#fff6e4', lw * .7); poly([[-34, -434], [-62, -400], [-40, -372], [0, -236], [-8, -300]], shade(o.topC, .16), lw * .7); poly([[34, -434], [62, -400], [40, -372], [0, -236], [8, -300]], shade(o.topC, .16), lw * .7); }
  if (o.tirantes) { [-1, 1].forEach(k => { line([[k * 50, -424], [k * 46, -208]], 20, OUT); line([[k * 50, -424], [k * 46, -208]], 10, o.tirantes); }); }
  if (o.apron && !o.back) { box(-58, -385, 116, 190, 16, o.apron, lw * .8); line([[-52, -385], [-34, -430]], 7, o.apron); line([[52, -385], [34, -430]], 7, o.apron); }
  if (o.chain) { c.beginPath(); c.arc(0, -430, 46, .25, Math.PI - .25); c.lineWidth = 7; c.strokeStyle = '#e6b94d'; c.stroke(); }
  // cuello y cabeza
  if (!o.back) box(-26, -462, 52, 50, 16, shade(skin, -.14), lw * .8);
  if (o.topKind === 'hoodie' && !o.back && !o.hood) { c.beginPath(); c.ellipse(0, -424, 74, 24, 0, 0, Math.PI); ink(shade(o.topC, -.18), lw * .8); }
  if (!o.back) { arm(-1, o.armL); arm(1, o.armR); }
  c.translate(0, -535); c.rotate(o.tilt || 0); c.scale(hs, hs); c.translate(0, 535 + (o.headY || 0));
  head(o, lw / hs, skin, hc); c.restore();
}
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }

function head(o, lw, skin, hc) {
  if (!(o.hood)) [-1, 1].forEach(d => { c.beginPath(); c.ellipse(d * 107, -528, 21, 28, 0, 0, TAU); ink(shade(skin, -.08), lw); });
  c.beginPath(); c.moveTo(-106, -560); c.bezierCurveTo(-112, -470, -72, -424, 0, -424); c.bezierCurveTo(72, -424, 112, -470, 106, -560); c.bezierCurveTo(104, -672, -104, -672, -106, -560); c.closePath();
  ink(o.back ? hc : skin, lw);
  if (!o.back) { c.save(); c.clip(); c.globalAlpha *= .15; c.fillStyle = '#3a0f2a'; c.beginPath(); c.ellipse(96, -520, 62, 150, 0, 0, TAU); c.fill(); c.restore(); }
  if (o.back && !o.cap) { c.save(); c.globalAlpha *= .25; line([[-60, -470], [-40, -450], [0, -442], [40, -450], [60, -470]], 6, '#fff'); c.restore(); }
  if (!o.back && !o.blank && !HALO) face(o.face || {}, lw, skin, o);
  if (o.blank && !HALO) smudge(o.blank, skin);
  if (!o.back) {
    if (o.hair === 'corto' && !o.cap && !o.hood) { c.beginPath(); c.moveTo(-110, -545); c.bezierCurveTo(-128, -690, 128, -690, 110, -545); c.lineTo(94, -580); c.bezierCurveTo(60, -612, -60, -612, -94, -580); c.closePath(); ink(hc, lw); }
    if (o.hair === 'largo') { c.beginPath(); c.moveTo(-116, -520); c.bezierCurveTo(-134, -700, 134, -700, 116, -520); c.bezierCurveTo(96, -560, 70, -604, 18, -616); c.bezierCurveTo(-20, -580, -80, -575, -116, -520); c.closePath(); ink(hc, lw); }
    if (o.hair === 'raya') { c.beginPath(); c.moveTo(-113, -520); c.bezierCurveTo(-136, -640, -98, -700, -10, -692); c.bezierCurveTo(98, -704, 136, -640, 113, -520); c.bezierCurveTo(104, -566, 98, -590, 82, -604); c.bezierCurveTo(30, -600, -24, -610, -52, -630); c.bezierCurveTo(-62, -604, -88, -586, -98, -566); c.closePath(); ink(hc, lw); line([[-52, -634], [-40, -678]], 5, shade(hc, .3)); line([[4, -664], [70, -640]], 5, shade(hc, .3)); }
    if (o.hair === 'chongo') { c.beginPath(); c.arc(0, -690, 44, 0, TAU); ink(hc, lw); c.beginPath(); c.moveTo(-112, -535); c.bezierCurveTo(-128, -694, 128, -694, 112, -535); c.bezierCurveTo(88, -590, 50, -616, 0, -620); c.bezierCurveTo(-50, -616, -88, -590, -112, -535); c.closePath(); ink(hc, lw); }
    if (o.lentes) { [-1, 1].forEach(k => { c.beginPath(); c.arc(k * 45, -520, 35, 0, TAU); c.fillStyle = 'rgba(200,230,255,.18)'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#2a2030'; c.stroke(); }); line([[-11, -524], [11, -524]], 7, '#2a2030'); }
    if (o.cap) { box(-112, -575, 14, 40, 6, hc, 0); box(98, -575, 14, 40, 6, hc, 0); }
  }
  if (o.cap) {
    if (!o.back) c.translate(0, -17);
    c.beginPath(); c.moveTo(-114, -566); c.bezierCurveTo(-122, -712, 122, -712, 114, -566); c.quadraticCurveTo(0, -596, -114, -566); c.closePath(); ink(o.cap, lw);
    c.save(); c.globalAlpha *= .22; line([[0, -674], [0, -590]], 4, '#fff'); c.beginPath(); c.ellipse(-50, -640, 34, 12, -.6, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.restore();
    c.beginPath(); c.arc(0, -676, 9, 0, TAU); ink(o.cap, lw * .7);
    if (o.back) { c.beginPath(); c.arc(0, -566, 34, Math.PI, 0); c.closePath(); ink(hc, lw * .8); line([[-34, -568], [34, -568]], 12, o.brim || '#8e1f2d'); }
    else { c.beginPath(); c.moveTo(-108, -572); c.bezierCurveTo(-70, -612, 70, -612, 108, -572); c.bezierCurveTo(96, -540, -96, -540, -108, -572); c.closePath(); ink(o.brim || '#8e1f2d', lw); trident(0, -632, .55); }
  }
}
// Emblema propio: tres colmillos
function trident(x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#f1e6d2';[-26, 0, 26].forEach((d, i) => { const h = i === 1 ? 44 : 32; c.beginPath(); c.moveTo(d - 11, -18); c.lineTo(d + 11, -18); c.lineTo(d, h - 18); c.closePath(); c.fill(); }); c.restore(); }
function smudge(k, skin) { c.save(); c.translate(0, -515); c.globalAlpha *= .5 * k; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(Math.sin(i * 2.1) * 12, -34 + i * 13, 66 - Math.abs(i - 4) * 7, 9, .16 * Math.sin(i), .2, Math.PI * 1.3 + i); c.lineWidth = 9; c.strokeStyle = shade(skin, i % 2 ? -.28 : .2); c.stroke(); } c.restore(); }
function face(f, lw, skin, o) {
  const y = -522, L = f.look || [0, 0], bl = f.blink || 0, d = '#1a0f16';
  [-1, 1].forEach(k => {
    const x = k * 43;
    if (f.eyes === 'cerrados' || bl > .6) { c.beginPath(); c.arc(x, y - 6, 17, .25, Math.PI - .25); c.lineWidth = 7; c.strokeStyle = d; c.lineCap = 'round'; c.stroke(); }
    else {
      c.save(); c.beginPath(); c.ellipse(x, y, 19, 22, 0, 0, TAU); c.fillStyle = '#fffaf2'; c.fill(); c.clip();
      c.beginPath(); c.arc(x + L[0] * 7, y + L[1] * 7 + 1, 15, 0, TAU); c.fillStyle = d; c.fill(); c.beginPath(); c.arc(x + L[0] * 7 - 4, y + L[1] * 7 - 5, 4.5, 0, TAU); c.fillStyle = '#fff'; c.fill();
      if (f.eyes === 'serios' || f.eyes === 'tristes') { c.fillStyle = shade(skin, -.1); c.save(); c.translate(x, y - 12); c.rotate(f.eyes === 'tristes' ? k * .3 : k * -.06); c.fillRect(-34, -30, 68, f.eyes === 'tristes' ? 28 : 33); c.fillStyle = d; c.fillRect(-34, f.eyes === 'tristes' ? -4 : 1, 68, 6); c.restore(); }
      c.restore(); c.beginPath(); c.ellipse(x, y, 19, 22, 0, 0, TAU); c.lineWidth = 4.5; c.strokeStyle = d; c.stroke();
    }
    const by = y - 36, in_ = f.brow === 'triste' ? -9 : f.brow === 'serio' ? 8 : 0;
    line([[x - k * 20, by + in_], [x + k * 21, by - in_ * .5]], o.thinBrow ? 6 : 10, o.hairC || '#22151d');
  });
  if (o.adulto) [-1, 1].forEach(k => { c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = shade(skin, -.3); c.beginPath(); c.moveTo(k * 40, -492); c.quadraticCurveTo(k * 66, -474, k * 62, -450); c.stroke(); c.lineWidth = 3.5; c.beginPath(); c.moveTo(k * 70, -534); c.lineTo(k * 79, -540); c.moveTo(k * 71, -524); c.lineTo(k * 80, -522); c.stroke(); });
  if (o.pecas) [[-68, -484], [-54, -476], [-76, -472], [68, -484], [54, -476], [76, -472]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fillStyle = shade(skin, -.35); c.fill(); });
  if (o.rubor) [-1, 1].forEach(k => { c.save(); c.globalAlpha *= .35; c.beginPath(); c.ellipse(k * 72, -478, 20, 13, 0, 0, TAU); c.fillStyle = '#ff6b6b'; c.fill(); c.restore(); });
  line([[4, -500], [-6, -484], [5, -481]], 5, shade(skin, -.42));
  const m = f.mouth || 'recta', my = -457;
  if (o.goatee) { c.save(); c.fillStyle = '#22151d'; c.beginPath(); c.moveTo(-44, my + 2); c.quadraticCurveTo(-26, my - 25, 0, my - 18); c.quadraticCurveTo(26, my - 25, 44, my + 2); c.quadraticCurveTo(20, my - 11, 0, my - 9); c.quadraticCurveTo(-20, my - 11, -44, my + 2); c.fill(); c.beginPath(); c.moveTo(-25, -438); c.quadraticCurveTo(0, -450, 25, -438); c.quadraticCurveTo(18, -422, 0, -421); c.quadraticCurveTo(-18, -422, -25, -438); c.fill(); c.globalAlpha *= .75; c.lineWidth = 7; c.strokeStyle = '#22151d'; c.beginPath(); c.moveTo(-93, -492); c.quadraticCurveTo(-72, -432, -24, -426); c.moveTo(93, -492); c.quadraticCurveTo(72, -432, 24, -426); c.stroke(); c.restore(); }
  if (o.bigote) { c.beginPath(); c.moveTo(-40, my - 4); c.quadraticCurveTo(0, my - 34, 40, my - 4); c.quadraticCurveTo(0, my - 12, -40, my - 4); c.fillStyle = '#22151d'; c.fill(); }
  c.lineCap = 'round'; c.lineWidth = 6.5; c.strokeStyle = d; c.beginPath();
  if (m === 'recta') { c.moveTo(-20, my); c.lineTo(20, my); c.stroke(); }
  if (m === 'triste') { c.arc(0, my + 18, 24, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
  if (m === 'sonrisa') { c.arc(0, my - 16, 27, .35, Math.PI - .35); c.stroke(); }
  if (m === 'risa') { const q = f.open ?? 1; c.moveTo(-46, my - 14); c.quadraticCurveTo(0, my - 6, 46, my - 14); c.quadraticCurveTo(38, my + 14 + 18 * q, 0, my + 16 + 18 * q); c.quadraticCurveTo(-38, my + 14 + 18 * q, -46, my - 14); c.closePath(); c.fillStyle = '#6a1626'; c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-50, my - 18, 100, 17); c.fillStyle = '#e2606c'; c.beginPath(); c.ellipse(0, my + 24 + 14 * q, 24, 14, 0, 0, TAU); c.fill(); c.restore(); c.beginPath(); c.moveTo(-46, my - 14); c.quadraticCurveTo(0, my - 6, 46, my - 14); c.quadraticCurveTo(38, my + 14 + 18 * q, 0, my + 16 + 18 * q); c.quadraticCurveTo(-38, my + 14 + 18 * q, -46, my - 14); c.closePath(); c.lineWidth = 6; c.stroke(); }
  if (m === 'o') { c.ellipse(0, my, 13 + 5 * (f.open || .5), 7 + 15 * (f.open || .5), 0, 0, TAU); c.fillStyle = '#5a1522'; c.fill(); c.lineWidth = 5; c.stroke(); }
  if (f.tear) { const ty = lerp(y + 24, y + 92, f.tear); c.save(); c.globalAlpha *= 1 - f.tear * .5; c.beginPath(); c.moveTo(-52, ty - 16); c.quadraticCurveTo(-64, ty + 9, -52, ty + 11); c.quadraticCurveTo(-40, ty + 9, -52, ty - 16); c.fillStyle = '#9fdcff'; c.fill(); c.lineWidth = 3; c.stroke(); c.restore(); }
}

// ---------- Texto ----------
function txt(s, x, y, size, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); const k = o.k ?? 1; c.scale(k, k); c.globalAlpha *= o.a ?? 1;
  c.font = `${o.w || 400} ${size}px ${o.f || 'Anton'}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; if (o.ls) c.letterSpacing = o.ls + 'px';
  if (o.sh) { c.shadowColor = o.sh; c.shadowBlur = o.shb ?? 30; }
  if (o.out && !o.liso) { c.lineJoin = 'round'; c.lineWidth = o.out + Math.max(16, size * .13); c.strokeStyle = CREMA; c.save(); c.shadowColor = 'rgba(30,6,26,.55)'; c.shadowBlur = 18; c.shadowOffsetX = 6; c.shadowOffsetY = 12; c.strokeText(s, 0, 0); c.restore(); }
  if (o.out) { c.lineJoin = 'round'; c.lineWidth = o.out; c.strokeStyle = o.outC || OUT; c.strokeText(s, 0, 0); c.shadowBlur = 0; }
  c.fillStyle = o.c || '#fff'; c.fillText(s, 0, 0); c.restore();
}
// Etiqueta: tira de papel con texto oscuro.
function tira(s, x, y, size, o = {}) {
  const k = o.k ?? 1; if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(o.rot ?? -.012); c.scale(k, k); c.globalAlpha *= o.a ?? 1; c.font = `900 ${size}px Nunito`; const w = c.measureText(s).width / 2 + size * .42, h = size * .7, P = [], g = s.length + size;
  for (let i = 0; i <= 8; i++) P.push([w + (rnd(g + i) - .5) * 14, -h + i * h / 4]); for (let i = 8; i >= 0; i--) P.push([-w + (rnd(g + i + 30) - .5) * 14, -h + i * h / 4]);
  c.beginPath(); P.forEach(([X, Y], i) => i ? c.lineTo(X, Y) : c.moveTo(X, Y)); c.closePath(); c.save(); c.shadowColor = 'rgba(30,6,26,.6)'; c.shadowBlur = 18; c.shadowOffsetX = 5; c.shadowOffsetY = 11; c.fillStyle = o.bg || CREMA; c.fill(); c.restore();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.c || '#2f1426'; c.fillText(s, 0, size * .04); c.restore();
}
// Textura de papel: fibras y manchas suaves, igual en todos los cuadros.
const papel = (() => {
  const n = document.createElement('canvas'); n.width = W; n.height = H; const x = n.getContext('2d'), d = x.createImageData(W, H);
  const G = (e, s) => { const w = Math.ceil(W / e) + 2, h = Math.ceil(H / e) + 2, a = new Float32Array(w * h).map((_, i) => rnd(i * .731 + s)); return (px, py) => { const u = px / e, v = py / e, i = u | 0, j = v | 0, f = u - i, g = v - j; return (a[j * w + i] * (1 - f) + a[j * w + i + 1] * f) * (1 - g) + (a[(j + 1) * w + i] * (1 - f) + a[(j + 1) * w + i + 1] * f) * g; }; };
  const a = G(3, 1), b = G(11, 2), e = G(160, 3); let k = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = 214 + 20 * a(i, j) + 17 * b(i, j) + 16 * e(i, j) - (rnd(k * .13) > .985 ? 14 : 0); d.data[k++] = v + 2; d.data[k++] = v; d.data[k++] = v - 5; d.data[k++] = 255; }
  x.putImageData(d, 0, 0); for (let i = 0; i < 520; i++) { const X = rnd(i) * W, Y = rnd(i + 900) * H, r = rnd(i + 40) * TAU, l = 8 + rnd(i + 7) * 22; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(r) * l * .5 + 4, Y + Math.sin(r) * l * .5 - 4, X + Math.cos(r) * l, Y + Math.sin(r) * l); x.lineWidth = 1.3; x.strokeStyle = i % 2 ? 'rgba(255,255,255,.55)' : 'rgba(110,70,60,.22)'; x.stroke(); } return n;
})();
function finish(t, vig = .62) {
  c.fillStyle = rad(W / 2, H * .47, 560, 1260, [[0, 'rgba(30,6,24,0)'], [1, `rgba(30,6,24,${vig * .8})`]]); c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(papel, 0, 0); c.restore();
}
