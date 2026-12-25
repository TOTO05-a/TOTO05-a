// Escenas del reel. D = {frases:[{id,ini,fin}], palabras:[{w,ini,fin,id}], total}
let D, F = {};
const GOLD = '#ffd23f', RED = '#e0263c', NAVY = '#262b45';
const wt = (id, w) => { const p = D.palabras.find(p => p.id === id && p.n.startsWith(w)); return p ? p.ini : F[id].ini; };
const blink = t => { const k = (t + .7) % 3.1; return k < .13 ? 1 : 0; };
const talk = (t, on = true) => on ? .5 + .5 * Math.sin(t * 19) : 0;

const DAD = { skin: '#b97a52', hair: 'corto', topC: '#f3ead9', topKind: 'tee', apron: '#58a6c9', pants: '#4a4f6d', bigote: true };
const MOM = { skin: '#cf976d', hair: 'largo', hairC: '#2c1720', topC: '#e8b04a', topKind: 'tee', dress: '#7a3b8f', pants: '#cf976d', shoes: '#3a1d33', thinBrow: true };
const KID = { skin: '#c68a60', hair: 'corto', topC: '#3f86c4', topKind: 'tee', pants: '#3a3150', headS: 1.28, kid: true };
const BRO = { skin: '#b97d55', hair: 'corto', topC: '#c23a42', topKind: 'tee', pants: '#2d3350', cap: '#1d1b26' };
const HIM = { skin: '#c68a60', hair: 'corto', topC: NAVY, topKind: 'hoodie', pants: '#1f2233', cap: '#1d1b26' };

function stars(n, y1, a = 1) { for (let i = 0; i < n; i++) { c.globalAlpha = a * (.3 + .7 * rnd(i + 3)); c.fillStyle = '#fff'; c.beginPath(); c.arc(rnd(i) * W, rnd(i + 50) * y1, 1.5 + rnd(i + 90) * 2.6, 0, TAU); c.fill(); } c.globalAlpha = 1; }
function barrio(y0, rows, night, seed = 1) { // cerro de casitas
  const col = night ? ['#4d3358', '#5b3a55', '#3d3560', '#6a3f4c', '#374466'] : ['#e2725b', '#e9b44c', '#5fa8a0', '#d9834f', '#c65b6e', '#7a9cc6', '#ead2a8'];
  for (let r = 0; r < rows; r++) for (let i = -1; i < 9; i++) {
    const k = r * 17 + i + seed * 31, w = 128 + rnd(k) * 40, h = 118 + rnd(k + 5) * 60, x = i * 132 + (r % 2) * 62 - 20, y = y0 + r * 92 - Math.sin((x + 90) / W * Math.PI) * 120 * (1 - r / rows) - h * .3;
    box(x, y, w, h + 130, 4, col[Math.floor(rnd(k + 2) * col.length)], 6); box(x - 8, y - 12, w + 16, 20, 4, night ? '#2b1f3a' : '#8d4a3c', 5);
    const lit = rnd(k + 7) > .42;[0, 1].forEach(j => box(x + 20 + j * 56, y + 34, 34, 38, 4, night ? (lit || j ? '#ffc861' : '#1f1a33') : '#3c4f68', 5));
  }
}

// 0 · Abrir los ojos
function sOjos(t) {
  const sw = Math.sin(t * 1.7) * .035, z = 1.16 - t * .035;
  cam(z, W / 2, H / 2, sw * .5, () => {
    cache('techo', () => {
      fillAll(lin(0, 0, 0, H, [[0, '#2a2350'], [1, '#120c26']]));
      poly([[-200, -100], [1280, -100], [820, 700], [260, 700]], '#3b3266', 8); poly([[260, 700], [820, 700], [820, 1300], [260, 1300]], '#4a3f7a', 8);
      poly([[-200, -100], [260, 700], [260, 1300], [-200, 2050]], '#2c2550', 8); poly([[1280, -100], [820, 700], [820, 1300], [1280, 2050]], '#231d43', 8);
      c.save(); c.globalAlpha = .5; for (let i = 0; i < 6; i++) poly([[300 + i * 12, 760 + i * 74], [700 + i * 12, 720 + i * 74], [700 + i * 12, 752 + i * 74], [300 + i * 12, 792 + i * 74]], '#8fa4ff', 0); c.restore();
      line([[620, 840], [660, 900], [640, 960], [700, 1040]], 5, '#2c2550');
    }, 7);
    c.save(); c.translate(540, 560); c.rotate(sw * 3); line([[0, -300], [0, 300]], 9, OUT); poly([[-90, 390], [-46, 296], [46, 296], [90, 390]], '#c0453f', 9); const fl = Math.sin(t * 31) > -.7 ? 1 : .35; ell(0, 402, 38, 38, fl > .5 ? '#ffe9a8' : '#b98d55', 8); c.restore();
    glow(540, 960, 760, '#a8741c', .8 * fl);
  });
  finish(t, .5);
  // párpados: el primer cuadro ya deja ver algo
  const open = t < .55 ? lerp(.30, .46, eo(t / .55)) : t < .82 ? lerp(.46, .03, eio((t - .55) / .27)) : t < 1.5 ? lerp(.03, .72, eo((t - .82) / .68)) : t < 1.72 ? lerp(.72, .12, eio((t - 1.5) / .22)) : lerp(.12, 1.5, eo((t - 1.72) / .7));
  const h = open * H * .5; c.fillStyle = '#05020b';
  [-1, 1].forEach(d => { c.save(); c.shadowColor = '#05020b'; c.shadowBlur = 46; c.beginPath(); c.moveTo(-200, H / 2 + d * H * 1.2); c.lineTo(-200, H / 2 + d * h * .1); c.quadraticCurveTo(W / 2, H / 2 + d * h * 1.95, W + 200, H / 2 + d * h * .1); c.lineTo(W + 200, H / 2 + d * H * 1.2); c.closePath(); c.fill(); c.restore(); });
  const a = 1 - seg(t, 2.1, 2.5); txt('ADIVINA', 540, 300, 100, { c: '#fff', a, ls: 6, sh: '#000' }); txt('QUIÉN ERES', 540, 480, 190, { c: GOLD, a, k: 1 + .02 * Math.sin(t * 5), sh: '#000' }); txt('6 pistas', 540, 616, 62, { f: 'Nunito', w: 900, a, c: '#fff', sh: '#000' });
}

// Baño con espejo. mode: 0 sin cara, 1 pregunta, 2 cara revelada
function espejo(t, T, mode, wipe = 0) {
  const fl = mode === 2 ? 1 : (Math.sin(t * 23) > -.86 ? 1 : .55), z = 1 + .07 * eio(t / T) + (mode === 2 ? .05 * (1 - eo(t / .35)) : 0), sh = mode === 2 ? 22 * Math.exp(-t * 6) : 0;
  cam(z, 540 + Math.sin(t * 70) * sh, 960 + Math.cos(t * 61) * sh, 0, () => {
    cache('bano', () => {
      fillAll('#27485a'); for (let y = 0; y < 15; y++) for (let x = -1; x < 9; x++) box(x * 142, y * 142 - 40, 134, 134, 8, (x * 7 + y * 3) % 11 === 0 ? '#2f586b' : '#2b4f62', 0);
      box(-60, 1590, 1200, 420, 30, '#d9e2df', 10); ell(540, 1640, 330, 66, '#a9bcbd', 9); box(505, 1500, 70, 120, 20, '#8a99a6', 9); box(480, 1490, 120, 40, 18, '#aab7c2', 9);
      box(850, 1690, 170, 70, 26, '#e8b7c4', 9); box(60, 1660, 90, 130, 18, '#6fb3c4', 9); box(84, 1630, 42, 36, 8, '#f2ece0', 8);
    });
    box(132, 236, 816, 1236, 60, '#5a3a35', 11);
    c.save(); rr(176, 280, 728, 1148, 36); c.clip();
    fillAll(mode === 2 ? lin(0, 280, 0, 1430, [[0, '#5a1326'], [1, '#170613']]) : lin(0, 280, 0, 1430, [[0, '#31506a'], [1, '#182338']]));
    if (mode === 2) for (let i = 0; i < 18; i++) { c.save(); c.translate(540, 760); c.rotate(i / 18 * TAU + t * .12); c.globalAlpha = .13; poly([[0, 0], [-80, -1300], [80, -1300]], '#ff5a4a', 0); c.restore(); }
    const br = Math.sin(t * 2.1) * 5;
    person({ ...HIM, bust: true, x: 540, y: 1950 + br, s: 2.12, lw: 11, hood: mode !== 2, cap: mode ? HIM.cap : null, blank: mode === 2 ? 0 : 1, goatee: mode === 2, chain: mode === 2, face: { eyes: 'serios', brow: 'serio', mouth: 'recta', blink: blink(t) } });
    if (mode !== 2) { c.fillStyle = 'rgba(190,222,235,.13)'; c.fillRect(0, 0, W, H); }
    // vapor
    const vap = mode === 2 ? 1 - wipe : 1; if (vap > 0) { c.save(); c.globalAlpha = .34 * vap; c.fillStyle = lin(0, 280, 0, 1430, [[0, '#dcefF6'.toLowerCase()], [.35, 'rgba(220,239,246,.12)'], [.7, 'rgba(220,239,246,.1)'], [1, '#dceff6']]); c.fillRect(0, 0, W, H); c.restore(); }
    c.save(); c.globalAlpha = .1; poly([[230, 280], [420, 280], [176, 900], [176, 480]], '#fff', 0); poly([[880, 860], [904, 900], [904, 1230], [640, 1428], [560, 1428]], '#fff', 0); c.restore();
    if (mode === 0) { const k = seg(t, .25, 1.5), s = 'NOMBRE: ______'; txt(s.slice(0, Math.ceil(s.length * k)), 226, 372, 64, { f: 'Permanent Marker', al: 'left', c: 'rgba(16,30,46,.85)' }); }
    c.restore();
    box(430, 176, 220, 44, 20, fl > .8 ? '#fff6d8' : '#a89a78', 9); glow(540, 240, 780, '#6b6a4a', .75 * fl);
    if (fl < .8) { c.fillStyle = 'rgba(5,3,16,.35)'; c.fillRect(-200, -200, 1500, 2400); }
  });
  finish(t, .58);
}

function papagayo(x, y, k, t, a, b) { // cometa venezolana
  c.save(); c.translate(x, y); c.scale(k, k); const cola = []; for (let i = 0; i < 16; i++) cola.push([Math.sin(t * 4 - i * .55) * i * 2.6 - i * 4, 78 + i * 15]); line(cola, 13, OUT); line(cola, 5, '#fff6e4');[4, 8, 12].forEach(i => { const [u, v] = cola[i]; poly([[u - 20, v - 11], [u, v], [u - 20, v + 11]], b, 5); poly([[u + 20, v - 11], [u, v], [u + 20, v + 11]], a, 5); });
  line([[0, 0], [150, 620]], 3, 'rgba(255,255,255,.55)'); c.rotate(Math.sin(t * 2) * .16); poly([[0, -92], [66, 0], [0, 88], [-66, 0]], a, 9); poly([[0, -92], [66, 0], [0, 0]], b, 6); poly([[0, 88], [-66, 0], [0, 0]], b, 6); c.restore();
}
// 1 · Caracas 1988
function sCaracas(t, T) {
  cam(1.04 + .13 * eio(t / T), 540, lerp(1040, 930, eo(t / T)), 0, () => {
    cache('ccs', () => { fillAll(lin(0, 0, 0, 1200, [[0, '#f0764f'], [.5, '#f9b25e'], [1, '#ffe2a0']])); ell(790, 560, 130, 130, '#fff0bd', 0); poly([[-250, 1100], [-60, 760], [170, 640], [330, 700], [520, 520], [700, 640], [860, 590], [1330, 900], [1330, 1200], [-250, 1200]], '#4f7d6b', 9); poly([[520, 520], [590, 566], [540, 660], [480, 700], [470, 560]], '#5f917b', 0); });
    c.save(); c.translate(-t * 8, 0); cache('ccs2', () => barrio(1050, 11, false)); c.restore();
    [[120, 330, 1], [640, 250, .8], [900, 420, .6]].forEach(([x, y, k], i) => { c.save(); c.translate(x + t * 14 * (i + 1), y); c.scale(k, k); c.fillStyle = 'rgba(255,248,228,.85)'; [[0, 0, 70], [70, -20, 56], [-70, 6, 48], [130, 8, 38]].forEach(([a, b, r]) => { c.beginPath(); c.ellipse(a, b, r, r * .6, 0, 0, TAU); c.fill(); }); c.restore(); });
    glow(790, 560, 700, '#a85a1c', .55);
    [[250, 860, 1, '#e0263c', '#ffd23f'], [820, 930, .8, '#58c1c4', '#fff6e4'], [560, 1010, .62, '#7a3b8f', '#ff8fa3']].forEach(([x, y, k, a, b], i) => papagayo(x + Math.sin(t * 1.6 + i * 2) * 46 + t * 14, y - t * 24 + Math.cos(t * 2.1 + i) * 26, k, t + i, a, b));
  });
  finish(t, .4); const at = wt('p1a', 'mil') - F.p1a.ini; if (t > at) txt('1988', 540, 560, 330, { k: lerp(.4, 1, back((t - at) / .35)), c: '#fff', out: 26, sh: 'rgba(60,10,20,.6)' });
}
function sPapa(t, T) {
  cam(1.04, 540, 960, 0, () => {
    cache('calle', () => { fillAll('#f7c777'); barrio(560, 5, false, 4); box(-100, 1120, 1300, 200, 0, '#d9a066', 9); box(-100, 1310, 1300, 700, 0, '#b98a72', 9); for (let i = 0; i < 6; i++) line([[i * 230 - 60, 1420], [i * 230 - 150, 1700]], 5, '#a17663'); }, 5);
    const x = lerp(-190, 300, eo(t / (T * 1.1))), st = Math.sin(t * 11) * 14;
    c.save(); c.translate(x + 390, 1510);
    c.save(); line([[40, -240], [40, -640]], 20, OUT); line([[40, -240], [40, -640]], 9, '#f2ece0'); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(40, -770); const a0 = -250 + i * 97, a1 = a0 + 97; c.quadraticCurveTo(a0 + 60, -720, a0, -600); c.quadraticCurveTo((a0 + a1) / 2, -565, a1, -600); c.quadraticCurveTo(a1 - 40, -720, 40, -770); ink(i % 2 ? '#fff6e4' : RED, 8); } c.restore();
    box(-170, -330, 430, 270, 26, '#fff6e4', 10); box(-170, -190, 430, 46, 0, '#58c1c4', 7); txt('HELADOS', 45, -258, 74, { c: RED }); box(-186, -356, 462, 44, 16, '#58c1c4', 9); line([[-170, -300], [-262, -330]], 24, OUT); line([[-170, -300], [-262, -330]], 11, '#8a99a6');
    [-90, 180].forEach(q => { ell(q, -34, 58, 58, '#33283b', 9); c.save(); c.translate(q, -34); c.rotate(x / 58); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 4); line([[-44, 0], [44, 0]], 6, '#b9b2c4'); } c.restore(); }); c.restore();
    person({ ...DAD, x, y: 1520, s: 1.12, leg: st, bob: Math.abs(st) * -.4, cap: '#fff6e4', brim: '#58c1c4', armR: [[120, -330], [118, -318]], armL: [[-120, -300], [-60, -262]], face: { eyes: 'x', mouth: 'sonrisa', blink: blink(t), look: [1, 0] } });
    const k = back(seg(t, .3, .65)); if (k > 0) { c.save(); c.translate(x + 560, 780 - t * 16); c.scale(k, k); c.rotate(Math.sin(t * 5) * .08); poly([[-44, 0], [44, 0], [0, 130]], '#dd9a4e', 9); ell(0, -16, 58, 54, '#ff8fa3', 9); ell(0, -76, 44, 42, '#fff0d0', 9); c.restore(); }
  }); finish(t, .38);
}
function aula(t, { dusk = 0, momA = 1, sil = 0 }) {
  cache('aula', () => { fillAll('#e8c68f'); box(-60, 1330, 1300, 700, 0, '#a9714f', 9); for (let i = 0; i < 7; i++) line([[540 + (i - 3) * 190, 1330], [540 + (i - 3) * 420, 1960]], 5, '#8f5d43'); box(90, 520, 900, 560, 18, '#7a4b34', 10); box(122, 552, 836, 496, 8, '#2f6b56', 8); box(90, 1080, 900, 30, 8, '#8d5a3e', 8); box(700, 1060, 60, 22, 6, '#fff', 5);[[-70, 640, '#5fa8d3'], [1010, 640, '#5fa8d3']].forEach(([x, y, q]) => box(x, y, 140, 330, 8, q, 9)); txt('A  B  C', 500, 690, 140, { f: 'Caveat Brush', c: '#eef7ef' }); txt('mamá', 320, 890, 120, { f: 'Caveat Brush', c: '#ffe08a' }); });
}
function sMama(t, T) {
  cam(1.06 + .05 * t / T, 560, 960, 0, () => {
    aula(t, {}); const w = Math.sin(t * 7) * 12;
    person({ ...MOM, x: 740, y: 1560, s: 1.32, armL: [[-150, -400], [-176 + w, -520 + w]], face: { mouth: 'sonrisa', look: [-1, 0], blink: blink(t) }, tilt: -.04 });
    person({ ...KID, x: 270, y: 1660, s: 1.05, back: true, bob: Math.abs(Math.sin(t * 6)) * -14, armR: [[130, -400], [120, -520 + w]] });
  }); finish(t, .36);
}
// 2 · Ella se va
function sPierde(t, T) {
  const at = wt('p2a', 'muere') - F.p2a.ini - .1, k = seg(t, at - .25, at + 1.05), dusk = eio(seg(t, 0, at + .4));
  cam(1.02 + .1 * eio(t / T), lerp(560, 420, eio(t / T)), lerp(960, 1080, eio(t / T)), 0, () => {
    aula(t, {});
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .35 + .6 * dusk; fillAll('#4d5fa8'); c.restore();
    c.save(); c.globalAlpha = .3 + .25 * dusk; poly([[1010, 640], [1150, 640], [760, 1700], [120, 1700]], '#b8c8ff', 0); c.restore();
    if (k < 1) { c.save(); c.beginPath(); c.rect(-200, -200, 1500, 1800 - 1130 * eio(k)); c.clip(); person({ ...MOM, x: 740, y: 1560, s: 1.32, alpha: 1 - k * .75, face: { mouth: 'sonrisa', eyes: 'cerrados' }, armL: [[-150, -330], [-190, -270]] }); c.restore(); }
    if (k > 0) for (let i = 0; i < 120; i++) { const q = seg(k * 1.5, rnd(i) * .75, rnd(i) * .75 + .7); if (q <= 0 || q >= 1) continue; const y = 1560 - rnd(i) * 860; glow(740 + (rnd(i + 200) - .5) * 230 + Math.sin(q * 5 + i) * 46, y - q * 430, 15 + rnd(i + 70) * 24, '#ffdf8a', (1 - q) * .95); }
    person({ ...KID, x: 330, y: 1660, s: 1.12, back: true, tilt: .1 * k, headY: 6 * k, armR: k < .15 ? [[150, -330], [205, -275]] : [[lerp(150, 112, k), -300], [lerp(205, 100, k), lerp(-275, -225, k)]] });
  }); finish(t, .72);
}
// 2b · El hermano
function sHermano(t, T) {
  const at = wt('p2b', 'quitan') - F.p2b.ini, k = seg(t, at, at + .7);
  cam(1.1 - .06 * eio(t / T), 540, 1000, 0, () => {
    cache('azotea', () => { fillAll(lin(0, 0, 0, 1300, [[0, '#2b1f56'], [.45, '#8a3566'], [.75, '#ee7a53'], [1, '#ffc56b']])); stars(60, 620, .8); ell(540, 960, 170, 170, '#ffdc8f', 0); poly([[-250, 1200], [100, 900], [360, 1010], [620, 860], [900, 980], [1330, 820], [1330, 1400], [-250, 1400]], '#4a2a55', 8); barrio(1150, 5, true, 7); });
    glow(540, 960, 640, '#a8502a', .6);
    box(-120, 1420, 1340, 640, 0, '#6d4256', 11); for (let r = 0; r < 4; r++) for (let i = -1; i < 7; i++) box(i * 200 + (r % 2) * 100 - 60, 1470 + r * 120, 192, 112, 6, '#7d4c61', 5, '#55324a'); box(-120, 1396, 1340, 58, 10, '#8f5b6d', 10);
    const sw = Math.sin(t * 4) * 6;
    if (k < 1) person({ ...BRO, x: 690, y: 1590, s: 1.12, back: true, sit: true, leg: sw, alpha: 1 - eio(k), shadow: false, armL: [[-150, -330], [-230, -340]] });
    if (k > 0) { c.save(); c.globalAlpha = k * .75 * (.8 + .2 * Math.sin(t * 6)); c.setLineDash([22, 20]); c.lineWidth = 7; c.strokeStyle = '#ffe9c9'; c.beginPath(); c.arc(690, 990, 118, 0, TAU); c.moveTo(590, 1130); c.quadraticCurveTo(560, 1250, 590, 1390); c.moveTo(790, 1130); c.quadraticCurveTo(820, 1250, 790, 1390); c.stroke(); c.restore(); for (let i = 0; i < 40; i++) { const q = seg(k * 1.4, rnd(i) * .6, rnd(i) * .6 + .7); if (q > 0 && q < 1) glow(690 + (rnd(i + 9) - .5) * 220 + q * 60, 1380 - rnd(i + 3) * 470 - q * 240, 16 + rnd(i) * 18, '#ff9a6b', 1 - q); } }
    const f = seg(k, .35, 1); if (k > .2) { c.save(); c.translate(690, lerp(960, 1392, f * f)); c.rotate(lerp(0, -.12, f)); c.scale(1.12, 1.12); c.translate(0, 566); person0cap(); c.restore(); }
    person({ ...KID, x: 390, y: 1590, s: 1.08, back: true, sit: true, leg: k > .3 ? 0 : -sw, shadow: false, tilt: lerp(.05, .16, k), headY: 8 * k });
  }); finish(t, .6);
}
function person0cap() { c.beginPath(); c.moveTo(-114, -566); c.bezierCurveTo(-122, -712, 122, -712, 114, -566); c.closePath(); ink('#1d1b26', 9); c.beginPath(); c.moveTo(-108, -572); c.bezierCurveTo(-70, -612, 70, -612, 108, -572); c.bezierCurveTo(96, -540, -96, -540, -108, -572); c.closePath(); ink('#8e1f2d', 9); trident(0, -632, .55); }

// 3 · Escribir
function cuarto() { fillAll(lin(0, 0, 0, H, [[0, '#251c46'], [1, '#3a2247']])); box(610, 330, 350, 440, 10, '#17183a', 10); stars(16, 700); box(610, 330, 350, 440, 10, null, 12); line([[785, 330], [785, 770]], 9, OUT); line([[610, 550], [960, 550]], 9, OUT); ell(700, 440, 36, 36, '#fff3c4', 0); box(90, 420, 330, 250, 8, '#7b2f4d', 9); trident(255, 545, 2.4); box(110, 760, 300, 34, 6, '#8d5a3e', 8);[0, 1, 2, 3, 4].forEach(i => box(130 + i * 46, 640 + (i % 3) * 16, 38, 120 - (i % 3) * 16, 4, ['#c23a42', '#e8b04a', '#3f86c4', '#5fa8a0', '#d9834f'][i], 6)); }
function sNoGrita(t, T) {
  cam(1.02 + .12 * eio(t / T), 540, 960, 0, () => {
    cache('cuarto', cuarto, 9); glow(200, 1250, 900, '#7a3f1a', .9);
    person({ ...HIM, bust: true, x: 540, y: 2010, s: 2.0, lw: 11, tilt: .03 * Math.sin(t), face: { eyes: 'tristes', brow: 'triste', mouth: 'triste', tear: seg(t, .25, T), blink: blink(t + 1.4) } });
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = lin(0, 0, W, 0, [[0, '#ffd9b0'], [1, '#7d78c4']]); c.globalAlpha = .55; c.fillRect(-200, -200, 1500, 2400); c.restore();
  }); finish(t, .62);
}
const trazos = Array.from({ length: 9 }, (_, i) => Array.from({ length: 34 }, (_, j) => [250 + j * 17.4 * (i === 8 ? .55 : .96 + .04 * rnd(i)), 640 + i * 92 + Math.sin(j * 1.35 + i * 2) * 17 * (rnd(i * 50 + j) > .22 ? 1 : .1) + Math.sin(j * .5 + i) * 6]));
function sEscribe(t, T) {
  cam(1.05 + .06 * t / T, 540, 960, -.05, () => {
    cache('mesa', () => { fillAll('#6d3f33'); for (let i = 0; i < 12; i++) line([[-200, i * 180 + rnd(i) * 40], [1300, i * 180 + 30]], 6, '#5b3329'); box(150, 430, 780, 1130, 22, '#f6ecd2', 11); for (let i = 0; i < 10; i++) line([[180, 672 + i * 92], [900, 672 + i * 92]], 4, '#bcd0dd'); line([[222, 440], [222, 1550]], 5, '#e59a9a'); for (let i = 0; i < 12; i++) ell(180, 490 + i * 90, 12, 12, '#6d3f33', 5); ell(890, 330, 110, 110, '#e9e2d6', 9); ell(890, 330, 82, 82, '#3a1c14', 7); });
    const n = lerp(2.2, 9, seg(t, 0, T)), full = Math.floor(n); for (let i = 0; i < Math.min(9, full); i++) line(trazos[i], 8, '#2b2f63');
    const li = Math.min(8, full), q = Math.max(2, Math.ceil((n - full) * 34)); let tip = trazos[li][33]; if (full < 9) { line(trazos[li].slice(0, q), 8, '#2b2f63'); tip = trazos[li][q - 1]; }
    c.save(); c.translate(tip[0], tip[1]); line([[0, 0], [70, -86]], 40, OUT); line([[8, -10], [118, -146]], 26, '#f0b63c'); line([[2, -3], [12, -15]], 14, '#2a2030'); limb([330, 520], [250, 200], [96, 8], 118, NAVY, 11); ell(84, -34, 66, 58, '#c68a60', 11, .5); [[30, -56], [44, -86], [70, -104]].forEach(([x, y]) => ell(x, y, 33, 21, '#c68a60', 9, -.7)); c.restore();
    glow(300, 500, 1100, '#6a4418', .5);
  }); finish(t, .62);
}
function sRimas(t, T, beat) {
  cam(1.02 + .05 * t / T + beat * .012, 540, 960, 0, () => {
    cache('cuarto2', cuarto, 5); glow(540, 1320, 980, '#8a3f1c', .8 + beat * .2);
    for (let i = 0; i < 6; i++) { const ph = t * 2.2 + i * 1.1, pts = []; for (let j = 0; j <= 40; j++) { const k = j / 40; pts.push([540 + Math.sin(k * 7 + ph) * (70 + 300 * k) + (i - 2.5) * 96 * k, 1330 - k * 1080 * eo(t / .8)]); } c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55; line(pts, 26, ['#5a1420', '#5c3a10', '#46204f'][i % 3]); c.globalAlpha = .95; line(pts, 7, ['#ff5a5f', GOLD, '#e08bff'][i % 3]); c.restore(); }
    person({ ...HIM, bust: true, x: 540, y: 1720 + beat * 10, s: 1.42, lw: 10, tilt: .05 * Math.sin(t * 4.2), headY: beat * 7, armL: [[-150, -270], [-70, -238]], armR: [[150, -270], [60, -240]], face: { eyes: 'serios', brow: 'serio', mouth: 'o', open: talk(t), look: [0, .6] } });
    box(-60, 1400, 1200, 620, 16, '#7a4b34', 11); poly([[330, 1420], [740, 1420], [790, 1530], [280, 1530]], '#f6ecd2', 9); for (let i = 0; i < 3; i++) line([[340 - i * 14, 1446 + i * 26], [726 + i * 14, 1446 + i * 26]], 6, '#2b2f63');
    ell(860, 1510, 74, 22, '#c0453f', 9); limb([860, 1500], [900, 1300], [800, 1190], 18, '#c0453f', 8); poly([[720, 1230], [790, 1140], [870, 1200], [800, 1290]], '#c0453f', 9);
    ['VERSO', 'DOLOR', 'VERDAD', 'CALLE', 'RIMA'].forEach((w, i) => { const q = ((t * .55 + i * .21) % 1); txt(w, 540 + Math.sin(i * 2.4 + q * 3) * 340, 1180 - q * 760, 58 + i % 2 * 18, { f: 'Permanent Marker', rot: Math.sin(i * 3) * .2, a: Math.sin(q * Math.PI) * .9, c: '#fff3d6', sh: '#ff5a3c' }); });
  }); finish(t, .6);
}
// 4 · El grupo
function sGrupo(t, T, beat) {
  cam(1.07 - .04 * t / T + beat * .01, 540, 960, 0, () => {
    cache('muro', () => { fillAll(lin(0, 0, 0, 900, [[0, '#141433'], [1, '#48285a']])); stars(50, 500); barrio(430, 4, true, 3); box(-80, 620, 1250, 790, 0, '#59406b', 11); for (let r = 0; r < 6; r++) for (let i = -1; i < 7; i++) box(i * 200 + (r % 2) * 100 - 40, 640 + r * 124, 192, 116, 5, null, 5, '#4a345a'); txt('RAP', 540, 800, 300, { f: 'Permanent Marker', c: '#ff5a5f', out: 34, outC: '#f6ecd2', rot: -.05 }); box(-80, 1400, 1250, 640, 0, '#352a48', 10); });
    glow(870, 640, 820, '#7a5a1c', .7); const b = beat * 12;
    person({ ...HIM, topC: '#3d7f6d', cap: null, x: 245, y: 1600, s: .98, bob: b * .8, armR: [[140, -300], [90, -250 - b]], face: { eyes: 'x', mouth: 'sonrisa', blink: blink(t) } });
    person({ ...HIM, topC: '#c77a34', cap: '#5a6fb0', brim: '#e8b04a', skin: '#8f5b3e', x: 835, y: 1600, s: .98, bob: b * .6, armL: [[-140, -300], [-96, -260 - b]], face: { eyes: 'x', mouth: 'sonrisa', blink: blink(t + 1) } });
    person({ ...HIM, x: 540, y: 1660, s: 1.08, bob: b, armR: [[150, -330], [66, -420]], armL: [[-150, -310], [-170, -400 - b * 2]], face: { eyes: 'serios', brow: 'serio', mouth: 'o', open: talk(t) } });
    c.save(); c.translate(540 + 66 * 1.08, 1660 - 440 * 1.08 + b); line([[4, 44], [-10, -14]], 26, OUT); line([[4, 44], [-10, -14]], 13, '#555064'); ell(-14, -28, 26, 28, '#b9b2c4', 8); c.restore();
  }); finish(t, .56);
}
function sCasete(t, T) {
  const at = wt('p4', 'nunca') - tS('casete'), st = seg(t, at, at + .16);
  cam(1.02 + .08 * eio(t / T), 540, 960, Math.sin(t * 50) * .006 * (st > 0 ? Math.exp(-(t - at) * 7) : 0), () => {
    cache('cajon', () => { fillAll('#4a2f3a'); box(60, 420, 960, 1080, 24, '#7a4b34', 12); box(110, 470, 860, 980, 14, '#2c1a22', 10); poly([[200, 1130], [450, 1070], [520, 1330], [270, 1395]], '#cbbfa8', 8); for (let i = 0; i < 5; i++) line([[250 + i * 14, 1160 + i * 42], [420 + i * 14, 1120 + i * 42]], 5, '#8c8271'); });
    const din = wt('p4', 'dinero') - tS('casete');[[700, 1250], [790, 1300], [850, 1210]].forEach(([x, y], i) => { const q = seg(t, din - .1 + i * .16, din + .14 + i * .16); if (q < 1) { c.save(); c.translate(x, y - 60 * Math.sin(q * Math.PI)); c.scale(1 - q, 1 - q); ell(0, 0, 46, 46, '#c98f3a', 9); ell(0, 0, 30, 30, null, 5, 0, '#8f6222'); c.restore(); } if (q > 0) { c.save(); c.globalAlpha = Math.sin(q * Math.PI); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU; line([[x + Math.cos(a) * 40 * q, y + Math.sin(a) * 40 * q], [x + Math.cos(a) * 74 * q, y + Math.sin(a) * 74 * q]], 6, '#ffe08a'); } c.restore(); } });
    c.save(); c.translate(540, 840); c.rotate(-.07); box(-330, -205, 660, 410, 30, '#e9e2d6', 12); box(-285, -165, 570, 210, 16, RED, 9); txt('DEMO', -90, -118, 74, { f: 'Permanent Marker', c: '#fff6e4' }); box(-190, -66, 380, 92, 44, '#2a2030', 8);[-120, 120].forEach(x => { ell(x, -20, 36, 36, '#f6ecd2', 7); c.save(); c.translate(x, -20); c.rotate(t * (st > 0 ? 0 : 2.4)); for (let i = 0; i < 3; i++) { c.rotate(TAU / 6); line([[-26, 0], [26, 0]], 8, '#2a2030'); } c.restore(); }); poly([[-190, 200], [-150, 90], [150, 90], [190, 200]], '#c9bfae', 9); c.restore();
    if (st > 0) { c.save(); c.globalAlpha = st; txt('NUNCA SALIÓ', 540, 860, 170, { rot: -.16, k: lerp(2.2, 1, eo(st)), c: '#ff3b4e', out: 16, outC: '#2a0a14' }); c.restore(); }
    glow(700, 420, 900, '#5c3a1c', .6);
  }); finish(t, .7);
}
// 5 · Vida y Muerte
function disco(x, y, r, a, dark) { c.save(); c.translate(x, y); c.rotate(a); ell(0, 0, r, r, dark ? '#0d0910' : '#fff4d6', 12, 0, dark ? '#e0263c' : OUT); for (let i = 1; i < 7; i++) { c.beginPath(); c.arc(0, 0, r * (.42 + i * .085), 0, TAU); c.lineWidth = 4; c.strokeStyle = dark ? '#33202c' : '#ecd49a'; c.stroke(); } c.save(); c.globalAlpha = .3; poly([[0, 0], [r * .97 * Math.cos(.1), r * .97 * Math.sin(.1)], [r * .97 * Math.cos(.5), r * .97 * Math.sin(.5)]], '#fff', 0); poly([[0, 0], [-r * .97 * Math.cos(.1), -r * .97 * Math.sin(.1)], [-r * .97 * Math.cos(.5), -r * .97 * Math.sin(.5)]], '#fff', 0); c.restore(); ell(0, 0, r * .36, r * .36, dark ? RED : '#f0a63c', 9); ell(0, 0, r * .07, r * .07, dark ? '#0d0910' : '#fff4d6', 6); c.restore(); }
function sDiscos(t, T, beat) {
  const tv = wt('p5', 'vida') - F.p5.ini, tm = wt('p5', 'muerte') - F.p5.ini, kv = eo(seg(t, tv - .12, tv + .25)), km = eo(seg(t, tm - .1, tm + .2)), sh = km > 0 ? Math.exp(-(t - tm) * 6) * 20 : 0;
  cam(1 + beat * .008, 540 + Math.sin(t * 66) * sh, 960 + Math.cos(t * 58) * sh, 0, () => {
    fillAll('#1a1026');
    c.save(); c.beginPath(); c.moveTo(-100, -100); c.lineTo(1200, -100); c.lineTo(1200, 790); c.lineTo(-100, 1010); c.closePath(); c.clip(); c.globalAlpha = .25 + .75 * kv; fillAll(lin(0, 0, 0, 1000, [[0, '#ffe7a3'], [1, '#f59f45']])); for (let i = 0; i < 16; i++) { c.save(); c.translate(540, 560); c.rotate(i / 16 * TAU + t * .15); c.globalAlpha = .28 * kv; poly([[0, 0], [-90, -1300], [90, -1300]], '#fff6d8', 0); c.restore(); } c.restore();
    c.save(); c.beginPath(); c.moveTo(-100, 1010); c.lineTo(1200, 790); c.lineTo(1200, 2100); c.lineTo(-100, 2100); c.closePath(); c.clip(); c.globalAlpha = .25 + .75 * km; fillAll(lin(0, 850, 0, 1800, [[0, '#3a0a1c'], [1, '#08040c']])); c.globalAlpha = km; for (let i = 0; i < 46; i++) { const q = (rnd(i) + t * (.2 + rnd(i + 4) * .3)) % 1; glow(rnd(i + 20) * W, 1920 - q * 1050, 12 + rnd(i) * 16, '#ff4a2c', Math.sin(q * Math.PI)); } c.restore();
    line([[-100, 1010], [1200, 790]], 16, OUT); line([[-100, 1010], [1200, 790]], 6, '#fff3d6');
    disco(lerp(-420, 540, back(seg(t, .15, .7))), 570, 235, t * 2.2, false); disco(lerp(1500, 540, back(seg(t, .4, .95))), 1190, 235, -t * 2.2, true);
    if (kv > 0) txt('VIDA', 540, 570, 280, { k: lerp(2, 1, kv), a: kv, c: '#fff', out: 30, outC: '#7a3410' }); if (km > 0) txt('MUERTE', 540, 1190, 260, { k: lerp(2.2, 1, km), a: km, c: RED, out: 30, outC: '#050208' });
  }); finish(t, .5);
}
// 6 · El perro de tres cabezas
function cabezaPerro(x, y, s, ang, k, eye, jaw, flip) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s * (flip ? -1 : 1), s); const lw = 9 / s, col = '#2a1626', rim = '#5a2436';
  c.beginPath(); c.moveTo(-120, 330); c.bezierCurveTo(-190, 120, -170, 0, -128, -70); c.lineTo(-150, -250); c.lineTo(-52, -148); c.quadraticCurveTo(0, -168, 52, -148); c.lineTo(150, -250); c.lineTo(128, -70); c.bezierCurveTo(170, 0, 190, 120, 120, 330); c.closePath(); ink(col, lw);
  poly([[-132, -205], [-112, -110], [-74, -140]], '#6a2338', 0); poly([[132, -205], [112, -110], [74, -140]], '#6a2338', 0);
  c.beginPath(); c.moveTo(-66, 54 + jaw * 70); c.quadraticCurveTo(0, 170 + jaw * 80, 66, 54 + jaw * 70); c.lineTo(72, 50); c.lineTo(-72, 50); c.closePath(); ink('#7a1226', lw); for (let i = 0; i < 4; i++) poly([[-48 + i * 27, 92 + jaw * 76 - Math.abs(i - 1.5) * 8], [-24 + i * 27, 92 + jaw * 76 - Math.abs(i - 1.5) * 8], [-36 + i * 27, 60 + jaw * 34]], '#f6ecd2', lw * .5);
  c.beginPath(); c.moveTo(-84, -10); c.quadraticCurveTo(-98, 80, -58, 84); c.quadraticCurveTo(0, 60, 58, 84); c.quadraticCurveTo(98, 80, 84, -10); c.quadraticCurveTo(0, -50, -84, -10); c.closePath(); ink(rim, lw); for (let i = 0; i < 5; i++) { const q = -56 + i * 28; poly([[q - 11, 76 - Math.abs(i - 2) * -2], [q + 11, 76 - Math.abs(i - 2) * -2], [q, i === 0 || i === 4 ? 128 : 104]], '#f6ecd2', lw * .5); }
  ell(0, -8, 34, 22, '#120810', lw * .7); line([[-50, 20], [-34, 26]], 5, col); line([[50, 20], [34, 26]], 5, col);
  if (eye > 0) [-1, 1].forEach(d => { glow(d * 62, -62, 130, '#ff2a1c', eye * .95); c.save(); c.globalAlpha *= eye; poly([[d * 30, -48], [d * 96, -88], [d * 88, -48], [d * 56, -36]], '#ffdc5a', lw * .6, true, '#ff3b1c'); poly([[d * 62, -72], [d * 68, -56], [d * 60, -42], [d * 56, -56]], '#1a0508', 0); c.restore(); line([[d * 22, -64], [d * 104, -112]], 20, col); });
  c.restore();
}
function fuego(t, y, n, h, a = 1) { for (let i = 0; i < n; i++) { const x = i / (n - 1) * 1240 - 80, hh = h * (.6 + .4 * Math.sin(t * 7 + i * 1.9)) * (.7 + .3 * rnd(i)), w = 1240 / n; c.save(); c.globalAlpha *= a; c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * .8, y - hh * .5, x - w * .1, y - hh * .5, x + Math.sin(t * 9 + i) * 18, y - hh); c.bezierCurveTo(x + w * .2, y - hh * .45, x + w * .8, y - hh * .5, x + w, y); c.closePath(); c.fillStyle = lin(0, y - hh, 0, y, [[0, '#ffcf4a'], [.45, '#f2622a'], [1, '#8a1226']]); c.fill(); c.restore(); } }
function sPerro(t, T, beat) {
  const a1 = wt('p6a', 'perro') - F.p6a.ini, a3 = wt('p6a', 'tres') - F.p6a.ini, e1 = eo(seg(t, a1, a1 + .25)), e2 = eo(seg(t, a3, a3 + .16)), e3 = eo(seg(t, a3 + .2, a3 + .36)), full = eo(seg(t, a3 + .1, a3 + .7)), fl = t > a3 + .3 ? Math.exp(-(t - a3 - .3) * 5) : 0, sh = fl * 24, br = Math.sin(t * 5) * 6;
  cam(1.16 - .16 * full + .03 * t / T, 540 + Math.sin(t * 71) * sh, 930 + Math.cos(t * 63) * sh, 0, () => {
    fillAll(lin(0, 0, 0, H, [[0, '#0a0410'], [.6, '#2a0818'], [1, '#5a1020']])); c.save(); c.globalAlpha = full; glow(540, 900, 1000, '#8a1a18', .9); fuego(t + 5, 2000, 9, 1500, .38); fuego(t, 2000, 13, 1000, .8); c.restore();
    if (fl > .3) line([[820, -50], [740, 240], [830, 300], [690, 620]], 14, '#ffe9d0');
    c.save(); c.globalAlpha = Math.max(e2, 0) * (.25 + .75 * full); cabezaPerro(235, 960 + br, 1.12, -.2, 1, e2, .25 + .5 * full * (.6 + .4 * Math.sin(t * 8)), false); c.restore();
    c.save(); c.globalAlpha = Math.max(e3, 0) * (.25 + .75 * full); cabezaPerro(845, 960 - br, 1.12, .2, 1, e3, .25 + .5 * full * (.6 + .4 * Math.sin(t * 8 + 2)), true); c.restore();
    if (full > 0) { c.save(); c.globalAlpha = full; c.beginPath(); c.moveTo(10, 2100); c.bezierCurveTo(10, 1430, 170, 1210, 540, 1210); c.bezierCurveTo(910, 1210, 1070, 1430, 1070, 2100); c.closePath(); ink('#241122', 11); c.restore(); }
    c.save(); c.globalAlpha = .3 + .7 * Math.max(e1 * .6, full); cabezaPerro(540, 860 + br, 1.5, 0, 1, e1, .15 + .8 * full * (.6 + .4 * Math.sin(t * 8 + 1)), false); c.restore();
    if (full > 0) for (let i = 0; i < 40; i++) { const q = (rnd(i) + t * (.25 + rnd(i + 4) * .4)) % 1; glow(rnd(i + 20) * W, 1920 - q * 1500, 10 + rnd(i) * 16, '#ff6a2c', Math.sin(q * Math.PI) * full); }
  }); if (fl > .05) { c.fillStyle = `rgba(255,225,200,${fl * .75})`; c.fillRect(0, 0, W, H); } finish(t, .55);
}
function sPuerta(t, T, beat) {
  cam(1.25 - .2 * eio(t / T), 540, 1010, 0, () => {
    cache('puerta', () => { fillAll(lin(0, 0, 0, H, [[0, '#0a0410'], [1, '#3a0a1a']])); poly([[-100, 2000], [-100, 300], [200, 180], [240, 2000]], '#2c1a2c', 11); poly([[1180, 2000], [1180, 300], [880, 180], [840, 2000]], '#2c1a2c', 11); c.beginPath(); c.moveTo(190, 1700); c.lineTo(190, 700); c.bezierCurveTo(190, 150, 890, 150, 890, 700); c.lineTo(890, 1700); c.closePath(); ink('#54303c', 13); c.beginPath(); c.moveTo(260, 1700); c.lineTo(260, 720); c.bezierCurveTo(260, 250, 820, 250, 820, 720); c.lineTo(820, 1700); c.closePath(); ink('#d8431f', 11); for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; line([[540 + Math.cos(a) * 292, 700 + Math.sin(a) * 372], [540 + Math.cos(a) * 344, 700 + Math.sin(a) * 440]], 7, OUT); } });
    c.save(); c.beginPath(); c.moveTo(260, 1700); c.lineTo(260, 720); c.bezierCurveTo(260, 250, 820, 250, 820, 720); c.lineTo(820, 1700); c.closePath(); c.clip(); c.fillStyle = rad(540, 900, 40, 700, [[0, '#ffd76a'], [.5, '#f0622a'], [1, '#7a1226']]); c.fillRect(0, 0, W, H); fuego(t, 1700, 11, 620, .55); c.restore();
    const j = .3 + .25 * Math.sin(t * 7); c.beginPath(); c.moveTo(330, 1640); c.bezierCurveTo(330, 1250, 430, 1120, 540, 1120); c.bezierCurveTo(650, 1120, 750, 1250, 750, 1640); c.closePath(); ink('#221020', 11); cabezaPerro(390, 1080, .6, -.2, 1, 1, j, false); cabezaPerro(690, 1080, .6, .2, 1, 1, j, true); cabezaPerro(540, 1010, .78, 0, 1, 1, j + .1, false);
    box(-100, 1610, 1300, 500, 0, '#1d0f1e', 11); poly([[260, 1610], [820, 1610], [1010, 2000], [70, 2000]], '#8a2a1c', 0); glow(540, 900, 900, '#8a2f14', .5);
    c.save(); c.globalAlpha = .55; poly([[500, 1790], [580, 1790], [660, 2050], [420, 2050]], '#0a0410', 0); c.restore(); person({ ...HIM, topC: '#1a1c2e', x: 540, y: 1846, s: .49, lw: 8, back: true, shadow: false }); glow(540, 1600, 170, '#a8451c', .55);
    for (let i = 0; i < 34; i++) { const q = (rnd(i) + t * (.25 + rnd(i + 4) * .4)) % 1; glow(rnd(i + 20) * W, 1920 - q * 1500, 10 + rnd(i) * 14, '#ff6a2c', Math.sin(q * Math.PI)); }
  }); finish(t, .6);
}
// Pregunta con cuenta regresiva
function sPregunta(t, T) {
  espejo(t, T, 1); const q = F.q.fin - F.q.ini + .15, left = T - t;
  txt('¿QUIÉN ERES?', 540, 236, 150, { k: back(seg(t, .05, .4)), c: GOLD, out: 24, sh: '#000' });
  if (t > q) { const cd = (T - q) / 3, i = Math.min(2, Math.floor((t - q) / cd)), k = (t - q) / cd - i; c.save(); c.translate(540, 1150); c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.fillStyle = 'rgba(12,4,20,.72)'; c.fill(); c.lineWidth = 22; c.strokeStyle = 'rgba(255,255,255,.2)'; c.stroke(); c.beginPath(); c.arc(0, 0, 150, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - (t - q) / (T - q))); c.strokeStyle = i === 2 ? RED : GOLD; c.lineCap = 'round'; c.stroke(); c.restore(); txt(String(3 - i), 540, 1146, 200, { k: lerp(1.5, 1, eo(k * 3)), c: i === 2 ? '#ff5a5f' : '#fff', sh: '#000' }); txt('Escríbelo en los comentarios', 540, 1390, 56, { f: 'Nunito', w: 900, out: 14 }); }
}
function sRevela(t, T) {
  const tc = wt('rev', 'canserbero') - F.rev.ini, k = eo(seg(t, tc - .06, tc + .22)); espejo(t, T, 2, seg(t, 0, .4)); if (t < .35) { c.fillStyle = `rgba(255,240,220,${1 - t / .35})`; c.fillRect(0, 0, W, H); }
  c.fillStyle = lin(0, 1060, 0, 1560, [[0, 'rgba(10,2,14,0)'], [1, 'rgba(10,2,14,.9)']]); c.fillRect(0, 1060, W, 900);
  const a = back(seg(t, .3, .6)); if (a > 0) txt('Tirone González', 540, 1216, 88, { f: 'Nunito', w: 900, k: a, out: 20 });
  if (k > 0) { const s = Math.exp(-(t - tc) * 7) * 16; txt('CANSERBERO', 540 + Math.sin(t * 80) * s, 1400 + Math.cos(t * 71) * s, 208, { k: lerp(2.4, 1, k), a: k, c: '#ff3b4e', out: 34, outC: '#12060e', sh: '#000' }); txt('1988 – 2015', 540, 1560, 66, { f: 'Nunito', w: 900, a: seg(t, tc + .3, tc + .6), out: 16 }); }
}
// Concierto
function tarima(t, { him = 1, lights = 1, spot = 1, beat = 0, cap = 0 }) {
  cache('tarima', () => { fillAll(lin(0, 0, 0, H, [[0, '#0c0820'], [.55, '#241040'], [1, '#12081e']])); box(-60, 150, 1200, 40, 0, '#2c2440', 9); for (let i = 0; i < 9; i++) line([[i * 150 - 60, 190], [i * 150 + 15, 150]], 6, OUT); });
  for (let i = 0; i < 90; i++) { const r = Math.floor(i / 18), x = (i % 18) * 66 + (r % 2) * 33 - 20, y = 900 + r * 74 + Math.sin(t * 2 + i) * 6 - beat * 5; c.fillStyle = ['#3a2860', '#322154', '#291a48', '#20133a', '#170c2c'][r]; c.beginPath(); c.arc(x, y, 33, 0, TAU); c.rect(x - 42, y + 24, 84, 90); c.fill(); if (rnd(i + 11) > .35) { const q = lights * (.55 + .45 * Math.sin(t * 3 + i * 1.7)) * seg(lights * 1.4, rnd(i) * .9, rnd(i) * .9 + .3); if (q > .02) { glow(x + 26 + Math.sin(t * 1.6 + i) * 8, y - 60, 54, '#bcd4ff', q * .85); c.fillStyle = `rgba(255,255,255,${q})`; c.beginPath(); c.arc(x + 26 + Math.sin(t * 1.6 + i) * 8, y - 60, 6, 0, TAU); c.fill(); } } }
  box(-80, 1330, 1300, 700, 0, '#2a1c3c', 11); box(-80, 1330, 1300, 26, 0, '#4a3560', 8);
  if (spot > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .34 * spot; poly([[470, 170], [610, 170], [860, 1600], [220, 1600]], lin(0, 170, 0, 1600, [[0, '#ffe2a8'], [1, '#5a3a1c']]), 0); c.globalAlpha = .5 * spot; ell(540, 1580, 330, 58, '#7a5a2c', 0); c.restore(); }
  if (him > 0) person({ ...HIM, x: 540, y: 1600, s: 1.42, back: true, bob: beat * 8, alpha: him, armR: [[170, -420], [150, -600]] });
  if (him < 1) { c.save(); c.globalAlpha = 1 - him; line([[540, 1590], [540, 1010]], 26, OUT); line([[540, 1590], [540, 1010]], 11, '#9a92ac'); ell(540, 1592, 100, 22, '#3c3150', 9); c.save(); c.translate(540, 985); c.rotate(-.35); box(-20, -10, 40, 96, 16, '#4a4458', 9); ell(0, -36, 44, 48, '#c9c2d6', 9); for (let i = -2; i < 3; i++) { line([[i * 16, -74 + Math.abs(i) * 8], [i * 16, 2 - Math.abs(i) * 8]], 3.5, '#7a7390'); line([[-38 + Math.abs(i) * 6, -36 + i * 16], [38 - Math.abs(i) * 6, -36 + i * 16]], 3.5, '#7a7390'); } c.restore(); c.save(); c.translate(648, 1548); c.scale(.92, .92); c.rotate(.06); c.translate(0, 566); person0cap(); c.restore(); c.restore(); }
}
function sFue(t, T, beat) { const at = wt('f1', 'veintis') - F.f1.ini; cam(1.03 + .05 * eio(t / T), 540, 980, 0, () => tarima(t, { him: 1 - eio(seg(t, at - .1, at + .95)), lights: .75, beat })); finish(t, .6); const k = back(seg(t, at, at + .35)); if (k > 0) txt('26 AÑOS', 540, 385, 220, { k, c: '#fff', out: 26 }); }
function sFans(t, T, beat) {
  cam(1.02 + .07 * t / T, 540, 960, 0, () => {
    cache('publico', () => { fillAll(lin(0, 0, 0, H, [[0, '#0c0820'], [.6, '#3a1a5c'], [1, '#1a0c2c']])); });
    [[180, '#7a3cff'], [540, '#ff4a6e'], [900, '#3c7aff']].forEach(([x, q], i) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .2 + beat * .1; c.translate(x, -60); c.rotate(Math.sin(t * 1.3 + i * 2) * .3); poly([[-30, 0], [30, 0], [260, 1700], [-260, 1700]], q, 0); c.restore(); });
    for (let i = 0; i < 46; i++) glow(rnd(i) * W, 520 + rnd(i + 60) * 420 + Math.sin(t * 2 + i) * 10, 34 + rnd(i + 5) * 26, '#bcd4ff', .5 + .4 * Math.sin(t * 3 + i * 2));
    const G = [[150, 1500, .92, '#5fa8a0', '#8f5b3e', 'corto'], [930, 1490, .92, '#e8b04a', '#cf976d', 'largo'], [365, 1610, 1.12, '#c23a42', '#cf976d', 'largo'], [735, 1620, 1.12, '#5a6fb0', '#c68a60', 'corto']];
    G.forEach(([x, y, s, q, skin, hair], i) => { const w = Math.sin(t * 3.4 + i * .3) * 26, d = i % 2 ? -1 : 1, mano = [d * -150 + w, -660 - beat * 10]; person({ skin, hair, hairC: ['#1f141b', '#3a1d14', '#22151d', '#1b1218'][i], topC: q, topKind: 'tee', pants: '#2d3350', x, y, s, lw: 9, rot: w * .0011, bob: beat * 7, [d > 0 ? 'armL' : 'armR']: [[d * -160, -470], mano], face: { eyes: i > 1 ? 'cerrados' : 'x', brow: 'triste', mouth: 'o', open: talk(t + i * .4), tear: i === 2 ? seg(t, .3, 2.4) : 0 } });
      const hx = x + mano[0] * s, hy = y + (mano[1] - 34) * s; box(hx - 26, hy - 62, 52, 88, 12, '#14101f', 8); ell(hx, hy - 38, 9, 9, '#fff', 0); glow(hx, hy - 38, 190, '#cfe0ff', .95); });
    c.fillStyle = lin(0, 1500, 0, 1960, [[0, 'rgba(14,6,26,0)'], [1, 'rgba(14,6,26,1)']]); c.fillRect(-200, 1500, 1500, 700);
  }); finish(t, .5);
}
function sUno(t, T, beat) { const at = 0.02; cam(1.08 - .04 * t / T, 540, 980, 0, () => tarima(t + 3, { him: 0, lights: .75 + .25 * seg(t, 0, 1), beat })); if (t > at) glow(540, 540, 700, '#8a5a14', .8 * seg(t, at, at + .2)); finish(t, .5); const k = back(seg(t, at, at + .35)); if (k > 0) { txt('N.º 1', 540, 480, 330, { k, c: GOLD, out: 32 }); txt('del rap en español', 540, 690, 80, { f: 'Nunito', w: 900, a: seg(t, at + .25, at + .5), out: 18 }); txt('Rolling Stone en Español, 2023', 540, 776, 44, { f: 'Nunito', w: 900, c: '#ffe9b0', a: seg(t, at + .4, at + .7), out: 12 }); } }
function sVoz(t, T, beat) {
  const off = wt('f3', 'apago') - F.f3.ini, on = wt('f3', 'voz') - F.f3.ini, d = seg(t, off, off + .25), u = eo(seg(t, on, on + .5));
  cam(1.02 + .1 * eio(t / T), 540, 1000, 0, () => {
    tarima(t + 7, { him: 0, lights: (1 - d) * .9 + u, spot: 1 - d * (1 - u), beat }); if (d > 0) { c.fillStyle = `rgba(4,2,10,${.86 * d * (1 - u)})`; c.fillRect(-300, -300, 1700, 2600); }
    if (u > 0) { glow(528, 950, 620, '#a8301c', u); c.save(); c.globalCompositeOperation = 'lighter';[0, 1, 2].forEach(n => { const p = []; for (let i = 0; i <= 90; i++) { const x = i / 90 * 1200 - 60, e = Math.exp(-Math.pow((x - 540) / 330, 2)); p.push([x, 700 + Math.sin(i * .55 + t * 13 + n) * 150 * e * u * (.55 + .45 * Math.sin(i * 1.7 - t * 9 + n * 2))]); } c.globalAlpha = .9 - n * .25; line(p, 9 - n * 2, ['#ff5a5f', GOLD, '#ff9a6b'][n]); }); c.restore(); }
  }); finish(t, .55);
}
function sFinal(t, T, beat) {
  cache('fin', () => { fillAll(lin(0, 0, 0, H, [[0, '#2a0a1c'], [1, '#0c0614']])); }); glow(540, 820, 900, '#6a1420', .8 + .2 * beat); person({ ...HIM, bust: true, goatee: true, chain: true, x: 540, y: lerp(2700, 2330, back(seg(t, .5, .95))) + beat * 8, s: 1.25, lw: 10, face: { eyes: 'serios', brow: 'serio', blink: blink(t) } });
  txt('¿EN QUÉ PISTA', 540, 480, 140, { k: back(seg(t, 0, .3)), c: '#fff', out: 20 }); txt('LO SUPISTE?', 540, 650, 176, { k: back(seg(t, .1, .42)), c: GOLD, out: 22 });
  for (let i = 0; i < 6; i++) { const k = back(seg(t, .3 + i * .07, .6 + i * .07)), x = 280 + (i % 3) * 260, y = 900 + Math.floor(i / 3) * 230, on = Math.floor(t * 5) % 6 === i; if (k <= 0) continue; c.save(); c.translate(x, y); c.scale(k * (on ? 1.09 : 1), k * (on ? 1.09 : 1)); box(-98, -94, 196, 188, 40, on ? RED : '#3b1a34', 10); txt(String(i + 1), 0, 4, 124); c.restore(); }
  txt('Comenta el número', 540, 1350, 78, { f: 'Nunito', w: 900, a: seg(t, .8, 1.1), out: 18 });
  const e = seg(t, T - .45, T - .02); finish(t, .5);
  if (e > 0) { const h = (1 - eio(e)) * H * .62; c.fillStyle = '#05020b';[-1, 1].forEach(d => { c.beginPath(); c.moveTo(-200, H / 2 + d * H * 1.2); c.lineTo(-200, H / 2 + d * h * .1); c.quadraticCurveTo(W / 2, H / 2 + d * h * 1.95, W + 200, H / 2 + d * h * .1); c.lineTo(W + 200, H / 2 + d * H * 1.2); c.closePath(); c.fill(); }); }
}

// ---------- Montaje ----------
let PLAN = [], BEATS = [];
const tS = n => PLAN.find(p => p.n === n).a;
function preparar(data) {
  D = data; D.frases.forEach(f => F[f.id] = f); BEATS = D.kicks || []; const i = id => F[id].ini - .1, e = [];
  const add = (n, a, f, pista) => e.push({ n, a, f, pista });
  add('ojos', 0, sOjos); add('espejo', i('nombre'), (t, T) => espejo(t, T, 0)); add('ccs', i('p1a'), sCaracas, 1); add('papa', i('p1b'), sPapa, 1); add('mama', wt('p1b', 'mama') - .3, sMama, 1);
  add('pierde', i('p2a'), sPierde, 2); add('hermano', i('p2b'), sHermano, 2); add('nogrita', i('p3a'), sNoGrita, 3); add('escribe', wt('p3a', 'escribes') - .32, sEscribe, 3); add('rimas', i('p3b'), sRimas, 3);
  add('grupo', i('p4'), sGrupo, 4); add('casete', wt('p4', 'pero') - .06, sCasete, 4); add('discos', i('p5'), sDiscos, 5); add('perro', i('p6a'), sPerro, 6); add('puerta', i('p6b'), sPuerta, 6);
  add('pregunta', i('q'), sPregunta); add('revela', i('rev'), sRevela); add('fue', i('f1'), sFue); add('fans', i('f2'), sFans); add('uno', wt('f2', 'numero') - .05, sUno); add('voz', i('f3'), sVoz); add('final', i('cta'), sFinal);
  e.forEach((s, k) => s.b = k + 1 < e.length ? e[k + 1].a : D.total); PLAN = e;
}
function hud(t, s) {
  if (!s.pista) return; const f = PLAN.find(p => p.pista === s.pista), k = back(seg(t - f.a, .02, .32));
  c.save(); c.translate(540, 216); c.scale(k, k); box(-168, -58, 336, 116, 30, RED, 10); txt('PISTA ' + s.pista, 0, 5, 82, { ls: 2 }); c.restore();
  for (let i = 0; i < 6; i++) { const on = i < s.pista, p = i === s.pista - 1 ? 1 + .35 * Math.exp(-(t - f.a) * 5) : 1; ell(540 + (i - 2.5) * 46, 318, 13 * p, 13 * p, on ? GOLD : 'rgba(20,8,30,.55)', 5); }
}
function subs(t) {
  const g = D.grupos.find((g, i) => t >= g.ini - .05 && t < (D.grupos[i + 1] ? Math.min(D.grupos[i + 1].ini - .05, g.fin + .4) : g.fin + .4)); if (!g || g.id === 'rev' || g.id === 'cta') return;
  const y = 1450, size = 84, act = g.pal.findLast(p => t >= p.ini - .03); c.save(); c.font = `900 ${size}px Nunito`; const sp = 21, lines = [[]]; let w = 0;
  g.pal.forEach(p => { const m = c.measureText(p.w).width; if (w + m > 860 && lines.at(-1).length) { lines.push([]); w = 0; } lines.at(-1).push({ ...p, m }); w += m + sp; });
  const k = lerp(.86, 1, back(seg(t, g.ini - .05, g.ini + .13))); c.translate(530, y); c.scale(k, k); c.textBaseline = 'middle'; c.textAlign = 'center'; c.lineJoin = 'round';
  lines.forEach((L, li) => { const tot = L.reduce((a, p) => a + p.m + sp, -sp); let x = -tot / 2; const yy = (li - (lines.length - 1) / 2) * 98; L.forEach(p => { const on = act && act.ini === p.ini && t < p.fin + .25, kk = on ? 1.07 : 1; c.save(); c.translate(x + p.m / 2, yy); c.scale(kk, kk); c.lineWidth = 24; c.strokeStyle = '#12081c'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 16; c.shadowOffsetY = 7; c.strokeText(p.w, 0, 0); c.shadowColor = 'transparent'; c.fillStyle = on ? GOLD : '#fff'; c.fillText(p.w, 0, 0); c.restore(); x += p.m + sp; }); }); c.restore();
}
function cuadro(t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.clearRect(0, 0, W, H);
  const s = PLAN.findLast(p => t >= p.a) || PLAN[0], lb = BEATS.findLast(b => b <= t), beat = lb === undefined ? 0 : Math.exp(-(t - lb) * 9), lt = t - s.a;
  const zi = s.a > 0 && !['revela', 'puerta', 'espejo'].includes(s.n) ? 1 + .13 * Math.exp(-lt * 15) : 1; // golpe de zoom en cada corte
  c.save(); c.translate(W / 2, H / 2); c.scale(zi, zi); c.translate(-W / 2, -H / 2); s.f(lt, s.b - s.a, beat); c.restore();
  hud(t, s); subs(t);
}
