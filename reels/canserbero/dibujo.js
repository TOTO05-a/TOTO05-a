// Utilidades de dibujo: personajes, luces y texto. Todo es determinista: mismo t, mismo cuadro.
const W = 1080, H = 1920, OUT = '#1b1022';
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
function ink(fill, lw = 9, col = OUT) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); } }
function box(x, y, w, h, r, fill, lw = 9, col = OUT) { rr(x, y, w, h, r); ink(fill, lw, col); }
function ell(x, y, rx, ry, fill, lw = 9, rot = 0, col = OUT) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); ink(fill, lw, col); }
function poly(p, fill, lw = 9, closed = true, col = OUT) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (closed) c.closePath(); ink(fill, lw, col); }
function line(p, lw, col) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = lw; c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
function glow(x, y, r, col, a = 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; c.fillStyle = rad(x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
function limb(a, m, b, w, col, lw) {
  const go = () => { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); };
  c.lineCap = c.lineJoin = 'round'; go(); c.lineWidth = w + lw * 2; c.strokeStyle = OUT; c.stroke(); go(); c.lineWidth = w; c.strokeStyle = col; c.stroke();
}

// ---------- Personaje ----------
// o: x,y (pies), s, skin, hair, hairC, top, topC, pants, armL/armR [codo,mano], face, cap, back, blank...
function person(o) {
  if (o.alpha !== undefined && o.alpha < 1) { // se desvanece entero, sin que se transparenten las capas
    if (o.alpha <= 0) return; const p = c, L = person.capa ??= document.createElement('canvas'); if (L.width !== W) { L.width = W; L.height = H; }
    c = L.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(p.getTransform()); person({ ...o, alpha: undefined }); c = p;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= o.alpha; c.drawImage(L, 0, 0); c.restore(); return;
  }
  const s = o.s || 1, lw = (o.lw || 9) / s, hs = o.headS || 1, skin = o.skin || '#c68a60', hc = o.hairC || '#22151d';
  c.save(); c.globalAlpha *= o.alpha ?? 1; c.translate(o.x, o.y); c.rotate(o.rot || 0); c.scale(s * (o.flip ? -1 : 1), s);
  if (o.shadow !== false && !o.bust) { c.fillStyle = 'rgba(10,4,20,.35)'; c.beginPath(); c.ellipse(0, 2, 130, 20, 0, 0, TAU); c.fill(); }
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
  c.translate(0, kid);
  // pelo largo por detrás
  c.save(); c.translate(0, -535); c.scale(hs, hs); c.translate(0, 535);
  if (o.hair === 'largo' && !o.back) { c.beginPath(); c.moveTo(-118, -560); c.bezierCurveTo(-150, -420, -140, -360, -112, -335); c.lineTo(112, -335); c.bezierCurveTo(140, -360, 150, -420, 118, -560); c.closePath(); ink(hc, lw); }
  if (o.hood && !o.back) { c.beginPath(); c.moveTo(-150, -420); c.bezierCurveTo(-190, -600, -120, -705, 0, -708); c.bezierCurveTo(120, -705, 190, -600, 150, -420); c.closePath(); ink(shade(o.topC, -.25), lw); }
  c.restore();
  const arm = (sd, a) => { const A = a || [[sd * 112, -300], [sd * 100, -225]]; limb([sd * 70, -385], A[0], A[1], o.topKind === 'tee' ? 44 : 50, o.topKind === 'tee' ? skin : o.topC, lw); if (o.topKind === 'tee') limb([sd * 68, -388], [sd * 86, -370], [lerp(sd * 70, A[0][0], .55), lerp(-385, A[0][1], .55)], 56, o.topC, lw); c.beginPath(); c.arc(A[1][0], A[1][1], 27, 0, TAU); ink(skin, lw); };
  if (o.back) { arm(-1, o.armL); arm(1, o.armR); }
  // torso
  c.beginPath(); c.moveTo(-60, -432); c.quadraticCurveTo(-100, -424, -100, -370); c.lineTo(o.dress ? -112 : -84, o.dress ? -130 : -205); c.quadraticCurveTo(0, o.dress ? -112 : -188, o.dress ? 112 : 84, o.dress ? -130 : -205); c.lineTo(100, -370); c.quadraticCurveTo(100, -424, 60, -432); c.closePath(); ink(o.topC, lw);
  if (o.dress) { c.beginPath(); c.moveTo(-90, -268); c.lineTo(-112, -130); c.quadraticCurveTo(0, -112, 112, -130); c.lineTo(90, -268); c.closePath(); ink(o.dress, lw); }
  c.save(); c.globalAlpha *= .16; c.fillStyle = '#000'; c.beginPath(); c.moveTo(38, -430); c.quadraticCurveTo(98, -424, 98, -370); c.lineTo(82, -207); c.lineTo(48, -198); c.closePath(); c.fill(); c.restore();
  if (o.topKind === 'hoodie' && !o.back) { line([[-24, -420], [-27, -350]], 6, '#e9e2d6'); line([[24, -420], [27, -345]], 6, '#e9e2d6'); c.beginPath(); c.moveTo(-52, -206); c.lineTo(-38, -270); c.lineTo(38, -270); c.lineTo(52, -206); ink(null, lw * .7); }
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
  if (!o.back && !o.blank) face(o.face || {}, lw, skin, o);
  if (o.blank) smudge(o.blank, skin);
  if (!o.back) {
    if (o.hair === 'corto' && !o.cap && !o.hood) { c.beginPath(); c.moveTo(-110, -545); c.bezierCurveTo(-128, -690, 128, -690, 110, -545); c.lineTo(94, -580); c.bezierCurveTo(60, -612, -60, -612, -94, -580); c.closePath(); ink(hc, lw); }
    if (o.hair === 'largo') { c.beginPath(); c.moveTo(-116, -520); c.bezierCurveTo(-134, -700, 134, -700, 116, -520); c.bezierCurveTo(96, -560, 70, -604, 18, -616); c.bezierCurveTo(-20, -580, -80, -575, -116, -520); c.closePath(); ink(hc, lw); }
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
  line([[4, -500], [-6, -484], [5, -481]], 5, shade(skin, -.42));
  const m = f.mouth || 'recta', my = -457;
  if (o.goatee) { c.save(); c.fillStyle = '#22151d'; c.beginPath(); c.moveTo(-44, my + 2); c.quadraticCurveTo(-26, my - 25, 0, my - 18); c.quadraticCurveTo(26, my - 25, 44, my + 2); c.quadraticCurveTo(20, my - 11, 0, my - 9); c.quadraticCurveTo(-20, my - 11, -44, my + 2); c.fill(); c.beginPath(); c.moveTo(-25, -438); c.quadraticCurveTo(0, -450, 25, -438); c.quadraticCurveTo(18, -422, 0, -421); c.quadraticCurveTo(-18, -422, -25, -438); c.fill(); c.globalAlpha *= .75; c.lineWidth = 7; c.strokeStyle = '#22151d'; c.beginPath(); c.moveTo(-93, -492); c.quadraticCurveTo(-72, -432, -24, -426); c.moveTo(93, -492); c.quadraticCurveTo(72, -432, 24, -426); c.stroke(); c.restore(); }
  if (o.bigote) { c.beginPath(); c.moveTo(-40, my - 4); c.quadraticCurveTo(0, my - 34, 40, my - 4); c.quadraticCurveTo(0, my - 12, -40, my - 4); c.fillStyle = '#22151d'; c.fill(); }
  c.lineCap = 'round'; c.lineWidth = 6.5; c.strokeStyle = d; c.beginPath();
  if (m === 'recta') { c.moveTo(-20, my); c.lineTo(20, my); c.stroke(); }
  if (m === 'triste') { c.arc(0, my + 18, 24, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
  if (m === 'sonrisa') { c.arc(0, my - 16, 27, .35, Math.PI - .35); c.stroke(); }
  if (m === 'o') { c.ellipse(0, my, 13 + 5 * (f.open || .5), 7 + 15 * (f.open || .5), 0, 0, TAU); c.fillStyle = '#5a1522'; c.fill(); c.lineWidth = 5; c.stroke(); }
  if (f.tear) { const ty = lerp(y + 24, y + 92, f.tear); c.save(); c.globalAlpha *= 1 - f.tear * .5; c.beginPath(); c.moveTo(-52, ty - 16); c.quadraticCurveTo(-64, ty + 9, -52, ty + 11); c.quadraticCurveTo(-40, ty + 9, -52, ty - 16); c.fillStyle = '#9fdcff'; c.fill(); c.lineWidth = 3; c.stroke(); c.restore(); }
}

// ---------- Texto ----------
function txt(s, x, y, size, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); const k = o.k ?? 1; c.scale(k, k); c.globalAlpha *= o.a ?? 1;
  c.font = `${o.w || 400} ${size}px ${o.f || 'Anton'}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; if (o.ls) c.letterSpacing = o.ls + 'px';
  if (o.sh) { c.shadowColor = o.sh; c.shadowBlur = o.shb ?? 30; }
  if (o.out) { c.lineJoin = 'round'; c.lineWidth = o.out; c.strokeStyle = o.outC || OUT; c.strokeText(s, 0, 0); c.shadowBlur = 0; }
  c.fillStyle = o.c || '#fff'; c.fillText(s, 0, 0); c.restore();
}
const noise = (() => { const n = document.createElement('canvas'); n.width = n.height = 360; const x = n.getContext('2d'), d = x.createImageData(360, 360); for (let i = 0; i < d.data.length; i += 4) { const v = rnd(i * .37) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return n; })();
function finish(t, vig = .62) {
  c.fillStyle = rad(W / 2, H * .47, 520, 1230, [[0, 'rgba(8,2,18,0)'], [1, `rgba(8,2,18,${vig})`]]); c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = .055; c.globalCompositeOperation = 'overlay'; const f = Math.floor(t * 15), ox = rnd(f) * 360, oy = rnd(f + 9) * 360; for (let x = -ox; x < W; x += 360) for (let y = -oy; y < H; y += 360) c.drawImage(noise, x, y); c.restore();
}
