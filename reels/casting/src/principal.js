// Casting: cada voz del guion habla en un plano con su número. Se elige por número.
import { arranca } from '../../gravedad/src/motor.js';
import { S, mez, paso, suave, elastico, texto, rect } from '../../gravedad/src/base.js';
import * as FX from '../../gravedad/src/efectos.js';
import guion from '../guion.json';

const COLOR = { beto: '#ffd92e', abuela: '#d9a3ff', alcalde: '#7ff09a', nina: '#ff9fd0', facundo: '#ffb347' };
const QUIEN = { beto: 'BETO', abuela: 'LA ABUELA', alcalde: 'EL ALCALDE', nina: 'LA NIÑA', facundo: 'DON FACUNDO' };
const TOMA = { // posición, cámara y conjunto de cada personaje
  beto: { set: 'pueblo', y: 0, cam: [[0, 2.15, 11.4], [0, 2.15, 6]], z: 6 },
  abuela: { set: 'pueblo', y: 0, cam: [[0, 1.85, 10.7], [0, 1.85, 6]], z: 6 },
  nina: { set: 'pueblo', y: 0, cam: [[0, 1.45, 9.8], [0, 1.48, 6]], z: 6 },
  facundo: { set: 'pueblo', y: 0, cam: [[0, 2.6, 13.0], [0, 2.6, 6]], z: 6 },
  alcalde: { set: 'oficina', luz: 'oficina', y: .55, cam: [[0, 3.3, 6.9], [0, 2.85, 0]], z: -.2 },
};
const planos = (G, total) => guion.map((g, i) => {
  const a = i ? G.I(g.id) - .22 : 0, b = i + 1 < guion.length ? G.I(guion[i + 1].id) - .22 : total, k = TOMA[g.q], q = G.p[g.q];
  return { n: g.id, a, b, set: [k.set], luz: k.luz, foco: [0, 1.5, k.z], radio: 8, subY: 1520, act(t, s) {
    const v = G.voz(t, g.id), u = S(t * 5.5) * v, w = S(t * 3.1 + i);
    q.pon(0, k.y, k.z, S(t * 1.1 + i) * .08).tronco(.05 * v, u * .05).mira(-.05 * v + .03 * w, .14 * S(t * 1.9 + i), .05 * w)
      .cara({ ojos: v > .55 ? 'grande' : 'normal', boca: v > .05 ? 'habla' : 'sonrisa', abre: Math.min(1, v * 1.1), ceja: g.q === 'alcalde' ? .55 : -.3 * v })
      .brazos([.45 + .75 * v, .2 + .25 * v, .7 + .7 * v], [.45 + .6 * v + .2 * u, .2 + .3 * v, .7 + .8 * v]);
    const [p, m] = k.cam, z = mez(1, .94, suave(s / (b - a)));
    return { p: [p[0], p[1], m[2] + (p[2] - m[2]) * z], m, fov: 38 };
  }, encima(c, t, s) {
    const e = mez(.7, 1, elastico(s / .45)), col = COLOR[g.q];
    c.save(); c.translate(540, 300); c.scale(e, e);
    rect(c, -330, -112, 660, 236, 60, 'rgba(15,10,25,.45)'); rect(c, -336, -124, 672, 236, 60, col, '#15111c', 12);
    texto(c, `VOZ ${g.num}`, 0, -2, 190, '#15111c'); c.restore();
    FX.etiqueta(c, `${QUIEN[g.q]} · ${g.nombre}`, 540, 486, paso(s, .06, .4), '#fff', '#15111c', 62, 0);
    if (g.ahora) FX.etiqueta(c, 'LA DE AHORA', 540, 1720, paso(s, .16, .5), '#ff5a4d', '#fff', 64, -.03);
  } };
});
arranca({ planos, utileria(G) { G.limpia = G.cierraParticulas = () => {}; } });
