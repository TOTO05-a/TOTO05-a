// Personajes de bloques, diseño propio: articulaciones en codo y rodilla, y cara dibujada en cada cuadro.
import { THREE, caja, cil, esfera, grupo, mat, malla, geoCaja, tela, lim, mez, azar, S, C, PI } from './base.js';

function pintaCara(c, f) {
  const W = 256; c.clearRect(0, 0, W, W); const { ojos = 'normal', mx = 0, my = 0, ceja = 0, cy = 0, boca = 'sonrisa', abre = 0, rubor = 0, sudor = 0, arr = 0, cc = '#2a1a14', parp = 0, lag = 0, cor = 0 } = f;
  const ox = [74, 182], oy = 108; c.lineCap = c.lineJoin = 'round';
  if (rubor) { c.fillStyle = `rgba(255,70,80,${.42 * rubor})`; for (const x of [44, 212]) { c.beginPath(); c.ellipse(x, 160, 26, 17, 0, 0, 7); c.fill(); } }
  for (const i of [0, 1]) {
    const x = ox[i], s = i ? 1 : -1; let rx = 30, ry = 38, pr = 17;
    if (ojos === 'susto') { rx = 36; ry = 46; pr = 9; } if (ojos === 'grande') { rx = 36; ry = 45; pr = 24; }
    if (ojos === 'feliz' || ojos === 'cerrado' || (parp > .62 && ojos !== 'apretado')) { c.strokeStyle = '#171219'; c.lineWidth = 12; c.beginPath(); if (ojos === 'feliz') c.arc(x, oy + 12, 27, PI * 1.12, PI * 1.88); else c.arc(x, oy - 14, 27, PI * .15, PI * .85); c.stroke(); }
    else if (ojos === 'apretado') { c.strokeStyle = '#171219'; c.lineWidth = 12; c.beginPath(); c.moveTo(x - s * -26, oy - 20); c.lineTo(x - s * 20, oy + 2); c.lineTo(x - s * -26, oy + 24); c.stroke(); }
    else {
      const ab = ojos === 'aburrido' ? .5 : ojos === 'enojo' ? .74 : 1; c.save(); c.beginPath(); c.ellipse(x, oy, rx, ry, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.clip();
      c.fillStyle = '#171219'; c.beginPath(); c.ellipse(x + mx * (rx - pr * .7), oy + my * (ry - pr), pr, pr * 1.18, 0, 0, 7); c.fill();
      if (ojos !== 'susto') { c.fillStyle = '#fff'; c.beginPath(); c.arc(x + mx * (rx - pr * .7) + pr * .34, oy + my * (ry - pr) - pr * .45, pr * .34, 0, 7); c.fill(); }
      if (cor) { c.fillStyle = '#ffc21a'; c.font = '62px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', x, oy + 3); }
      const cub = Math.max(parp, 1 - ab); if (cub > 0) { c.fillStyle = f.parpado; c.fillRect(x - 50, oy - ry - 4, 100, (ry * 2 + 8) * cub); c.fillStyle = '#171219'; c.fillRect(x - 50, oy - ry - 6 + (ry * 2 + 8) * cub, 100, 9); }
      c.restore(); c.strokeStyle = '#171219'; c.lineWidth = 5; c.beginPath(); c.ellipse(x, oy, rx, ry, 0, 0, 7); c.stroke();
    }
    if (arr) { c.strokeStyle = 'rgba(90,40,20,.35)'; c.lineWidth = 5; for (const k of [0, 1]) { c.beginPath(); c.arc(x + s * 30, 118 + k * 13, 14, s > 0 ? -.5 : PI - .5, s > 0 ? .5 : PI + .5); c.stroke(); } }
    c.save(); c.translate(x, 52 - cy * 20); c.rotate(s * -ceja * .5); c.strokeStyle = cc; c.lineWidth = 15; c.beginPath(); c.moveTo(-27, 4); c.quadraticCurveTo(0, -7, 27, 4); c.stroke(); c.restore();
  }
  c.strokeStyle = '#171219'; c.lineWidth = 9; const bx = 128, by = 190; c.beginPath();
  const llena = (w, h, dientes = true, len = true) => { c.save(); c.beginPath(); c.moveTo(bx - w, by - 8); c.quadraticCurveTo(bx, by - 16, bx + w, by - 8); c.quadraticCurveTo(bx + w * .9, by + h, bx, by + h); c.quadraticCurveTo(bx - w * .9, by + h, bx - w, by - 8); c.closePath(); c.fillStyle = '#6b1626'; c.fill(); c.clip(); if (len) { c.fillStyle = '#ff6d7d'; c.beginPath(); c.ellipse(bx, by + h + 4, w * .62, h * .5, 0, 0, 7); c.fill(); } if (dientes) { c.fillStyle = '#fff'; c.fillRect(bx - w, by - 22, w * 2, 12 + Math.min(12, h * .28)); } c.restore(); c.stroke(); };
  if (boca === 'habla') { abre > .08 ? llena(26 + 10 * abre, 8 + 40 * abre) : (c.arc(bx, by - 14, 28, .6, PI - .6), c.stroke()); }
  else if (boca === 'sonrisa') { c.arc(bx, by - 26, 40, .45, PI - .45); c.stroke(); }
  else if (boca === 'risa') llena(46, 44);
  else if (boca === 'grito') { c.ellipse(bx, by + 8, 30, 22 + 26 * lim(abre || 1), 0, 0, 7); c.fillStyle = '#6b1626'; c.fill(); c.stroke(); c.save(); c.clip(); c.fillStyle = '#ff6d7d'; c.beginPath(); c.ellipse(bx, by + 48, 24, 20, 0, 0, 7); c.fill(); c.restore(); }
  else if (boca === 'plana') { c.moveTo(bx - 28, by); c.lineTo(bx + 28, by); c.stroke(); }
  else if (boca === 'triste') { c.arc(bx, by + 28, 34, PI + .5, -.5); c.stroke(); }
  else if (boca === 'o') { c.ellipse(bx, by + 2, 14, 18, 0, 0, 7); c.fillStyle = '#6b1626'; c.fill(); c.stroke(); }
  else if (boca === 'ondas') { for (let i = 0; i <= 24; i++) { const x = bx - 40 + i * 80 / 24, y = by + S(i * .85) * 7; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  else if (boca === 'dientes') { rect2(c, bx - 42, by - 16, 84, 34, 14, '#fff'); c.stroke(); c.lineWidth = 4; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(bx + i * 16, by - 14); c.lineTo(bx + i * 16, by + 16); c.stroke(); } c.beginPath(); c.moveTo(bx - 40, by + 1); c.lineTo(bx + 40, by + 1); c.stroke(); }
  else if (boca === 'cachetes') { c.lineWidth = 10; c.moveTo(bx - 9, by - 2); c.quadraticCurveTo(bx, by + 8, bx + 9, by - 2); c.stroke(); }
  else if (boca === 'lado') { c.moveTo(bx - 24, by + 4); c.quadraticCurveTo(bx + 10, by + 8, bx + 32, by - 14); c.stroke(); }
  if (sudor) { c.fillStyle = '#7fd4ff'; c.strokeStyle = '#2b87c4'; c.lineWidth = 4; const y = 40 + sudor * 70; c.beginPath(); c.moveTo(226, y - 24); c.quadraticCurveTo(246, y + 8, 226, y + 12); c.quadraticCurveTo(206, y + 8, 226, y - 24); c.fill(); c.stroke(); }
}
function rect2(c, x, y, w, h, r, f) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); }

const PELO = {
  beto(h, m) { caja(.86, .24, .84, m, 0, .36, -.01, h, .1); caja(.86, .5, .2, m, 0, .16, -.35, h, .08); for (const s of [-1, 1]) caja(.1, .34, .5, m, s * .4, .2, -.1, h, .05); [[-.26, .1, .3], [-.02, -.12, .34], [.24, .2, .28]].forEach(([x, r, z]) => { const q = caja(.3, .2, .18, m, x, .32, z + .06, h, .07); q.rotation.z = r; }); const c = caja(.14, .26, .14, m, .06, .54, 0, h, .05); c.rotation.z = -.4; const d = caja(.12, .2, .12, m, -.1, .53, -.05, h, .05); d.rotation.z = .35; },
  mono(h, m) { caja(.86, .22, .86, m, 0, .36, -.01, h, .1); caja(.86, .56, .2, m, 0, .14, -.36, h, .08); for (const s of [-1, 1]) caja(.1, .3, .6, m, s * .41, .22, -.06, h, .05); caja(.5, .12, .16, m, -.18, .34, .36, h, .06); caja(.4, .12, .16, m, .22, .34, .36, h, .06); esfera(.23, m, 0, .6, -.16, h); },
  cola(h, m) { caja(.86, .22, .86, m, 0, .36, -.01, h, .1); caja(.86, .5, .2, m, 0, .16, -.36, h, .08); caja(.6, .16, .16, m, .1, .32, .37, h, .07); const q = caja(.22, .7, .2, m, 0, 0, -.52, h, .1); q.rotation.x = .25; for (const s of [-1, 1]) caja(.1, .4, .4, m, s * .41, .16, -.14, h, .05); },
  coletas(h, m) { caja(.86, .22, .86, m, 0, .36, -.01, h, .1); caja(.86, .5, .2, m, 0, .16, -.36, h, .08); caja(.7, .14, .14, m, 0, .32, .37, h, .06); for (const s of [-1, 1]) { const q = caja(.22, .56, .22, m, s * .54, .12, -.05, h, .1); q.rotation.z = s * .35; caja(.14, .1, .14, '#ff4f9a', s * .46, .38, -.05, h, .04); } },
  corto(h, m) { caja(.84, .18, .84, m, 0, .36, -.01, h, .09); caja(.84, .36, .16, m, 0, .24, -.36, h, .07); caja(.7, .16, .14, m, .06, .34, .37, h, .06); for (const s of [-1, 1]) caja(.08, .24, .5, m, s * .4, .26, -.1, h, .04); },
  calvo(h, m) { for (const s of [-1, 1]) caja(.12, .3, .5, m, s * .41, .04, -.12, h, .05); caja(.84, .3, .14, m, 0, .04, -.37, h, .06); },
  peinado(h, m) { for (const s of [-1, 1]) caja(.12, .36, .6, m, s * .41, .12, -.06, h, .05); caja(.84, .44, .14, m, 0, .12, -.37, h, .06); for (let i = 0; i < 4; i++) { const q = caja(.72, .04, .1, m, 0, .4, -.24 + i * .16, h, .02); q.rotation.z = .05; } },
  rizos(h, m) { for (let i = 0; i < 26; i++) { const a = i * 2.4, y = i / 26; const r = .46 * Math.sqrt(1 - y * y * .8); esfera(.17, m, C(a) * r, .16 + y * .4, S(a) * r * .95 - .08, h, 10); } },
  nada() { }
};
const EXTRA = {
  paja(p) { const g = grupo(p.cab, 0, .72, 0); cil(.72, .74, .06, '#eccb6b', 0, 0, 0, g, 24); cil(.36, .42, .34, '#eccb6b', 0, .18, 0, g, 20); cil(.425, .43, .1, '#c23b2e', 0, .08, 0, g, 20); p.sombrero = g; },
  copa(p) { const g = grupo(p.cab, 0, .76, 0); cil(.6, .6, .06, '#1d1b26', 0, 0, 0, g, 24); cil(.44, .4, .62, '#1d1b26', 0, .33, 0, g, 24); cil(.415, .41, .13, '#f4c430', 0, .1, 0, g, 24); p.sombrero = g; },
  lentes(p) { const g = grupo(p.cab, 0, .37, .41); for (const s of [-1, 1]) { const t = malla(new THREE.TorusGeometry(.135, .024, 8, 22), '#c8962c', s * .165, .04, 0, g); } caja(.07, .03, .03, '#c8962c', 0, .06, 0, g, .01); },
  oscuros(p) { const g = grupo(p.cab, 0, .42, .42); for (const s of [-1, 1]) caja(.28, .2, .05, mat('#15141c', { ru: .15 }), s * .165, 0, 0, g, .05); caja(.2, .05, .04, '#15141c', 0, .05, 0, g, .02); p.oscuros = g; },
  bigote(p, m) { for (const s of [-1, 1]) { const q = caja(.24, .11, .08, m, s * .11, .2, .42, p.cab, .05); q.rotation.z = -s * .22; } },
  delantal(p) { caja(.74, .66, .05, '#fff3dc', 0, .36, .285, p.tor, .05); caja(.3, .22, .05, '#ff9db1', 0, .32, .315, p.tor, .04); caja(1.04, .09, .56, '#ff9db1', 0, .66, 0, p.tor, .03); },
  falda(p, m) { const q = malla(new THREE.CylinderGeometry(.52, .74, .78, 4, 1), m, 0, -.27, 0, p.cadera); q.rotation.y = PI / 4; q.scale.z = .72; p.falda = q; },
  corbata(p) { caja(.14, .12, .06, '#d9382f', 0, .9, .27, p.tor, .03); caja(.17, .5, .05, '#d9382f', 0, .6, .27, p.tor, .04); },
  tirantes(p) { for (const s of [-1, 1]) caja(.1, 1.0, .54, '#7a4a25', s * .27, .5, 0, p.tor, .02); },
  raya(p) { caja(1.03, .2, .53, '#fff', 0, .56, 0, p.tor, .05); caja(1.03, .06, .535, '#ffd23f', 0, .56, 0, p.tor, .02); },
  capucha(p, m) { caja(.8, .2, .3, m, 0, .98, -.2, p.tor, .1); caja(.5, .24, .05, m, 0, .2, .26, p.tor, .05); for (const s of [-1, 1]) caja(.04, .26, .04, '#fff', s * .12, .8, .265, p.tor, .015); },
  banda(p) { const q = caja(.22, 1.3, .56, '#f4c430', 0, .5, 0, p.tor, .02); q.rotation.z = .72; q.scale.set(1, .98, 1); const r = caja(.08, 1.3, .57, '#2f7bd9', 0, .5, 0, p.tor, .02); r.rotation.z = .72; esfera(.11, '#f4c430', -.3, .28, .3, p.tor, 12); },
  saco(p) { caja(.28, .8, .04, '#fff', 0, .56, .255, p.tor, .02); caja(.1, .5, .05, '#a3262c', 0, .62, .27, p.tor, .02); },
  cadena(p) { const m = mat('#ffcb2e', { me: .7, ru: .25 }); for (let i = 0; i < 9; i++) { const a = PI * (i / 8); esfera(.055, m, C(a) * .26, .92 - S(a) * .3, .3, p.tor, 8); } caja(.2, .2, .06, m, 0, .56, .31, p.tor, .04); },
  gorra(p) { caja(.86, .26, .86, '#2f7bd9', 0, .74, -.01, p.cab, .11); caja(.62, .06, .36, '#2456a0', 0, .66, .52, p.cab, .03); },
};
export const TODOS = [];
export class Persona {
  constructor(o, esc) {
    this.o = o; const g = this.g = new THREE.Group(), z = o.ancho ?? 1; g.rotation.order = 'YXZ'; esc.add(g); this.piel = o.piel; this.mp = new THREE.MeshStandardMaterial({ color: o.piel, roughness: .5 }); this.c0 = new THREE.Color(o.piel);
    const P = this.mp, cam = mat(o.camisa), pan = mat(o.pantalon), zap = mat(o.zapato ?? '#2b2730'); this.lp = .98 * (o.pierna ?? 1); const L = this.lp;
    this.cuerpo = grupo(g); this.cadera = grupo(this.cuerpo, 0, L, 0); this.tor = grupo(this.cadera);
    caja(1.0 * z, 1.0, .5 * (o.fondo ?? 1), cam, 0, .5, 0, this.tor, .09); if (!o.vestido) caja(1.01 * z, .16, .51 * (o.fondo ?? 1), pan, 0, .07, 0, this.tor, .05);
    this.cab = grupo(this.tor, 0, 1.0, 0); caja(.32, .12, .32, P, 0, .02, 0, this.cab, .04); this.cabeza = caja(.82, .76, .78, P, 0, .39, 0, this.cab, .17); this.cabeza.geometry = geoCaja(.82, .76, .78, .17, 4);
    this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 256; this.cx = this.cv.getContext('2d'); this.tx = new THREE.CanvasTexture(this.cv); this.tx.colorSpace = THREE.SRGBColorSpace; this.tx.anisotropy = 4;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), new THREE.MeshStandardMaterial({ map: this.tx, transparent: true, roughness: .6 })); f.position.set(0, .37, .394); f.renderOrder = 1; f.receiveShadow = true; this.cab.add(f);
    this.cach = [-1, 1].map(s => { const q = esfera(.2, P, s * .3, .2, .3, this.cab, 14); q.visible = false; return q; });
    const h = grupo(this.cab, 0, .39, 0); PELO[o.pelo ?? 'corto'](h, mat(o.cp ?? '#3a2418'));
    this.br = {}; this.pi = {};
    for (const [k, s] of [['I', 1], ['D', -1]]) {
      const a = grupo(this.tor, s * (.5 * z + .2), .9, 0); caja(.36, .52, .38, cam, 0, -.18, 0, a, .09); const c = grupo(a, 0, -.42, 0); caja(.34, .34, .36, o.manga === 'corta' ? P : cam, 0, -.12, 0, c, .08); const m = caja(.35, .24, .37, P, 0, -.38, 0, c, .1); const mano = grupo(c, 0, -.46, .02); this.br[k] = { a, c, mano, s };
      const p = grupo(this.cadera, s * .25 * z, 0, 0); caja(.46 * z, L * .56, .46, o.vestido ? P : pan, 0, -L * .24, 0, p, .08); const r = grupo(p, 0, -L * .5, 0); caja(.45 * z, L * .42, .45, o.corto ? P : (o.vestido ? P : pan), 0, -L * .17, 0, r, .07); caja(.48 * z, .2, .62, zap, 0, -L * .5 + .1, .07, r, .08); this.pi[k] = { a: p, r };
    }
    for (const e of o.extra ?? []) { const [n, c] = e.split(':'); EXTRA[n](this, c && mat(c)); }
    this.id = TODOS.length; TODOS.push(this); this.k = ''; this.cero();
  }
  cero() { this.g.visible = false; this.g.position.set(0, 0, 0); this.g.rotation.set(0, 0, 0); this.g.scale.setScalar(this.o.talla ?? 1); this.cuerpo.position.set(0, 0, 0); this.cuerpo.rotation.set(0, 0, 0); this.cuerpo.scale.set(1, 1, 1); this.tor.rotation.set(0, 0, 0); this.tor.scale.set(1, 1, 1); this.cab.rotation.set(0, 0, 0); this.cab.scale.set(1, 1, 1); this.cadera.rotation.set(0, 0, 0); this.cach.forEach(c => c.visible = false); this.mp.color.copy(this.c0); this.brazos([.05, .1, .12], [.05, .1, .12]); this.piernas([0, 0], [0, 0]); if (this.sombrero) this.sombrero.visible = true; this.f = {}; }
  pon(x, y, z, ry = 0, rx = 0, rz = 0) { this.g.visible = true; this.g.position.set(x, y, z); this.g.rotation.set(rx, ry, rz); return this; }
  // brazo: [adelante, afuera, codo, giro]; pierna: [adelante, rodilla, afuera]
  brazos(i, d) { for (const [k, v] of [['I', i], ['D', d]]) if (v) { const b = this.br[k]; b.a.rotation.set(-v[0], (v[3] ?? 0) * -b.s, v[1] * b.s); b.c.rotation.set(-v[2], 0, 0); } return this; }
  piernas(i, d) { for (const [k, v] of [['I', i], ['D', d]]) if (v) { const p = this.pi[k], s = k === 'I' ? 1 : -1; p.a.rotation.set(-v[0], 0, (v[2] ?? 0) * s); p.r.rotation.set(v[1], 0, 0); } return this; }
  mira(rx = 0, ry = 0, rz = 0) { this.cab.rotation.set(rx, ry, rz); return this; }
  tronco(rx = 0, ry = 0, rz = 0) { this.tor.rotation.set(rx, ry, rz); return this; }
  cara(f) { Object.assign(this.f, f); return this; }
  tono(color, k) { this.mp.color.copy(this.c0).lerp(new THREE.Color(color), k); return this; }
  camina(ph, amp = .55, br = 1) { const a = S(ph) * amp; this.piernas([a, Math.max(0, -C(ph)) * amp * 1.3 + .06], [-a, Math.max(0, C(ph)) * amp * 1.3 + .06]); if (br) this.brazos([-a * .9 * br, .08, .35], [a * .9 * br, .08, .35]); this.cuerpo.position.y = Math.abs(C(ph)) * .07 * amp / .55 - .03; this.tor.rotation.y = -a * .16; this.tor.rotation.z = S(ph) * .025; return this; }
  flota(t, q = 0) { this.brazos([.35 + .25 * S(t * 2.3 + q), 1.15 + .25 * S(t * 2.9 + q), .35], [.35 + .25 * S(t * 2.6 + q + 2), 1.15 + .25 * S(t * 2.7 + q + 1), .35]); this.piernas([.25 + .3 * S(t * 2.1 + q), .5 + .3 * S(t * 2.5 + q)], [-.05 + .3 * S(t * 2.2 + q + 2), .6 + .3 * S(t * 2.4 + q + 1.4)]); return this; }
  cae(t, q = 0) { this.brazos([.2, 2.3 + .5 * S(t * 19 + q), .3], [.2, 2.3 + .5 * S(t * 21 + q + 2), .3]); this.piernas([.5 * S(t * 17 + q), .6 + .4 * S(t * 15 + q)], [-.5 * S(t * 17 + q), .6 - .4 * S(t * 15 + q)]); return this; }
  baila(t, e = 0, bpm = 120) {
    const w = t * bpm / 60 * PI, s = S(w), c2 = Math.abs(S(w)); e = e % 5; this.cuerpo.position.y = -.05 + c2 * .13; this.tor.rotation.z = s * .1;
    if (e === 0) { this.brazos([.2, 2.5 + s * .3, .3], [.2, 2.5 - s * .3, .3]); this.piernas([.2 + s * .35, .5 - .3 * s], [.2 - s * .35, .5 + .3 * s]); }
    if (e === 1) { this.brazos([1.2 + s * .5, .3, 1.3], [1.2 - s * .5, .3, 1.3]); this.piernas([s * .4, .3], [-s * .4, .3]); this.tor.rotation.y = s * .4; }
    if (e === 2) { this.brazos([.1, .5, 1.9], [.3, 2.7 + s * .3, .2]); this.piernas([.1, .15, .15 + .1 * s], [.5 + .4 * s, .9, .1]); }
    if (e === 3) { this.brazos([1.5, .9 + s * .5, .5 + c2], [1.5, .9 - s * .5, .5 + c2]); this.piernas([.3 * s, .4, .12], [-.3 * s, .4, .12]); this.tor.rotation.x = .12; }
    if (e === 4) { this.brazos([2.6 + s * .4, .3, .3], [2.6 - s * .4, .3, .3]); this.cuerpo.position.y = Math.max(0, S(w * 1)) * .45; this.piernas([.3, .7 * c2], [.3, .7 * c2]); }
    this.cab.rotation.z = -s * .12; return this;
  }
  infla(k) { this.cach.forEach((c, i) => { c.visible = k > .02; c.scale.setScalar(.3 + k * 1.02); }); this.cab.scale.set(1 + k * .1, 1 + k * .03, 1 + k * .06); return this; }
  listo(t) { if (!this.g.visible) return; const f = { ...this.f, parpado: '#' + this.mp.color.clone().multiplyScalar(.8).getHexString(), cc: this.o.cc ?? this.o.cp, arr: this.o.arrugas ?? 0 }; if (f.parp === undefined) { const q = (t + azar(this.id + 3) * 3) % (2.6 + azar(this.id) * 1.4); f.parp = q < .13 && (f.ojos ?? 'normal') !== 'susto' ? S(q / .13 * PI) : 0; } for (const k in f) if (typeof f[k] === 'number') f[k] = Math.round(f[k] * 40) / 40; const s = JSON.stringify(f); if (s !== this.k) { this.k = s; pintaCara(this.cx, f); this.tx.needsUpdate = true; } }
  mano(k, v = new THREE.Vector3()) { this.g.updateWorldMatrix(true, true); return this.br[k].mano.getWorldPosition(v); }
  punto(g, x = 0, y = 0, z = 0) { this.g.updateWorldMatrix(true, true); return this[g].localToWorld(new THREE.Vector3(x, y, z)); }
}
export function elenco(esc) {
  const N = o => new Persona(o, esc), E = {
    beto: N({ piel: '#d99a6c', camisa: '#e23b36', pantalon: '#2f62c9', zapato: '#fff', pelo: 'beto', cp: '#2c1a12', manga: 'corta', extra: ['raya'], talla: .92 }),
    abuela: N({ piel: '#d39a72', camisa: '#8f4fc0', pantalon: '#7a3fa8', zapato: '#ff7ea8', pelo: 'mono', cp: '#d9d8e2', cc: '#a9a7b5', vestido: 1, extra: ['falda:#8f4fc0', 'delantal', 'lentes'], talla: .84, pierna: .82, arrugas: 1 }),
    chepe: N({ piel: '#c98958', camisa: '#2fa862', pantalon: '#6b4a2f', zapato: '#3b2618', pelo: 'corto', cp: '#4a4038', extra: ['paja', 'bigote:#4a4038', 'tirantes'] }),
    facundo: N({ piel: '#e8b48c', camisa: '#fbf7ee', pantalon: '#fbf7ee', zapato: '#3a2418', pelo: 'calvo', cp: '#8a8078', ancho: 1.5, fondo: 1.7, extra: ['copa', 'bigote:#8a8078'], talla: 1.12, pierna: .8 }),
    ana: N({ piel: '#e6ad80', camisa: '#ffc933', pantalon: '#1f9e9a', zapato: '#fff', pelo: 'cola', cp: '#6b2f1a', manga: 'corta' }),
    oficina: N({ piel: '#efbf97', camisa: '#e9f1fb', pantalon: '#39415a', zapato: '#1d1b26', pelo: 'corto', cp: '#8a5a2b', extra: ['corbata'] }),
    nina: N({ piel: '#e0a273', camisa: '#ff7dbb', pantalon: '#ff4f9a', zapato: '#fff', pelo: 'coletas', cp: '#3b1f14', manga: 'corta', vestido: 1, extra: ['falda:#ff7dbb'], talla: .66, pierna: .8 }),
    mama: N({ piel: '#dba070', camisa: '#21a6c4', pantalon: '#f4efe2', zapato: '#c23b2e', pelo: 'cola', cp: '#231612', manga: 'corta' }),
    cajero: N({ piel: '#e9b991', camisa: '#7d8ba8', pantalon: '#39415a', pelo: 'calvo', cp: '#5e554d', extra: ['lentes', 'corbata'] }),
    alcalde: N({ piel: '#e2a77c', camisa: '#23233a', pantalon: '#23233a', zapato: '#15141c', pelo: 'peinado', cp: '#1c1514', ancho: 1.2, fondo: 1.3, extra: ['saco', 'bigote:#1c1514', 'banda'] }),
  };
  E.facundo.cadenaListo = EXTRA.cadena({ tor: grupo(E.facundo.tor, 0, 0, .16) });
  E.alcalde.tor.children.forEach(q => { if (q.position.z > .2) q.position.z += .085; });
  E.pasajero = N({ piel: '#e6ad80', camisa: '#5b7cff', pantalon: '#222', pelo: 'rizos', cp: '#a33a1f' }); E.pasajero.tor.children.forEach(q => { if (q !== E.pasajero.cab) q.visible = false; }); E.pasajero.cadera.children.forEach(q => { if (q !== E.pasajero.tor) q.visible = false; });
  const col = ['#ff6b4a', '#3fb8ff', '#ffd23f', '#7ed957', '#c774ff', '#ff8fc7', '#24c9a5', '#ff9f2e', '#5b7cff', '#f45866', '#a3e048', '#48d1e8'], pie = ['#f0c29b', '#c98958', '#a86b41', '#e6ad80', '#8a5534', '#d99a6c'], pel = ['corto', 'cola', 'rizos', 'coletas', 'calvo', 'mono', 'beto'], cp = ['#2c1a12', '#6b2f1a', '#d8a53a', '#1c1514', '#a33a1f', '#d9d8e2'];
  E.extras = [...Array(14)].map((_, i) => N({ piel: pie[i * 5 % 6], camisa: col[i % 12], pantalon: col[(i * 7 + 5) % 12], zapato: i % 2 ? '#fff' : '#2b2730', pelo: pel[i % 7], cp: cp[(i * 5 + 1) % 6], manga: i % 3 ? 'corta' : '', extra: i % 5 === 2 ? ['gorra'] : i % 5 === 3 ? ['oscuros'] : i % 6 === 4 ? ['bigote:#2c1a12'] : [], talla: .88 + azar(i) * .16 }));
  return E;
}
// Paloma: cuerpo gris, cuello tornasol y mirada vacía
export function paloma(esc) {
  const g = grupo(esc), c = grupo(g, 0, .34, 0); caja(.5, .46, .78, '#8d97ab', 0, .1, 0, c, .18); caja(.3, .12, .42, '#6b7488', 0, .14, -.5, c, .05); const p = grupo(c, 0, .26, .26); caja(.32, .36, .32, '#3f9c86', 0, .04, 0, p, .1); caja(.33, .14, .33, '#8b5fbf', 0, -.08, .005, p, .06);
  const h = grupo(p, 0, .24, .02); caja(.42, .4, .42, '#7a8499', 0, .14, .02, h, .13); for (const s of [-1, 1]) { const o = esfera(.105, mat('#ff9a2e', { ru: .25 }), s * .2, .2, .08, h, 14); o.scale.x = .55; const q = esfera(.05, mat('#111', { ru: .15 }), s * .25, .2, .09, h, 10); } const b = caja(.13, .1, .22, '#e8b23c', 0, .08, .3, h, .04); caja(.1, .07, .08, '#f3efe6', 0, .15, .23, h, .03);
  const al = [-1, 1].map(s => { const a = grupo(c, s * .25, .24, 0); caja(.08, .34, .66, '#79839a', s * .03, -.12, -.06, a, .04); caja(.085, .07, .5, '#4a5266', s * .035, -.2, -.1, a, .03); return a; }); const pt = [-1, 1].map(s => { const q = grupo(g, s * .11, .28, 0); caja(.05, .28, .05, '#e2603f', 0, -.14, 0, q, .01); caja(.13, .04, .18, '#e2603f', 0, -.27, .04, q, .01); return q; });
  return { g, c, p, h, al, pt, cero() { g.visible = false; pt.forEach(q => q.rotation.set(0, 0, 0)); g.rotation.set(0, 0, 0); g.scale.setScalar(1); c.rotation.set(0, 0, 0); p.rotation.set(0, 0, 0); h.rotation.set(0, 0, 0); p.position.set(0, .26, .26); al.forEach(a => { a.rotation.set(0, 0, 0); a.scale.set(1, 1, 1); }); }, pon(x, y, z, ry = 0) { g.visible = true; g.position.set(x, y, z); g.rotation.y = ry; return this; }, vuela(t) { const a = S(t * 34) * 1.0; al[0].rotation.z = -1.5 - a; al[1].rotation.z = 1.5 + a; al.forEach(q => q.scale.set(1, 2.1, 1)); } };
}
export function perro(esc) {
  const g = grupo(esc), m = '#d8a066', c = grupo(g, 0, .46, 0); caja(.4, .38, .8, m, 0, 0, 0, c, .12); const h = grupo(c, 0, .26, .42); caja(.5, .46, .44, m, 0, .12, 0, h, .13); caja(.24, .18, .2, '#f4e2c6', 0, .02, .28, h, .06); caja(.1, .08, .06, '#1b1518', 0, .09, .39, h, .02); const le = caja(.11, .16, .03, '#ff6d7d', 0, -.1, .34, h, .015);
  for (const s of [-1, 1]) { esfera(.075, mat('#15121a', { ru: .15 }), s * .15, .17, .2, h, 12); esfera(.024, mat('#fff', { em: '#fff' }), s * .14 + .02, .21, .265, h, 8); const o = caja(.2, .3, .07, m, s * .21, .42, -.02, h, .05); o.rotation.z = -s * .35; caja(.1, .17, .03, '#ffb7a8', s * .215, .41, .025, h, .02).rotation.z = -s * .35; }
  const pt = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const q = grupo(c, x * .13, -.14, z * .28); caja(.13, .34, .14, m, 0, -.15, 0, q, .04); return q; }), co = grupo(c, 0, .12, -.4); caja(.09, .36, .09, m, 0, .16, 0, co, .04); caja(.44, .09, .3, '#e23b36', 0, .09, .33, c, .03);
  return { g, c, h, pt, co, cero() { g.visible = false; g.rotation.set(0, 0, 0); h.rotation.set(0, 0, 0); c.rotation.set(0, 0, 0); c.position.y = .46; pt.forEach(p => p.rotation.set(0, 0, 0)); }, pon(x, y, z, ry = 0) { g.visible = true; g.position.set(x, y, z); g.rotation.y = ry; return this; }, vive(t) { co.rotation.z = S(t * 22) * .5; co.rotation.x = -.4; } };
}
