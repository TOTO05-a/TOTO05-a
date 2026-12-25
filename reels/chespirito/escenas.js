// Episodio 2. Solo se dibuja a la persona; sus personajes de televisión se sugieren, no se copian.
const PIEL = '#d9a077';
const EL = { skin: PIEL, hair: 'raya', hairC: '#2a1a1e', topC: '#7a2f3a', saco: true, camisa: '#fff6e4', topKind: 'saco', pants: '#3a2a3c', shoes: '#2a1c26' };
const PINTOR = { skin: '#cf9468', hair: 'raya', hairC: '#1f1418', topC: '#f3ead9', topKind: 'camisa', apron: '#6f8f6a', pants: '#4a4258', shoes: '#3a2a30', bigote: true };
const NENE = { skin: PIEL, hair: 'raya', hairC: '#2a1a1e', topC: '#e9b949', topKind: 'tee', shorts: '#46618c', pants: PIEL, shoes: '#3a2a30', headS: 1.28, kid: true, rubor: true };
const NOCHE = [[0, '#101638'], [1, '#3b2a5e']];

function bombillas(pts, t, r = 26) { pts.forEach(([x, y], i) => { const on = (Math.floor(t * 6) + i) % 5 !== 0; glow(x, y, r * 4.6, '#a8701f', on ? .75 : .15); ell(x, y, r, r, on ? '#fff0b8' : '#b98d55', 8); }); }
function barril(x, y, s, o = {}) { c.save(); c.globalAlpha *= .4; c.fillStyle = '#1a0818'; c.beginPath(); c.ellipse(x, y + 6 * s, 225 * s, 32 * s, 0, 0, TAU); c.fill(); c.restore(); recorte(() => tonel(x, y, s, o), { vibra: .008, cx: x, cy: y }); }
function tonel(x, y, s, { tapa = 0, ojos = 0, look = [0, 0], blinkK = 0, w = 0 } = {}) {
  c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); const lw = 10 / s;
  const cuerpo = () => { c.beginPath(); c.moveTo(-160, 0); c.bezierCurveTo(-218, -130, -218, -270, -160, -400); c.lineTo(160, -400); c.bezierCurveTo(218, -270, 218, -130, 160, 0); c.closePath(); };
  ell(0, -400, 160, 40, '#1a0d12', lw);
  if (ojos > 0) { c.save(); c.beginPath(); c.rect(-300, -900, 600, 504); c.clip(); const oy = lerp(-330, -432, ojos); ell(0, oy + 20, 118, 92, '#120a14', 0);[-1, 1].forEach(k => { if (blinkK) line([[k * 46 - 26, oy], [k * 46 + 26, oy]], 9, '#fff3d6'); else { ell(k * 46, oy, 30, 34, '#fffaf2', lw * .7); ell(k * 46 + look[0] * 11, oy + look[1] * 11, 16, 18, '#1a0f16', 0); ell(k * 46 + look[0] * 11 - 5, oy + look[1] * 11 - 7, 5, 5, '#fff', 0); } }); c.restore(); }
  cuerpo(); c.save(); ink('#a8693c', lw); c.clip(); for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(i * 46, 0); c.quadraticCurveTo(i * 64, -200, i * 46, -400); c.lineWidth = 6 / s; c.strokeStyle = '#74432a'; c.stroke(); } c.fillStyle = 'rgba(40,10,30,.2)'; c.fillRect(70, -420, 200, 440);[[-66, 30], [-206, 30], [-346, 30]].forEach(([yy, h]) => { c.beginPath(); c.moveTo(-240, yy); c.quadraticCurveTo(0, yy + 34, 240, yy); c.lineTo(240, yy + h); c.quadraticCurveTo(0, yy + h + 34, -240, yy + h); c.closePath(); ink('#6d7285', lw * .7); }); c.restore(); cuerpo(); ink(null, lw);
  c.beginPath(); c.ellipse(0, -400, 160, 40, 0, 0, Math.PI); ink(null, lw);
  if (tapa < 1) { c.save(); c.translate(0, -404 - tapa * 120); c.rotate(-tapa * .35); ell(0, 0, 172, 42, '#c58352', lw); ell(0, -8, 132, 28, null, 5 / s, 0, '#8a5232'); c.restore(); }
  c.restore();
}
// 0 · despierta en un camerino
function sOjos(t) {
  const sw = Math.sin(t * 1.5) * .03;
  cam(1.16 - t * .035, 540, 960, sw * .5, () => {
    cache('techo', () => { fillAll(lin(0, 0, 0, H, [[0, '#5a2230'], [1, '#1c0a18']])); poly([[-200, -100], [1280, -100], [840, 690], [240, 690]], '#6d2b38', 8); poly([[240, 690], [840, 690], [840, 1300], [240, 1300]], '#85394a', 8); line([[250, 836], [830, 836]], 14, '#c9a24a');['#e9b949', '#3f86a4', '#c23a42', '#6f8f6a', '#7a3b8f'].forEach((q, i) => { line([[330 + i * 105, 800], [330 + i * 105, 836]], 7, '#e9e2d6'); poly([[330 + i * 105, 836], [380 + i * 105, 880], [372 + i * 105, 1120], [288 + i * 105, 1120], [280 + i * 105, 880]], q, 8); }); }, 6);
    bombillas([[330, 748], [435, 748], [540, 748], [645, 748], [750, 748]], t, 22); glow(540, 760, 760, '#a8641c', .6);
  }); finish(t, .5); parpados(despertar(t)); titulo(t);
}
// camerino: 0 sin cara, 1 pregunta, 2 revelado
function camerino(t, T, mode, wipe = 0) {
  const z = 1 + .07 * eio(t / T) + (mode === 2 ? .05 * (1 - eo(t / .35)) : 0), sh = mode === 2 ? 22 * Math.exp(-t * 6) : 0;
  cam(z, 540 + Math.sin(t * 70) * sh, (mode === 1 ? 872 : 960) + Math.cos(t * 61) * sh, 0, () => {
    cache('camerino', () => { fillAll('#6b2434'); for (let i = -2; i < 12; i++) { c.fillStyle = i % 2 ? '#74293a' : '#5e1f2e'; c.fillRect(i * 110, -300, 110, 2300); } box(-100, 1560, 1300, 500, 24, '#8a5232', 11); box(-100, 1560, 1300, 40, 0, '#a8693c', 8); box(90, 1640, 150, 90, 20, '#e8b7c4', 9); ell(165, 1640, 75, 20, '#f6d7de', 8); line([[850, 1720], [800, 1600]], 30, OUT); line([[850, 1720], [800, 1600]], 16, '#d9a24a'); ell(790, 1582, 34, 44, '#4a2a35', 8, -.3); box(880, 1650, 110, 80, 16, '#3f86a4', 9); });
    box(110, 236, 860, 1256, 70, '#3a1a24', 12); c.save(); rr(206, 330, 668, 1068, 40); c.clip();
    fillAll(mode === 2 ? lin(0, 330, 0, 1400, [[0, '#ffcf5a'], [1, '#e2622f']]) : lin(0, 330, 0, 1400, [[0, '#4a5a72'], [1, '#232a40']]));
    if (mode === 2) for (let i = 0; i < 18; i++) { c.save(); c.translate(540, 820); c.rotate(i / 18 * TAU + t * .14); c.globalAlpha = .3; poly([[0, 0], [-80, -1300], [80, -1300]], '#fff3c4', 0); c.restore(); }
    const br = Math.sin(t * 2.1) * 5, ri = mode === 2 && t > .5;
    person({ ...EL, bust: true, x: 540, y: 1970 + br, s: 2.02, lw: 11, tilt: mode === 2 ? .035 * Math.sin(t * 3) : 0, blank: mode === 2 ? 0 : 1, rubor: true, adulto: true, face: { mouth: ri ? 'risa' : 'sonrisa', open: .55 + .35 * Math.sin(t * 9), blink: blink(t), brow: 'x' } });
    if (mode !== 2) { c.fillStyle = 'rgba(200,215,235,.12)'; c.fillRect(0, 0, W, H); } const vap = mode === 2 ? 1 - wipe : 1; if (vap > 0) { c.save(); c.globalAlpha = .3 * vap; c.fillStyle = lin(0, 330, 0, 1400, [[0, '#e8eef6'], [.35, 'rgba(232,238,246,.1)'], [.7, 'rgba(232,238,246,.08)'], [1, '#e8eef6']]); c.fillRect(0, 0, W, H); c.restore(); }
    c.save(); c.globalAlpha = .1; poly([[250, 330], [440, 330], [206, 920], [206, 520]], '#fff', 0); poly([[870, 860], [880, 900], [880, 1200], [640, 1400], [560, 1400]], '#fff', 0); c.restore();
    if (mode === 0) { const s = 'NOMBRE: _____'; txt(s.slice(0, Math.ceil(s.length * seg(t, .25, 1.5))), 262, 420, 66, { f: 'Permanent Marker', al: 'left', c: '#c9263f' }); } c.restore();
    const B = []; for (let i = 0; i < 6; i++) { B.push([158, 400 + i * 185]); B.push([922, 400 + i * 185]); } for (let i = 0; i < 4; i++) B.push([285 + i * 170, 283]); bombillas(B, mode === 1 ? t * 1.8 : t);
  }); finish(t, .55);
}
const sEspejo = (t, T) => camerino(t, T, 0); sEspejo.suave = true;
// 1 · Ciudad de México, 1929
function sCiudad(t, T) {
  cam(1.05 + .1 * eio(t / T), 540, lerp(1040, 950, eo(t / T)), 0, () => {
    cache('df', () => { fillAll(lin(0, 0, 0, 1250, [[0, '#5b7fb5'], [.5, '#f2a48c'], [1, '#ffe0ae']]));
      poly([[-250, 1150], [120, 720], [230, 620], [330, 640], [420, 740], [760, 1150]], '#6d6a94', 9); poly([[154, 690], [230, 620], [330, 640], [388, 704], [340, 742], [300, 700], [262, 752], [214, 706], [180, 742]], '#fff6ee', 7); poly([[480, 1150], [700, 800], [780, 770], [860, 820], [930, 790], [1010, 860], [1330, 1150]], '#7f78a3', 9); poly([[655, 872], [700, 800], [780, 770], [860, 820], [930, 790], [985, 838], [930, 880], [870, 856], [800, 900], [730, 850]], '#fff6ee', 7);
      const col = ['#d98a5f', '#e9c07a', '#c86f5f', '#e6d3a8', '#a9b98f', '#d7a08a']; for (let i = -1; i < 9; i++) { const h = 250 + rnd(i + 4) * 170, x = i * 148 - 30; box(x, 1420 - h, 150, h + 40, 4, col[(i + 6) % 6], 8); box(x - 8, 1412 - h, 166, 24, 4, '#8d5a4a', 7); for (let r = 0; r < 3; r++) [0, 1].forEach(j => { if (1470 - h + r * 104 < 1330) { rr(x + 26 + j * 60, 1456 - h + r * 104, 38, 62, [19, 19, 4, 4]); ink('#4a4a68', 6); } }); }
      [[430, 0], [650, 0]].forEach(([x]) => { box(x - 60, 920, 120, 500, 4, '#d8b98f', 9); box(x - 70, 906, 140, 28, 4, '#b08a66', 7); rr(x - 28, 968, 56, 96, [28, 28, 4, 4]); ink('#4a4a68', 7); c.beginPath(); c.moveTo(x - 58, 908); c.bezierCurveTo(x - 58, 800, x + 58, 800, x + 58, 908); c.closePath(); ink('#c86f5f', 8); line([[x, 824], [x, 768]], 8, OUT); line([[x - 18, 788], [x + 18, 788]], 8, OUT); }); box(476, 1080, 128, 340, 4, '#e6cba4', 9); rr(500, 1240, 80, 180, [40, 40, 0, 0]); ink('#5a3a35', 8); ell(540, 1150, 34, 34, '#7fb0c8', 7);
      box(-200, 1420, 1500, 700, 0, '#8d7a78', 10); line([[-200, 1590], [1300, 1590]], 9, '#4a4048'); line([[-200, 1650], [1300, 1650]], 9, '#4a4048'); });
    for (let i = 0; i < 5; i++) { const q = (t * .16 + i / 5) % 1; c.save(); c.globalAlpha = .55 * Math.sin(q * Math.PI); c.fillStyle = '#fff6ee'; c.beginPath(); c.ellipse(276 + q * 120, 610 - q * 180, 34 + q * 60, 26 + q * 34, 0, 0, TAU); c.fill(); c.restore(); }
    const x = lerp(1230, 330, eio(t / T * .92)); c.save(); c.translate(x, 1626 + Math.sin(t * 24) * 2); recorte(() => { line([[230, -330], [170, -470]], 10, OUT); box(0, -330, 480, 300, 34, '#f0c23b', 11); box(-14, -346, 508, 44, 18, '#c23a42', 9); box(0, -150, 480, 44, 0, '#c23a42', 7); for (let i = 0; i < 4; i++) box(30 + i * 110, -280, 86, 100, 12, '#9fd0e0', 8); [60, 160, 320, 420].forEach(q => ell(q, -22, 34, 34, '#33283b', 8)); if (!HALO) txt('22', 240, -78, 56, { c: '#fff6e4' }); }); c.restore();
    for (let r = 0; r < 1; r++) for (let i = -1; i < 9; i++) { const px = i * 140 + 20, py = 392 + Math.sin(i / 8 * Math.PI) * 50, w = Math.sin(t * 3 + i) * 7; poly([[px, py], [px + 124, py + 4], [px + 118 + w, py + 98], [px + 93 + w, py + 78], [px + 62 + w, py + 100], [px + 31 + w, py + 78], [px + 4 + w, py + 96]], ['#e0407a', '#f0a63c', '#4fa08a', '#7a4fa8', '#3f86c4'][(i + 5) % 5], 6); ell(px + 62 + w * .5, py + 42, 15, 15, 'rgba(255,240,220,.85)', 0); }
  }); finish(t, .4); const at = wt('p1a', 'mil') - F.p1a.ini; if (t > at) txt('1929', 540, 640, 320, { k: lerp(.4, 1, back((t - at) / .35)), out: 26, sh: 'rgba(60,10,20,.6)' });
}
// el estudio del papá
function estudio() { fillAll('#e6bf8a'); box(-200, 1380, 1500, 700, 0, '#a06a48', 10); for (let i = 0; i < 7; i++) line([[540 + (i - 3) * 190, 1380], [540 + (i - 3) * 420, 1990]], 5, '#875539'); box(640, 420, 330, 470, 10, '#a9d3e2', 11); line([[805, 420], [805, 890]], 9, OUT); line([[640, 650], [970, 650]], 9, OUT);[[70, 470, 200, 240, '#c86f5f'], [90, 780, 170, 170, '#6f8f6a'], [330, 440, 190, 170, '#4f7fa8']].forEach(([x, y, w, h, q], i) => { box(x, y, w, h, 6, '#f6ecd2', 9); if (i === 0) { poly([[x + 24, y + 200], [x + 90, y + 80], [x + 176, y + 200]], q, 6); ell(x + 146, y + 66, 22, 22, '#f0c23b', 5); } if (i === 1) { ell(x + 85, y + 78, 38, 44, q, 6); line([[x + 85, y + 120], [x + 85, y + 150]], 7, OUT); } if (i === 2) for (let j = 0; j < 4; j++) line([[x + 26, y + 46 + j * 28], [x + 164, y + 40 + j * 30]], 10, [q, '#e0407a', '#f0a63c', '#4fa08a'][j]); }); }
function caballete(k) { // k = cuánto va pintado
  c.save(); c.translate(-50, 0);
  line([[600, 1010], [470, 1660]], 30, OUT); line([[600, 1010], [470, 1660]], 14, '#8a5232'); line([[720, 1010], [850, 1660]], 30, OUT); line([[720, 1010], [850, 1660]], 14, '#8a5232'); box(470, 900, 390, 480, 8, '#fff8e8', 11); box(450, 1376, 430, 34, 6, '#a8693c', 9);
  c.save(); c.beginPath(); c.rect(476, 906, 378, 468); c.clip(); const G = (a, b, fn) => { const q = seg(k, a, b); if (q > 0) { c.save(); c.beginPath(); c.rect(476, 906, 378, 468 * q); c.clip(); fn(); c.restore(); } };
  c.save(); c.globalAlpha = .5; ell(665, 1130, 104, 112, null, 5, 0, '#a89a88'); c.restore(); G(0, .22, () => { c.fillStyle = '#8fc3b4'; c.fillRect(476, 906, 378, 468); }); G(.15, 1, () => person({ ...NENE, bust: true, shadow: false, x: 665, y: 1490, s: .84, lw: 7, headS: 1.15, face: { mouth: 'sonrisa' } })); c.restore(); c.restore();
}
function sPintor(t, T) {
  cam(1.03 + .05 * t / T, 560, 1000, 0, () => {
    cache('estudio', estudio); glow(805, 650, 800, '#8a5a1c', .5); caballete(lerp(.42, .9, eio(t / T)));
    const bx = 560 + Math.sin(t * 9) * 56, by = lerp(1000, 1230, eio(t / T)) + Math.cos(t * 7) * 16; person({ ...PINTOR, x: 290, y: 1640, s: 1.34, armR: [[185, -330], [(bx - 330) / 1.34, (by - 1640) / 1.34]], armL: [[-130, -290], [-50, -262]], face: { mouth: 'sonrisa', look: [1, -.1], blink: blink(t) } });
    line([[bx - 40, by + 20], [bx + 12, by - 8]], 20, OUT); line([[bx - 40, by + 20], [bx + 6, by - 4]], 9, '#d9a24a'); ell(bx + 14, by - 9, 13, 10, '#e0407a', 5, -.4);
    c.save(); c.translate(222, 1296); ell(0, 0, 92, 56, '#c58352', 9, -.2);[['#e0407a', -44, -10], ['#f0c23b', -8, -26], ['#4fa08a', 32, -20], ['#3f86c4', 46, 10]].forEach(([q, x, y]) => ell(x, y, 15, 12, q, 4)); c.restore();
    person({ ...NENE, x: 925, y: 1730, s: .94, flip: true, bob: -Math.abs(Math.sin(t * 7)) * 10, face: { mouth: 'risa', look: [1, -.4], blink: blink(t + 1) }, armL: [[-150, -300], [-120, -400]] });
  }); finish(t, .4);
}
function sPierde(t, T) {
  const at = wt('p1c', 'pierdes') - F.p1c.ini, a0 = Math.min(at, wt('p1c', 'lo') - F.p1c.ini) - .25, k = seg(t, a0, a0 + 1.05), d = eio(seg(t, 0, a0 + .4));
  cam(1.05 + .1 * eio(t / T), lerp(540, 600, eio(t / T)), lerp(1000, 1100, eio(t / T)), 0, () => {
    cache('estudio', estudio); caballete(.72);
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .3 + .65 * d; fillAll('#5566a8'); c.restore(); c.save(); c.globalAlpha = .15 + .28 * d; poly([[640, 420], [970, 420], [820, 1760], [180, 1760]], '#c4d2ff', 0); c.restore();
    if (k < 1) person({ ...PINTOR, x: 290, y: 1640, s: 1.34, alpha: 1 - eio(k), armR: [[150, -300], [130, -230]], face: { mouth: 'sonrisa', eyes: 'cerrados' } });
    if (k > 0) for (let i = 0; i < 190; i++) { const b = rnd(i + 11) * .42, q = seg(k, b, b + .56); if (q <= 0 || q >= 1) continue; const h = rnd(i), x = 290 + (rnd(i + 200) - .5) * (h > .55 ? 300 : 230) + Math.sin(q * 4 + i) * 40 * q, y = 1650 - h * 920 - eio(q) * 330; c.save(); c.globalAlpha = Math.min(1, q * 6) * (1 - q * q); c.translate(x, y); c.rotate(i + q * 3); ell(0, 0, 9 + rnd(i + 70) * 17, 7 + rnd(i + 40) * 9, ['#e0407a', '#f0c23b', '#4fa08a', '#3f86c4', '#fff6e4'][i % 5], 0); c.restore(); }
    const f = seg(k, .3, .75); if (k > .15) { c.save(); c.translate(430, lerp(1330, 1690, f * f)); c.rotate(.4 + f * 4.3); line([[-70, 0], [40, 0]], 22, OUT); line([[-70, 0], [34, 0]], 11, '#d9a24a'); ell(52, 0, 20, 11, '#e0407a', 6); c.restore(); }
    person({ ...NENE, x: 890, y: 1730, s: 1.0, flip: true, tilt: .1 * k, headY: 6 * k, face: { mouth: k > .3 ? 'triste' : 'recta', eyes: k > .3 ? 'tristes' : 'x', brow: 'triste', look: [1, .2], tear: seg(t, a0 + .5, T + .3) } });
  }); finish(t, .7);
}
// 2 · Boxeo e ingeniería
function sBox(t, T, beat) {
  const g = seg(t, wt('p2a', 'boxear') - F.p2a.ini - .12, wt('p2a', 'boxear') - F.p2a.ini + .1), imp = g >= 1 ? Math.exp(-(t - (wt('p2a', 'boxear') - F.p2a.ini + .1)) * 5) : 0;
  cam(1.05 + imp * .05, 540 + Math.sin(t * 80) * imp * 20, 980, 0, () => {
    cache('ring', () => { fillAll(lin(0, 0, 0, H, [[0, '#1d1b45'], [.6, '#5a2a5e'], [1, '#2a1636']])); for (let i = 0; i < 70; i++) { const r = Math.floor(i / 14); ell((i % 14) * 86 + (r % 2) * 43 - 20, 820 + r * 66, 34, 38, ['#3a2a5c', '#332452', '#2c1e48', '#261a40', '#20153a'][r], 0); } box(-200, 1430, 1500, 600, 0, '#d9d2c4', 11); box(-200, 1620, 1500, 420, 0, '#b83342', 11); [[40, 0], [1040, 0]].forEach(([x]) => box(x - 32, 960, 64, 540, 14, '#c23a42', 10)); });
    [1030, 1150, 1270].forEach((y, i) => { line([[-200, y], [1300, y]], 24, OUT); line([[-200, y], [1300, y]], 11, ['#fff6e4', '#e0407a', '#3f86c4'][i]); }); glow(540, 420, 1000, '#7a6a2c', .7);
    const hop = Math.abs(Math.sin(t * 8)) * -16; c.save(); person({ skin: '#e6b48e', hair: 'corto', hairC: '#8a3f24', topC: '#2f5a8f', topKind: 'tee', guante: '#3f86c4', shorts: '#223f6b', pants: '#e6b48e', shoes: '#1f1a28', x: 770 + g * 16 + imp * 20, y: 1640, s: 1.62, rot: g * .09, bob: hop * .4, armL: [[-160, -300], [-120 + g * 70, -430]], armR: [[150, -300], [110, -420]], bigote: true, face: { eyes: g >= 1 ? 'cerrados' : 'serios', brow: 'serio', mouth: g >= 1 ? 'o' : 'recta', look: [-1, .3] } }); c.restore();
    person({ ...EL, saco: false, topC: '#fff6e4', topKind: 'tee', guante: RED, shorts: '#c23a42', pants: PIEL, shoes: '#fff6e4', x: 320, y: 1700, s: 1.2, headS: 1.08, bob: hop, armL: [[-130, -300], [-60, -400]], armR: g > 0 ? [[lerp(130, 190, g), lerp(-300, -420, g)], [lerp(90, 296, g), lerp(-400, -535, g)]] : [[130, -300], [90 + Math.sin(t * 8) * 14, -400]], face: { eyes: 'x', brow: 'serio', mouth: g >= 1 ? 'risa' : 'recta', look: [1, -.4] } });
    if (g >= 1) { c.save(); c.translate(440, 690); c.scale(back(seg(t, wt('p2a', 'boxear') - F.p2a.ini + .08, wt('p2a', 'boxear') - F.p2a.ini + .3)), 1 * back(seg(t, wt('p2a', 'boxear') - F.p2a.ini + .08, wt('p2a', 'boxear') - F.p2a.ini + .3))); c.rotate(-.1); const p = []; for (let i = 0; i < 24; i++) { const r = i % 2 ? 150 : 235; p.push([Math.cos(i / 24 * TAU) * r * 1.3, Math.sin(i / 24 * TAU) * r * .8]); } poly(p, GOLD, 12); txt('¡PUM!', 0, 6, 170, { c: RED, out: 18 }); c.restore(); }
  }); finish(t, .5);
}
function sPlano(t, T) {
  const at = wt('p2b', 'nunca') - F.p2b.ini, f = eio(seg(t, at - .12, at + .3)), v = seg(t, at + .3, T + .12);
  cam(1.04, 540, 960, -.03, () => {
    cache('mesaing', () => { fillAll('#8a5a3c'); for (let i = 0; i < 12; i++) line([[-200, i * 180], [1300, i * 180 + 36]], 6, '#774a30'); box(850, 1390, 90, 330, 12, '#f0c23b', 9); for (let i = 0; i < 8; i++) line([[850, 1420 + i * 38], [886, 1420 + i * 38]], 5, OUT); ell(190, 1660, 80, 80, '#e9e2d6', 9); ell(190, 1660, 56, 56, '#3a1c14', 6); });
    if (f < 1) { c.save(); c.translate(540, 920); c.scale(1 - .72 * f, 1 - .5 * f); c.rotate(f * -.5); box(-400, -470, 800, 940, 10, '#2f5fa8', 11); c.save(); rr(-400, -470, 800, 940, 10); c.clip(); c.globalAlpha = .28; for (let i = -9; i < 10; i++) { line([[i * 50, -470], [i * 50, 470]], 2.5, '#cfe2ff'); line([[-400, i * 50], [400, i * 50]], 2.5, '#cfe2ff'); } c.globalAlpha = 1;
      [[-120, -150, 170, 12, 1], [150, 60, 112, 9, -1.33], [-90, 210, 78, 7, 1.9]].forEach(([x, y, r, n, d], j) => { const q = seg(t, j * .14, j * .14 + .4); if (q <= 0) return; c.save(); c.translate(x, y); c.rotate(t * 1.5 * d); c.lineWidth = 9; c.strokeStyle = '#f2f7ff'; c.beginPath(); for (let i = 0; i <= n * 4 * q; i++) { const a = i / (n * 4) * TAU, R = i % 4 < 2 ? r : r * .82; i ? c.lineTo(Math.cos(a) * R, Math.sin(a) * R) : c.moveTo(R, 0); } c.stroke(); c.beginPath(); c.arc(0, 0, r * .3, 0, TAU * q); c.stroke(); c.restore(); }); txt('INGENIERÍA', 0, 400, 86, { c: '#f2f7ff', a: seg(t, .3, .6) }); line([[-330, -400], [330, -400]], 6, '#f2f7ff'); c.restore(); c.restore(); }
    if (f >= 1) { const x = 540 + Math.sin(v * 5) * 250 + v * v * 700, y = 920 - v * 900 + Math.sin(v * 9) * 80; for (let i = 1; i < 10; i++) { const u = Math.max(0, v - i * .045); ell(540 + Math.sin(u * 5) * 250 + u * u * 700, 920 - u * 900 + Math.sin(u * 9) * 80, 6, 6, 'rgba(255,255,255,.7)', 0); } c.save(); c.translate(x, y); c.rotate(-.5 + Math.sin(v * 7) * .35); recorte(() => { poly([[-190, -90], [220, 0], [-190, 90], [-120, 0]], '#4f86d8', 11); poly([[220, 0], [-120, 0], [-150, 70]], '#2f5fa8', 9); }); c.restore(); }
  }); finish(t, .55);
}
// 3 · Escribir
const HOJA = ['ESCENA 1', 'Entra un señor.', 'Se tropieza.', 'Se levanta.', 'Se vuelve a', 'tropezar.'];
function sTecla(t, T) {
  const tot = HOJA.join('').length, n = Math.floor(tot * .1 + t * 26), hit = Math.exp(-((t * 13) % 1) * 5);
  cam(1.02 + .06 * t / T, 540, 960, 0, () => {
    cache('escritorio', () => { fillAll(lin(0, 0, 0, H, [[0, '#2c3a5c'], [1, '#4a2a44']])); box(-200, 1500, 1500, 600, 0, '#7a4b34', 11); });
    glow(200, 600, 1000, '#9a6420', .8); c.save(); c.translate(Math.sin(t * 13) * 5, -hit * 4); box(250, 420, 580, 760, 8, '#fff8e8', 11); let q = n; HOJA.forEach((l, i) => { const s = l.slice(0, Math.max(0, q)); q -= l.length; txt(s, i ? 300 : 540, 520 + i * 92, i ? 58 : 76, { f: i ? 'Caveat Brush' : 'Anton', al: i ? 'left' : 'center', c: '#2a2030' }); }); c.restore();
    box(150, 1090, 780, 90, 44, '#3a3446', 11); ell(150, 1135, 40, 56, '#c9a24a', 9); ell(930, 1135, 40, 56, '#c9a24a', 9); poly([[170, 1180], [910, 1180], [1010, 1640], [70, 1640]], '#c23a42', 12); box(300, 1200, 480, 46, 16, '#7e2030', 8);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 8 + (r === 3 ? -3 : 0); i++) { const k = r * 9 + i, dn = Math.floor(t * 13) % 27 === k % 27 ? 14 : 0, x = (r === 3 ? 290 : 190 + (r % 2) * 32 - r * 20) + i * (r === 3 ? 124 : 94 + r * 4); ell(x, 1300 + r * 82 + dn, r === 3 ? 50 : 36, r === 3 ? 24 : 30, dn ? GOLD : '#fff6e4', 8); }
    for (let i = 0; i < 5; i++) { const v = (t * .55 + i * .23) % 1; c.save(); c.globalAlpha = Math.sin(v * Math.PI); c.translate(i % 2 ? 940 + v * 80 : 140 - v * 80, 1100 - v * 800); c.rotate(Math.sin(v * 6 + i) * .5); box(-60, -80, 120, 160, 6, '#fff8e8', 8); for (let j = 0; j < 4; j++) line([[-38, -46 + j * 30], [38, -46 + j * 30]], 5, '#a89a88'); c.restore(); }
  }); finish(t, .55);
}
function sSombra(t, T) {
  const at = wt('p3b', 'pequeno') - F.p3b.ini, k = eo(seg(t, at - .1, at + .35));
  cam(1.03 + .05 * eio(t / T), 540, 960, 0, () => {
    cache('muroluz', () => { fillAll('#3a2a4c'); c.fillStyle = rad(560, 760, 100, 760, [[0, '#ffd98a'], [.62, '#e09a4a'], [.66, 'rgba(224,154,74,.25)'], [1, 'rgba(58,42,76,0)']]); c.fillRect(-200, -200, 1500, 2300); box(-200, 1560, 1500, 500, 0, '#5a3a3c', 11); });
    c.save(); c.fillStyle = '#4a2342'; c.translate(596, 1590); const s = lerp(1.2, 2.0, k); c.scale(s, s); // la sombra se convierte en un dramaturgo
    c.beginPath(); c.moveTo(-150, 0); c.bezierCurveTo(-160, -170, -110, -230, -40, -250); c.lineTo(40, -250); c.bezierCurveTo(110, -230, 160, -170, 150, 0); c.closePath(); c.fill(); c.beginPath(); c.ellipse(0, -345, 84, 102, 0, 0, TAU); c.fill();
    if (k > 0) { for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; c.beginPath(); c.ellipse(Math.cos(a) * 100 * k, -236 + Math.sin(a) * 26 * k, 34 * k, 26 * k, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = '#f0b45c'; c.stroke(); } [-1, 1].forEach(d => { c.beginPath(); c.ellipse(d * 86, -318, 32 * k, 62 * k, d * .12, 0, TAU); c.fill(); c.save(); c.globalAlpha = k; c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = '#f0b45c'; c.beginPath(); c.arc(d * 28, -366, 13, .2, Math.PI - .2); c.stroke(); c.beginPath(); c.moveTo(0, -318); c.quadraticCurveTo(d * 22, -330, d * 40, -308); c.stroke(); c.beginPath(); c.moveTo(d * 60, -400); c.quadraticCurveTo(d * 74, -350, d * 62, -296); c.stroke(); c.restore(); }); c.beginPath(); c.moveTo(-15, -300); c.quadraticCurveTo(0, -292, 15, -300); c.lineTo(0, -266); c.closePath(); c.lineWidth = 5; c.strokeStyle = '#f0b45c'; c.stroke(); c.save(); c.translate(132, -300); c.rotate(.42 + Math.sin(t * 9) * .1); c.scale(k, k); c.beginPath(); c.moveTo(0, 60); c.quadraticCurveTo(-46, -90, 30, -200); c.quadraticCurveTo(56, -80, 0, 60); c.fill(); c.restore(); } c.restore();
    box(60, 1470, 470, 60, 10, '#8a5232', 11); box(90, 1530, 46, 260, 6, '#74432a', 9); box(454, 1530, 46, 240, 6, '#74432a', 9); person({ ...EL, bust: true, x: 290, y: 1700, s: .9, armL: [[-150, -270], [-70, -238 + Math.sin(t * 19) * 9]], armR: [[150, -270], [70, -238 - Math.sin(t * 19) * 9]], face: { mouth: 'sonrisa', look: [.2, .7], blink: blink(t) } }); box(210, 1340, 160, 74, 4, '#fff8e8', 8); box(184, 1400, 212, 76, 14, '#c23a42', 9); box(60, 1470, 470, 60, 10, '#8a5232', 11);
    person({ skin: '#c98f6a', hair: 'corto', hairC: '#6d6470', topC: '#4f7f8f', topKind: 'camisa', pants: '#2d3350', shoes: '#2a1c26', lentes: true, bigote: true, x: 925, y: 1760, s: 1.0, flip: true, armL: [[-150, -330], [-86, -432]], armR: [[150, -330], [170, -430]], face: { mouth: 'o', open: talk(t), look: [1, -.3] } });
  }); finish(t, .55); if (k > 0) { txt('PEQUEÑO', 540, 430, 124, { k: back(seg(t, at, at + .3)), out: 22 }); const b = wt('p3b', 'shake') - F.p3b.ini; if (t > b - .05) txt('SHAKESPEARE', 540, 590, 172, { k: back(seg(t, b - .05, b + .28)), c: GOLD, out: 26 }); }
}
// 4 · De 42 a 8
function sNino(t, T, beat) {
  const at = wt('p4', 'nino') - F.p4.ini, k = seg(t, at - .3, at + .1), n = Math.round(lerp(42, 8, eio(k))), pf = k > 0 ? Math.max(0, 1 - Math.abs(t - (at - .08)) / .42) : 0, after = k >= 1;
  cam(1.03 + .05 * t / T, 540, 970, 0, () => {
    cache('foro', () => { fillAll(lin(0, 0, 0, H, [[0, '#2b4a6e'], [1, '#7a4a6a']])); box(60, 480, 960, 960, 10, '#f0c98a', 11); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#eabf7c' : '#f3d29a'; c.fillRect(66 + i * 158, 486, 158, 948); } box(140, 760, 230, 680, 8, '#4fa08a', 10); ell(338, 1110, 13, 13, '#f0c23b', 5); box(700, 760, 240, 270, 10, '#9fd0e0', 10); line([[820, 760], [820, 1030]], 8, OUT); line([[700, 895], [940, 895]], 8, OUT); box(-200, 1440, 1500, 620, 0, '#8d6a5c', 11); line([[-100, 420], [1180, 420]], 26, OUT); line([[-100, 420], [1180, 420]], 14, '#4a4458'); [210, 540, 870].forEach(x => { poly([[x - 60, 440], [x + 60, 440], [x + 84, 530], [x - 84, 530]], '#33283b', 9); }); });
    [210, 540, 870].forEach(x => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .16; poly([[x - 70, 530], [x + 70, 530], [x + 260, 1600], [x - 260, 1600]], '#ffe2a0', 0); c.restore(); });
    if (!after) { const sq = 1 - k * .42; person({ ...EL, x: 540, y: 1640, s: 1.1 * sq, rot: Math.sin(k * 24) * .08, face: { mouth: 'sonrisa', blink: blink(t), look: [0, 0] }, armR: [[150, -330], [170, -420 + Math.sin(t * 9) * 26]] }); }
    else { const j = Math.abs(Math.sin((t - at) * 7)), sc = lerp(1.35, 1, back(seg(t, at + .1, at + .4))); person({ ...NENE, topC: '#e0407a', shorts: '#2f5a8f', pecas: true, x: 540, y: 1640 - j * 60, s: 1.06 * sc, face: { mouth: 'risa', open: .5 + .5 * j, blink: blink(t) }, armL: [[-160, -330], [-190, -440 - j * 40]], armR: [[160, -330], [190, -440 - j * 40]] }); }
    if (pf > 0) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 230 * eo(1 - pf * .7); c.save(); c.globalAlpha = Math.min(1, pf * 1.6); ell(540 + Math.cos(a) * r, 1290 + Math.sin(a) * r * 1.3, 100, 94, '#fff6e4', 8); if (i % 2) ell(540 + Math.cos(a) * r * .45, 1290 + Math.sin(a) * r * .75, 130, 120, '#fff6e4', 8); c.restore(); }
    c.save(); c.translate(890, 1790); recorte(() => { line([[0, -250], [-90, 60]], 22, OUT); line([[0, -250], [90, 60]], 22, OUT); box(-120, -400, 260, 170, 18, '#4a4458', 11); box(-200, -360, 90, 90, 10, '#33283b', 9); ell(-206, -315, 22, 50, '#9fd0e0', 8); ell(-50, -440, 62, 62, '#5c5570', 9); ell(80, -440, 62, 62, '#5c5570', 9); ell(100, -350, 12, 12, Math.sin(t * 8) > 0 ? '#ff3b4e' : '#5a1522', 5); }); c.restore();
  }); finish(t, .45); txt(String(n), 540, 560, 270, { c: after ? GOLD : '#fff', out: 28, k: 1 + (k > 0 && k < 1 ? .12 : 0) + (after ? .2 * Math.exp(-(t - at) * 6) : 0) }); tira('años', 540, 752, 66);
}
// 5 · Un héroe que tiembla
function heroe(x, y, s, o) { recorte(() => figura(x, y, s, o), { vibra: .011, cx: x, cy: y }); }
function figura(x, y, s, o) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); const w = Math.sin(o.t * 6) * 26; if (!o.sinCapa) poly([[-62 * s, -430 * s], [62 * s, -430 * s], [(150 + w) * s, (-60 + w * .4) * s], [(40 + w) * s, -30 * s], [(-60 + w) * s, -64 * s], [(-150 + w) * s, -36 * s]], '#2f9a9a', 10); c.restore(); person({ ...EL, saco: false, topC: '#5a3f9a', topKind: 'x', pants: '#5a3f9a', shorts: '#f0a63c', shoes: '#f0a63c', x, y, s, ...o }); }
function sHeroe(t, T) {
  const tr = wt('p5', 'torpe') - F.p5.ini, mi = wt('p5', 'miedoso') - F.p5.ini, va = wt('p5', 'siempre') - F.p5.ini;
  const pose = t < tr - .1 ? 0 : t < mi - .15 ? 1 : t < va - .05 ? 2 : 3;
  const vv = wt('p5', 'va') - F.p5.ini, v = eo(seg(t, va - .05, va + .62));
  cam(1.04 + .03 * t / T, 540, 960, 0, () => {
    cache('azoteas', () => { fillAll(lin(0, 0, 0, 1500, [[0, '#14204c'], [1, '#6a4a8a']])); for (let i = 0; i < 80; i++) { c.globalAlpha = .3 + .7 * rnd(i); ell(rnd(i + 3) * W, rnd(i + 50) * 900, 2 + rnd(i) * 2, 2 + rnd(i) * 2, '#fff', 0); } c.globalAlpha = 1; ell(800, 620, 190, 190, '#ffeec0', 0); ell(740, 570, 30, 30, '#f0d79a', 0); ell(850, 680, 44, 44, '#f0d79a', 0); for (let i = -1; i < 9; i++) { const h = 260 + rnd(i + 14) * 330, x = i * 140; box(x, 1560 - h, 142, h + 500, 4, ['#33306a', '#3d3676', '#2c2a5c'][(i + 3) % 3], 7); for (let r = 0; r < 5; r++) [0, 1].forEach(j => rnd(i * 20 + r * 3 + j) > .45 && box(x + 28 + j * 54, 1590 - h + r * 84, 32, 44, 4, '#ffc861', 5)); } box(-200, 1600, 1500, 500, 0, '#7a4a5c', 12); box(-200, 1576, 1500, 48, 8, '#a0687a', 10); box(60, 1430, 130, 160, 8, '#8d5a68', 9); });
    glow(800, 620, 520, '#7a6a3c', .6);
    if (pose === 0) heroe(540, 1590, 1.3, { t, armL: [[-160, -300], [-92, -240]], armR: [[160, -300], [92, -240]], face: { mouth: 'sonrisa', brow: 'serio', look: [.3, -.4] } });
    if (pose === 1) { const f = eo(seg(t, tr - .1, tr + .32)), g = t - tr + .1; c.save(); c.translate(lerp(540, 500, f), 1240 - Math.sin(clamp(g / .85) * Math.PI) * 190); c.rotate(-1.2 * f); heroe(0, 400, 1.2, { t, armL: [[-190, -400], [-215, -500 + Math.sin(t * 30) * 30]], armR: [[190, -400], [215, -500 - Math.sin(t * 30) * 30]], leg: 14 * f, face: { mouth: 'o', open: 1, look: [0, -.6] } }); c.restore();
      c.save(); c.translate(560 + g * 380, 1560 - Math.sin(clamp(g / .8) * Math.PI) * 260); c.rotate(g * 9); recorte(() => { c.beginPath(); c.arc(0, -46, 62, Math.PI, 0); ink(null, 14, '#4a5a72'); poly([[-66, -46], [66, -46], [46, 74], [-46, 74]], '#8fb0c8', 9); ell(0, -46, 66, 17, '#5f7f98', 8); }); c.restore(); }
    if (pose === 2) { const q = Math.sin(t * 58) * 7; heroe(540 + q, 1590, 1.3, { t, leg: Math.sin(t * 46) * 9, armL: [[-130, -300], [-34 + q, -400]], armR: [[130, -300], [34 + q, -400]], face: { mouth: 'triste', brow: 'triste', look: [-.6, 0] } }); [-1, 1].forEach(d => { for (let i = 0; i < 3; i++) line([[540 + d * (210 + i * 34), 1080 + i * 90], [540 + d * (236 + i * 34), 1110 + i * 90], [540 + d * (210 + i * 34), 1140 + i * 90]], 10, '#fff6e4'); }); }
    if (pose === 3) { const x = lerp(330, 600, v), y = 1590 - Math.sin(v * Math.PI * .5) * 470, s = lerp(1.25, 1.0, v), a = .38 * v; for (let i = 0; i < 5; i++) { const o = (i - 2) * 58, l = 150 + rnd(i) * 160, q = (t * 3 + rnd(i + 4)) % 1, bx = x - 70 - q * 90 + o * .9, by = y + 40 + q * 190 + o * .36; line([[bx, by], [bx - l * .37, by + l * .93]], 12, `rgba(255,244,223,${.8 * v * (1 - q)})`); } heroe(x, y, s, { t, rot: a, armR: [[130, -470], [96, -700]], armL: [[-160, -300], [-92, -240]], face: { mouth: 'risa', brow: 'serio', look: [.5, -.6] } }); }
  }); finish(t, .5); if (pose === 2) txt('¡TIEMBLA!', 540, 470, 150, { c: '#9fe0ff', out: 22, rot: -.05 + Math.sin(t * 40) * .01, k: back(seg(t, mi - .15, mi + .1)) }); if (t > vv - .1) txt('¡PERO VA!', 540, 1250, 180, { c: GOLD, out: 26, k: back(seg(t, vv - .1, vv + .18)) });
}
// 6 · El barril
function patio() { fillAll(lin(0, 0, 0, 1400, [[0, '#24386a'], [1, '#c8706a']])); box(-60, 420, 1200, 1080, 0, '#d99a6a', 11); for (let i = 0; i < 26; i++) box(rnd(i) * 1040, 500 + rnd(i + 30) * 880, 70, 28, 6, '#c98a5c', 0); box(100, 780, 240, 720, 8, '#4f7f8f', 11); box(740, 780, 240, 720, 8, '#8a4a5c', 11); ell(304, 1150, 14, 14, '#f0c23b', 5); ell(776, 1150, 14, 14, '#f0c23b', 5); box(420, 560, 240, 250, 10, '#3a3a68', 10); line([[540, 560], [540, 810]], 8, OUT); box(-200, 1500, 1500, 600, 0, '#8d7a78', 11); for (let i = 0; i < 9; i++) line([[i * 160 - 100, 1500], [i * 240 - 420, 2000]], 5, '#7a6866'); [[60, 1420], [1000, 1420]].forEach(([x, y], k) => { poly([[x - 50, y], [x + 50, y], [x + 36, y + 110], [x - 36, y + 110]], '#c86f4a', 9); for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(x + (i - 2) * 24, y - 50, 14, 58, (i - 2) * .3, 0, TAU); ink('#4f8f5a', 7); } }); }
function sBarril(t, T) {
  const at = wt('p6', 'barril') - F.p6.ini, o = eo(seg(t, at - .1, at + .35)), dark = 1 - seg(t, at - .15, at + .2);
  cam(1.02 + .18 * eio(t / T), 540, lerp(960, 1160, eio(t / T)), 0, () => {
    cache('patio', patio); line([[-60, 470], [540, 540], [1140, 470]], 8, OUT);[['#fff6e4', 150], ['#e0407a', 330], ['#3f86c4', 720], ['#f0c23b', 900]].forEach(([q, x], i) => { const w = Math.sin(t * 2.4 + i) * 12; poly([[x - 62, 500 + i % 2 * 14], [x + 62, 506 + i % 2 * 14], [x + 56 + w, 680], [x - 56 + w, 676]], q, 8); });
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .45 + .35 * dark; fillAll('#4a4a92'); c.restore(); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .3; poly([[480, 200], [600, 200], [880, 1640], [200, 1640]], '#ffdf9a', 0); c.restore();
    barril(540, 1640, 1.16, { tapa: o, ojos: eo(seg(t, at + .12, at + .5)), look: [Math.sin(t * 3.2), .1], blinkK: blink(t * 1.4), w: t < at ? Math.sin(t * 24) * .018 * seg(t, .3, at) : Math.sin(t * 20) * .02 * Math.exp(-(t - at) * 3) }); glow(540, 1200, 520, '#6a4a1c', .6 * o);
  }); finish(t, .62);
}
function sPregunta(t, T) { camerino(t, T, 1); txt('¿QUIÉN ERES?', 540, 190, 150, { k: back(seg(t, .05, .4)), c: GOLD, out: 24, sh: '#000' }); cuenta(t, T); }
function sRevela(t, T) {
  const tc = wt('rev', 'chespirito') - F.rev.ini, k = eo(seg(t, tc - .06, tc + .22)); camerino(t, T, 2, seg(t, 0, .4)); if (t < .35) { c.fillStyle = `rgba(255,245,220,${1 - t / .35})`; c.fillRect(0, 0, W, H); }
  c.fillStyle = lin(0, 1060, 0, 1560, [[0, 'rgba(26,6,14,0)'], [1, 'rgba(26,6,14,.92)']]); c.fillRect(0, 1060, W, 900); const a = back(seg(t, .3, .6)); if (a > 0) tira('Roberto Gómez Bolaños', 540, 1206, 76, { k: a });
  if (k > 0) { const s = Math.exp(-(t - tc) * 7) * 16; txt('CHESPIRITO', 540 + Math.sin(t * 80) * s, 1400 + Math.cos(t * 71) * s, 214, { k: lerp(2.4, 1, k), a: k, c: GOLD, out: 34, outC: '#2a0a14', sh: '#000' }); tira('1929 – 2014', 540, 1586, 60, { a: seg(t, tc + .3, tc + .6), rot: .012 }); for (let i = 0; i < 60; i++) { const q = (t - tc) * (.4 + rnd(i) * .35) + rnd(i + 9) * .1; if (q > 1.2) continue; c.save(); c.translate(rnd(i + 40) * W + Math.sin(t * 4 + i) * 24, -60 + q * 1900); c.rotate(t * 5 + i); c.fillStyle = ['#e0407a', '#3f86c4', '#fff6e4', '#4fa08a', GOLD][i % 5]; c.fillRect(-13, -7, 26, 14); c.restore(); } }
}
// Despedida en el estadio
function sEstadio(t, T) {
  cam(1.1 - .07 * eio(t / T), 540, 980, 0, () => {
    cache('cancha', () => { fillAll(lin(0, 0, 0, 900, [[0, '#0e1536'], [1, '#3a3a7a']])); for (let r = 0; r < 7; r++) { c.beginPath(); c.ellipse(540, 1010 + r * 30, 1000 - r * 66, 300 - r * 22, 0, Math.PI, TAU); c.lineWidth = 48; c.strokeStyle = r % 2 ? '#4a3a74' : '#3a2f62'; c.stroke(); } c.beginPath(); c.ellipse(540, 1560, 1100, 420, 0, 0, TAU); ink('#2f8a5a', 11); for (let i = 0; i < 6; i++) { c.save(); c.beginPath(); c.ellipse(540, 1560, 1100, 420, 0, 0, TAU); c.clip(); c.globalAlpha = .35; poly([[540 + (i - 3) * 190, 1130], [540 + (i - 2.5) * 190, 1130], [540 + (i - 2.5) * 480, 2000], [540 + (i - 3) * 480, 2000]], '#4fae74', 0); c.restore(); } c.beginPath(); c.ellipse(540, 1296, 330, 78, 0, 0, TAU); c.lineWidth = 9; c.strokeStyle = '#eaf6ea'; c.stroke(); [[110, 560], [970, 560]].forEach(([x, y]) => { line([[x, y], [x, 860]], 20, OUT); box(x - 92, y - 70, 184, 120, 10, '#4a4458', 9); for (let i = 0; i < 8; i++) ell(x - 63 + (i % 4) * 42, y - 38 + Math.floor(i / 4) * 54, 15, 15, '#fff6d8', 4); }); });
    [[110, 555], [970, 555]].forEach(([x, y]) => { glow(x, y, 420, '#8f9ad0', .85); }); for (let i = 0; i < 190; i++) { const r = i % 6, a = Math.PI + (.06 + .88 * rnd(i)) * Math.PI, x = 540 + Math.cos(a) * (1000 - r * 66), y = 1010 + r * 30 + Math.sin(a) * (300 - r * 22), q = .5 + .5 * Math.sin(t * 3 + i * 1.9); glow(x, y, 24, '#ffe2a0', q); }
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .26; poly([[445, -200], [635, -200], [820, 1296], [260, 1296]], '#ffe8b4', 0); c.restore(); barril(540, 1300, .84, { tapa: 0 }); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, x = 540 + Math.cos(a) * (215 + rnd(i) * 60), y = 1306 + Math.sin(a) * (44 + rnd(i + 5) * 12); [0, 1, 2, 3, 4].forEach(j => ell(x + Math.cos(j * 1.256) * 12, y + Math.sin(j * 1.256) * 12, 9, 9, ['#fff6e4', '#e0407a', '#f0c23b'][i % 3], 3)); ell(x, y, 7, 7, '#f0a63c', 3); }
    recorte(() => { for (let i = 0; i < 11; i++) { const q = t * .3 + rnd(i) * .35 - .06; if (q <= 0) continue; const x = 540 + (rnd(i + 20) - .5) * 1500 * q, y = 1080 - q * 1050 - rnd(i + 7) * 180, f = Math.sin(t * 15 + i * 2), s = .7 + rnd(i + 3) * .6, d = x > 540 ? 1 : -1; c.save(); c.translate(x, y); c.scale(s * d, s); poly([[-10, -4], [-46, -10 - f * 50], [16, -12]], '#e6ecf6', 6); ell(0, 0, 40, 17, '#fff', 6, -.2); ell(36, -14, 14, 13, '#fff', 6); poly([[48, -15], [62, -11], [48, -7]], '#f0a63c', 4); poly([[-34, 6], [-72, 10], [-60, 22]], '#fff', 5); poly([[4, -6], [-22, -16 - f * 62], [30, -10]], '#fff', 6); c.restore(); } }, { hal: 3 });
  }); finish(t, .55);
}
// En alguna casa, ahora mismo
function sCasa(t, T) {
  const on = wt('f2', 'prende') - F.f2.ini, k = seg(t, on, on + .12), fl = k * (.75 + .25 * Math.sin(t * 17) * Math.sin(t * 7));
  cam(1.02 + .07 * eio(t / T), 540, 980, 0, () => {
    cache('sala', () => { fillAll('#4a5a86'); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#51628f' : '#46567f'; c.fillRect(i * 140 - 100, -200, 140, 1700); } box(110, 470, 230, 190, 8, '#c58352', 9); box(130, 490, 190, 150, 4, '#f6ecd2', 6); poly([[140, 630], [200, 540], [240, 590], [270, 560], [312, 630]], '#4f8f7a', 5); ell(278, 524, 15, 15, '#f0a63c', 4); box(720, 430, 250, 300, 8, '#1c2a54', 10); line([[845, 430], [845, 730]], 8, OUT); ell(900, 500, 26, 26, '#fff3c4', 0); box(-200, 1500, 1500, 600, 0, '#5a4258', 11); box(50, 980, 980, 560, 80, '#a84a5a', 12); box(10, 1120, 150, 450, 60, '#b85868', 11); box(920, 1120, 150, 450, 60, '#b85868', 11); });
    const j = i => k * Math.abs(Math.sin(t * 9 + i)) * -14, M = { mouth: k > .5 ? 'risa' : 'recta', eyes: k > .5 ? 'cerrados' : 'x', open: .6 + .4 * Math.sin(t * 11), look: [0, .5] };
    person({ skin: '#c98f6a', hair: 'chongo', hairC: '#c9c2cc', topC: '#7a5fa8', topKind: 'x', pants: '#4a4258', lentes: true, bust: true, x: 270, y: 1620, s: 1.06, bob: j(0), face: M }); person({ skin: '#a86f4c', hair: 'corto', topC: '#4f8f7a', topKind: 'x', pants: '#2d3350', bigote: true, bust: true, x: 800, y: 1600, s: 1.12, bob: j(1), face: M }); person({ ...NENE, topC: '#f0a63c', bust: true, x: 535, y: 1660, s: 1.0, bob: j(2) * 1.4, armL: k > .5 ? [[-130, -300], [-60, -300]] : null, armR: [[130, -300], [k > .5 ? 60 : 96, k > .5 ? -300 : -330]], face: M });
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .8; fillAll(k > .5 ? '#a8b4e8' : '#4a5490'); c.restore(); c.save(); c.globalAlpha = fl; glow(540, 1720, 1250, '#5a7ab8', 1); c.restore();
    box(150, 1640, 780, 420, 40, '#4a2f2c', 13); box(180, 1620, 720, 40, 18, '#6a453c', 9); line([[540, 1620], [410, 1500]], 12, OUT); line([[540, 1620], [670, 1500]], 12, OUT); ell(410, 1500, 13, 13, '#c9c2d6', 6); ell(670, 1500, 13, 13, '#c9c2d6', 6); for (let i = 0; i < 9; i++) line([[260 + i * 70, 1720], [260 + i * 70, 1800]], 9, '#2a1a1c'); if (k > 0) { c.save(); c.globalAlpha = fl; line([[190, 1622], [890, 1622]], 8, '#cfe6ff'); c.restore(); }
  }); finish(t, .5);
}
function sRie(t, T) {
  const at = wt('f3', 'sin') - F.f3.ini; cam(1.0 + .04 * eio(t / T), 540, 985, Math.sin(t * 2) * .008, () => {
    fillAll(lin(0, 0, 0, H, [[0, '#3f5a9a'], [1, '#26305c']])); for (let i = 0; i < 16; i++) { c.save(); c.translate(540, 1900); c.rotate((i / 15 - .5) * 2.6 + Math.sin(t) * .05); c.globalAlpha = .16 + .08 * Math.sin(t * 6 + i); poly([[0, 0], [-70, -2200], [70, -2200]], '#9fc4ff', 0); c.restore(); }
    const j = Math.abs(Math.sin(t * 9)); person({ ...NENE, topC: '#f0a63c', bust: true, x: 540, y: 2000 - j * 26, s: 2.1, lw: 11, headS: 1.1, tilt: Math.sin(t * 4.5) * .07, pecas: true, armL: [[-150, -300], [-60, -280]], armR: [[150, -300], [60, -280]], face: { mouth: 'risa', eyes: 'cerrados', open: .5 + .5 * j, brow: 'x' } }); c.save(); c.globalAlpha = .35 + .1 * Math.sin(t * 15); glow(540, 1950, 1200, '#6a94e0', 1); c.restore();
    for (let i = 0; i < 10; i++) { const v = (t * .5 + i / 10) % 1; txt('¡JA!', 540 + (i % 2 ? 1 : -1) * (376 + rnd(i) * 16), 1190 - v * 820, 74 + rnd(i + 2) * 16, { f: 'Permanent Marker', a: Math.sin(v * Math.PI), rot: (rnd(i + 5) - .5) * .7, c: GOLD, out: 12 }); }
  }); finish(t, .45);
}
function sFinal(t, T, beat) {
  cache('fin', () => fillAll(lin(0, 0, 0, H, [[0, '#7a2433'], [1, '#2a0c1c']]))); glow(540, 820, 900, '#8a4a18', .7 + .2 * beat);
  txt('¿EN QUÉ PISTA', 540, 480, 140, { k: back(seg(t, 0, .3)), out: 20 }); txt('LO SUPISTE?', 540, 650, 176, { k: back(seg(t, .1, .42)), c: GOLD, out: 22 });
  for (let i = 0; i < 6; i++) { const k = back(seg(t, .3 + i * .07, .6 + i * .07)), x = 280 + (i % 3) * 260, y = 900 + Math.floor(i / 3) * 230, on = Math.floor(t * 5) % 6 === i; if (k <= 0) continue; c.save(); c.translate(x, y); c.scale(k * (on ? 1.09 : 1), k * (on ? 1.09 : 1)); c.rotate((rnd(i + 3) - .5) * .08); box(-98, -94, 196, 188, 18, on ? '#ffc62e' : CREMA, 10); txt(String(i + 1), 0, 4, 128, { c: '#2f1426' }); c.restore(); }
  tira('Comenta el número', 540, 1362, 76, { a: seg(t, .8, 1.1) }); barril(540, lerp(2500, 1960, back(seg(t, .5, .95))), .92, { tapa: 1, ojos: seg(t, .9, 1.2), look: [Math.sin(t * 2.6), -.7], blinkK: blink(t * 1.3) }); finish(t, .5);
  const e = seg(t, T - .45, T - .02); if (e > 0) parpados((1 - eio(e)) * 1.24, 0);
}
sRevela.suave = true;
function escenas(add, i) {
  add('ojos', 0, sOjos); add('espejo', i('nombre'), sEspejo); add('ciudad', i('p1a'), sCiudad, 1); add('pintor', i('p1b'), sPintor, 1); add('pierde', i('p1c'), sPierde, 1);
  add('box', i('p2a'), sBox, 2); add('plano', i('p2b'), sPlano, 2); add('tecla', i('p3a'), sTecla, 3); add('sombra', i('p3b'), sSombra, 3); add('nino', i('p4'), sNino, 4); add('heroe', i('p5'), sHeroe, 5); add('barril', i('p6'), sBarril, 6);
  add('pregunta', i('q'), sPregunta); add('revela', i('rev'), sRevela); add('estadio', i('f1'), sEstadio); add('casa', i('f2'), sCasa); add('rie', i('f3'), sRie); add('final', i('cta'), sFinal);
}

function portada() {
  camerino(1.2, 5, 1); txt('ADIVINA', 540, 330, 130, { c: '#fff', ls: 6, out: 22 }); txt('QUIÉN ERES', 540, 560, 212, { c: GOLD, out: 26 }); tira('con 6 pistas', 540, 1480, 92); tira('Episodio 2', 540, 1618, 56, { bg: RED, c: CREMA, rot: .014 });
}
