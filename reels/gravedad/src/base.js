// Utilidades: materiales, cajas redondeadas, lotes de geometría fija, texturas y azar con semilla.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { THREE };

export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mez = (a, b, k) => a + (b - a) * k;
export const paso = (t, a, b) => lim((t - a) / (b - a));
export const suave = k => (k = lim(k), k * k * (3 - 2 * k));
export const sale = k => 1 - Math.pow(1 - lim(k), 3);
export const entra = k => Math.pow(lim(k), 3);
export const rebote = k => { k = lim(k); const c = 1.70158 * 1.3; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const elastico = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + Math.pow(2, -9 * k) * Math.sin((k * 9 - .75) * 2.094);
export const azar = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const S = Math.sin, C = Math.cos, PI = Math.PI;

const gC = new Map(), mC = new Map();
export function geoCaja(w, h, d, r = .06, seg = 2) {
  const k = [w, h, d, r, seg].map(x => +x.toFixed(3)).join();
  if (!gC.has(k)) gC.set(k, r > 0 ? new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d));
  return gC.get(k);
}
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!mC.has(k)) mC.set(k, new THREE.MeshStandardMaterial({ color, roughness: o.ru ?? .52, metalness: o.me ?? 0, emissive: o.em ?? '#000', emissiveIntensity: o.ei ?? 1, transparent: o.op !== undefined, opacity: o.op ?? 1, side: o.dos ? THREE.DoubleSide : THREE.FrontSide, flatShading: !!o.plano }));
  return mC.get(k);
}
export function malla(geo, m, x = 0, y = 0, z = 0, padre) {
  const q = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; if (padre) padre.add(q); return q;
}
export const caja = (w, h, d, m, x, y, z, padre, r) => malla(geoCaja(w, h, d, r), m, x, y, z, padre);
export const esfera = (r, m, x, y, z, padre, n = 18) => malla(new THREE.SphereGeometry(r, n, Math.round(n * .7)), m, x, y, z, padre);
export const cil = (a, b, h, m, x, y, z, padre, n = 18) => malla(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z, padre);
export function grupo(padre, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (padre) padre.add(g); return g; }

// Junta miles de piezas fijas en una sola malla con color por vértice.
export class Lote {
  constructor() { this.g = []; this.pila = [new THREE.Matrix4()]; }
  en(x, y, z, ry, fn) { const m = new THREE.Matrix4().makeRotationY(ry); m.setPosition(x, y, z); this.pila.push(this.pila.at(-1).clone().multiply(m)); fn(); this.pila.pop(); }
  geo(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    g = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
    g.applyMatrix4(this.pila.at(-1).clone().multiply(m)); const n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.g.push(g); return this;
  }
  caja(w, h, d, color, x, y, z, o = {}) { return this.geo(geoCaja(w, h, d, o.r ?? .05, o.s ?? 1), color, x, y, z, o.rx, o.ry, o.rz); }
  malla(o = {}) { const m = new THREE.Mesh(mergeGeometries(this.g), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.ru ?? .7, side: o.dos ? THREE.DoubleSide : THREE.FrontSide, flatShading: !!o.plano, emissive: o.em ?? '#000', emissiveIntensity: o.ei ?? 1 })); m.castShadow = o.sombra ?? true; m.receiveShadow = true; this.g = []; return m; }
}
export function tela(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export function letrero(w, h, fn, o = {}) { // placa plana con textura
  const t = tela(o.px ?? 512, Math.round((o.px ?? 512) * h / w), fn), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .6, transparent: !!o.trans, side: o.dos ? THREE.DoubleSide : THREE.FrontSide, emissive: o.luz ? '#fff' : '#000', emissiveMap: o.luz ? t : null, emissiveIntensity: o.luz ?? 0 }));
  m.receiveShadow = true; return m;
}
export const F = 'Lilita';
export function texto(c, s, x, y, px, color = '#fff', borde, gr = px * .16, rot = 0, esc = 1, al = 'center', giroX = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(esc * giroX, esc); c.font = `${px}px ${F}`; c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (borde) { c.strokeStyle = borde; c.lineWidth = gr; c.strokeText(s, 0, 0); } c.fillStyle = color; c.fillText(s, 0, 0); c.restore();
}
export function rect(c, x, y, w, h, r, color, borde, gr = 6) { c.beginPath(); c.roundRect(x, y, w, h, r); if (color) { c.fillStyle = color; c.fill(); } if (borde) { c.strokeStyle = borde; c.lineWidth = gr; c.stroke(); } }
