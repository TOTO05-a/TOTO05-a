import { arranca } from '../../gravedad/src/motor.js';
import { bolsa, playa } from './mundo.js';
import { planos, utileria } from './escenas.js';
arranca({ planos, utileria, conjuntos: { bolsa, playa }, luces: (grad, rayos) => ({
  papel3: { f: rayos('#ff7a3c', '#ff9a4f'), n: ['#fff', 200, 400], s: ['#fff4dc', 2.2, [3, 6, 10]], h: ['#fff', '#ffe0b0', 1.7], c: ['#fff', .2], e: .3 },
  playa: { f: grad('#1c8fe8', '#5fc4ff', '#d9f5ff'), n: ['#d9f5ff', 60, 300], s: ['#fff1c8', 3.5, [6, 13, 9]], h: ['#dcf3ff', '#e0c08a', 1.35], c: ['#ffe2b8', .5], e: .34 },
  duelo: { f: grad('#e2562c', '#ff9d4a', '#ffd98a'), n: ['#ffb56b', 18, 120], s: ['#ffc07a', 3.6, [-9, 7, 6]], h: ['#ffd2a8', '#8a5a4a', 1.05], c: ['#ff8a4a', 1.1], e: .28 },
  lejos: { f: grad('#2f9bf5', '#7cc9ff', '#e6f8ff'), n: ['#d5f1ff', 90, 420], s: ['#fff0d2', 3.2, [9, 14, 16]], h: ['#e3f3ff', '#b7b08a', 1.35], c: ['#ffe2b8', .4], e: .5 },
}) });
