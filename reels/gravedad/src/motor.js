// Motor común de la serie: arma la escena, ordena los planos con los tiempos de la voz y dibuja cada cuadro con cuadro(t).
// Cada episodio llama arranca({ planos, utileria, conjuntos, luces }) desde su principal.js.
import { THREE, lim, S, C, azar, elastico, paso } from './base.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { elenco, TODOS, paloma, perro } from './gente.js';
import * as W from './mundo.js';
import * as FX from './efectos.js';

export function arranca({ planos, utileria, conjuntos = {}, luces = () => ({}) }) {
const cv = document.getElementById('cv'), c = cv.getContext('2d', { willReadFrequently: false });
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(1080, 1920, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02;
const esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 9 / 16, .1, 420), sol = new THREE.DirectionalLight('#fff', 3), cielo = new THREE.HemisphereLight('#fff', '#888', 1.4), contra = new THREE.DirectionalLight('#fff', .6);
sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; sol.shadow.radius = 3; esc.add(sol, sol.target, cielo, contra, contra.target);
const pm = new THREE.PMREMGenerator(r); esc.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
const grad = (...q) => { const k = document.createElement('canvas'); k.width = 8; k.height = 512; const x = k.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); q.forEach((s, i) => g.addColorStop(i / (q.length - 1), s)); x.fillStyle = g; x.fillRect(0, 0, 8, 512); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t; };
const rayos = (a, b) => { const k = document.createElement('canvas'); k.width = 540; k.height = 960; const x = k.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 540, 960); x.fillStyle = b; for (let i = 0; i < 18; i++) { x.beginPath(); x.moveTo(270, 440); x.arc(270, 440, 1100, i * Math.PI / 9, i * Math.PI / 9 + Math.PI / 18); x.fill(); } const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t; };
const LUZ = {
  dia: { f: grad('#2f9bf5', '#7cc9ff', '#d5f1ff'), n: ['#c4e8ff', 34, 230], s: ['#fff0d2', 3.3, [7, 13, 9]], h: ['#d3ebff', '#b79f86', 1.25], c: ['#ffe2b8', .5], e: .32 },
  frente: { f: grad('#2f9bf5', '#7cc9ff', '#d5f1ff'), n: ['#c4e8ff', 34, 230], s: ['#fff0d2', 3.2, [-9, 10, -4]], h: ['#dcefff', '#c4ad92', 1.35], c: ['#ffe2b8', .4], e: .32 },
  tarde: { f: grad('#4a86e8', '#ffb98a', '#ffe0b0'), n: ['#ffd9b0', 40, 240], s: ['#ffd9a0', 3.4, [9, 9, 9]], h: ['#ffe0cf', '#a98a86', 1.2], c: ['#ffb27a', .7], e: .3 },
  noche: { f: grad('#0d1538', '#26336e'), n: ['#26336e', 40, 200], s: ['#8fa6ff', 1.1, [-5, 9, 10]], h: ['#8496ea', '#5a4a7a', 1.45], c: ['#8fa6ff', .5], e: .12 },
  alto: { f: grad('#1d6fe0', '#57b6ff', '#a8e2ff'), n: ['#a8e2ff', 40, 200], s: ['#fff4dc', 3.2, [6, 10, 10]], h: ['#dff2ff', '#9fc4ea', 1.5], c: ['#fff', .5], e: .3 },
  nubes: { f: grad('#35238a', '#a349b8', '#ff86ae', '#ffc38a'), n: ['#ff9ec0', 26, 120], s: ['#ffd9ae', 3.0, [8, 10, 9]], h: ['#ffd3ee', '#a57ad8', 1.35], c: ['#ff8fd0', 1.1], e: .3 },
  oficina: { f: grad('#2a1420', '#4a2430'), n: ['#4a2430', 60, 200], s: ['#ffdca8', 3.0, [4, 9, 10]], h: ['#ffe6c4', '#6a3a34', 1.1], c: ['#ffcf7a', .8], e: .3 },
  papel: { f: rayos('#ff9f2e', '#ffb74d'), n: ['#fff', 200, 400], s: ['#fff4dc', 2.2, [3, 6, 10]], h: ['#fff', '#ffe0b0', 1.7], c: ['#fff', .2], e: .3 },
  papel2: { f: rayos('#12806c', '#1a9a83'), n: ['#fff', 200, 400], s: ['#fff4dc', 2.2, [3, 6, 10]], h: ['#fff', '#d0ffe8', 1.7], c: ['#fff', .2], e: .3 },
};
const sets = { pueblo: W.pueblo(esc), alcaldia: W.alcaldia(esc), cuarto: W.cuarto(esc), nubes: W.nubes(esc), aspiradora: W.aspiradora(esc), oficina: W.oficina(esc), mansion: W.mansion(esc) }; for (const n in conjuntos) sets[n] = conjuntos[n](esc); Object.assign(LUZ, luces(grad, rayos));
const G = { esc, cam, sets, p: elenco(esc), paloma: paloma(esc), perro: perro(esc), FX, c }; utileria(G); let D, PL;
window.preparar = d => { D = d; d.colorVoz = { beto: '#ffd92e', abuela: '#d9a3ff', facundo: '#ffb347', nina: '#ff9fd0', alcalde: '#7ff09a' }; const f = Object.fromEntries(d.frases.map(x => [x.id, x])); G.I = i => f[i].ini; G.Z = i => f[i].fin; G.W = (i, w) => d.palabras.find(p => p.id === i && p.n.startsWith(w)).ini; G.voz = (t, i) => t > f[i].ini - .03 && t < f[i].fin + .03 ? lim((d.env[Math.round(t * 30)] ?? 0) * 1.15) : 0; G.marcas = {}; PL = planos(G, d.total); window.marcas = G.marcas; return PL.map(p => [p.n, +p.a.toFixed(2), +p.b.toFixed(2)]); };
const v = new THREE.Vector3(); G.pantalla = (p) => { v.copy(p).project(cam); return [(v.x + 1) * 540, (1 - v.y) * 960]; };
window.cuadro = (t, portada) => {
  const q = portada ? G.portada : PL.find(p => t < p.b) ?? PL.at(-1), s = t - q.a, k = lim(s / (q.b - q.a)); TODOS.forEach(p => p.cero()); G.paloma.cero(); G.perro.cero(); G.limpia(); for (const n in sets) sets[n].visible = q.set.includes(n);
  const L = LUZ[q.luz ?? 'dia']; esc.background = L.f; esc.fog = new THREE.Fog(L.n[0], L.n[1], L.n[2]); sol.color.set(L.s[0]); sol.intensity = L.s[1]; cielo.color.set(L.h[0]); cielo.groundColor.set(L.h[1]); cielo.intensity = L.h[2]; contra.color.set(L.c[0]); contra.intensity = L.c[1]; esc.environmentIntensity = L.e;
  const m = q.act(t, s, k) ?? {}, h = q.mano ?? .035; cam.fov = m.fov ?? 40; cam.position.set(m.p[0] + S(t * 1.3) * h + (m.sac ? S(t * 71) * m.sac : 0), m.p[1] + S(t * 1.7 + 1) * h + (m.sac ? S(t * 83 + 1) * m.sac : 0), m.p[2]); cam.up.set(S(m.roll ?? 0), C(m.roll ?? 0), 0); cam.lookAt(...m.m); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const a = q.foco ?? m.m, R = q.radio ?? 11; sol.target.position.set(...a); sol.position.set(a[0] + L.s[2][0] * 2.2, a[1] + L.s[2][1] * 2.2, a[2] + L.s[2][2] * 2.2); contra.target.position.set(...a); contra.position.set(a[0] - L.s[2][0], a[1] + 4, a[2] - L.s[2][2]); const sc = sol.shadow.camera; sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.near = 1; sc.far = 90; sc.updateProjectionMatrix();
  TODOS.forEach(p => p.listo(t)); G.cierraParticulas(); r.render(esc, cam); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.drawImage(r.domElement, 0, 0); FX.vineta(c, q.vin ?? .28); q.encima?.(c, t, s, k); if (!q.sinSub) FX.subtitulos(c, D, t, q.subY); q.final?.(c, t, s, k);
};
}
