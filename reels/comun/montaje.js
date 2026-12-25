// Montaje común: tiempos, párpados, marcador de pistas, subtítulos y cortes. Cada episodio define escenas(add, i).
let D, F = {}, PLAN = [], BEATS = [];
const GOLD = '#ffd23f', RED = '#e0263c';
const wt = (id, w) => { const p = D.palabras.find(p => p.id === id && p.n.startsWith(w)); return p ? p.ini : F[id].ini; };
const tS = n => PLAN.find(p => p.n === n).a;
const blink = t => ((t + .7) % 3.1 < .13 ? 1 : 0);
const talk = t => .5 + .5 * Math.sin(t * 19);
function parpados(open, blur = 46) {
  const h = open * H * .5; c.fillStyle = '#05020b';
  [-1, 1].forEach(d => { c.save(); c.shadowColor = '#05020b'; c.shadowBlur = blur; c.beginPath(); c.moveTo(-200, H / 2 + d * H * 1.2); c.lineTo(-200, H / 2 + d * h * .1); c.quadraticCurveTo(W / 2, H / 2 + d * h * 1.95, W + 200, H / 2 + d * h * .1); c.lineTo(W + 200, H / 2 + d * H * 1.2); c.closePath(); c.fill(); c.restore(); });
}
const despertar = t => t < .55 ? lerp(.30, .46, eo(t / .55)) : t < .82 ? lerp(.46, .03, eio((t - .55) / .27)) : t < 1.5 ? lerp(.03, .72, eo((t - .82) / .68)) : t < 1.72 ? lerp(.72, .12, eio((t - 1.5) / .22)) : lerp(.12, 1.5, eo((t - 1.72) / .7));
function titulo(t) { const a = 1 - seg(t, 2.0, 2.4); txt('ADIVINA', 540, 262, 104, { c: '#fff', a, ls: 6, out: 20 }); txt('QUIÉN ERES', 540, 466, 190, { c: GOLD, a, k: 1 + .02 * Math.sin(t * 5), out: 16 }); tira('6 pistas', 540, 634, 60, { a }); }
function cuenta(t, T) { // 3, 2, 1
  const q = F.q.fin - F.q.ini + .15; if (t <= q) return; const cd = (T - q) / 3, i = Math.min(2, Math.floor((t - q) / cd)), k = (t - q) / cd - i;
  c.save(); c.translate(540, 1150); c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.fillStyle = 'rgba(12,4,20,.72)'; c.fill(); c.lineWidth = 22; c.strokeStyle = 'rgba(255,255,255,.2)'; c.stroke(); c.beginPath(); c.arc(0, 0, 150, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - (t - q) / (T - q))); c.strokeStyle = i === 2 ? RED : GOLD; c.lineCap = 'round'; c.stroke(); c.restore();
  txt(String(3 - i), 540, 1146, 200, { k: lerp(1.5, 1, eo(k * 3)), c: i === 2 ? '#ff5a5f' : '#fff', sh: '#000' }); tira('Escríbelo en los comentarios', 540, 1420, 58);
}
function preparar(data) {
  D = data; D.frases.forEach(f => F[f.id] = f); BEATS = D.kicks || []; const e = [];
  escenas((n, a, f, pista) => e.push({ n, a, f, pista }), id => F[id].ini - .1); e.forEach((s, k) => s.b = k + 1 < e.length ? e[k + 1].a : D.total); PLAN = e;
}
function hud(t, s) {
  if (!s.pista) return; const f = PLAN.find(p => p.pista === s.pista), k = back(seg(t - f.a, .02, .32));
  c.save(); c.translate(540, 216); c.scale(k, k); recorte(() => { c.rotate(-.025); poly([[-172, -56], [170, -60], [176, 56], [-166, 60]], RED, 8); }); c.rotate(-.025); txt('PISTA ' + s.pista, 0, 5, 82, { ls: 2, c: CREMA }); c.restore();
  for (let i = 0; i < 6; i++) { const on = i < s.pista, p = i === s.pista - 1 ? 1 + .35 * Math.exp(-(t - f.a) * 5) : 1; ell(540 + (i - 2.5) * 46, 318, 13 * p, 13 * p, on ? GOLD : 'rgba(20,8,30,.55)', 5); }
}
function subs(t) { // tiras de papel; la palabra que suena va sobre un trozo de color
  const g = D.grupos.find((g, i) => t >= g.ini - .05 && t < (D.grupos[i + 1] ? Math.min(D.grupos[i + 1].ini - .05, g.fin + .4) : g.fin + .4)); if (!g || g.id === 'rev' || g.id === 'cta') return;
  const size = 80, act = g.pal.findLast(p => t >= p.ini - .03), sp = 22, lines = [[]]; let w = 0; c.save(); c.font = `900 ${size}px Nunito`;
  g.pal.forEach(p => { const m = c.measureText(p.w).width; if (w + m > 830 && lines.at(-1).length) { lines.push([]); w = 0; } lines.at(-1).push({ ...p, m }); w += m + sp; });
  const k = lerp(.86, 1, back(seg(t, g.ini - .05, g.ini + .13))); c.translate(530, 1450); c.scale(k, k); c.textBaseline = 'middle'; c.textAlign = 'center'; const gi = Math.round(g.ini * 100);
  lines.forEach((L, li) => {
    const tot = L.reduce((a, p) => a + p.m + sp, -sp), h = 57, mx = tot / 2 + 38; c.save(); c.translate(0, (li - (lines.length - 1) / 2) * 122); c.rotate((rnd(gi + li * 7) - .5) * .03); c.beginPath();
    const P = []; for (let i = 0; i <= 8; i++) P.push([mx + (rnd(gi + i + li) - .5) * 15, -h + i * h / 4]); for (let i = 8; i >= 0; i--) P.push([-mx + (rnd(gi + i + 30 + li) - .5) * 15, -h + i * h / 4]); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
    c.save(); c.shadowColor = 'rgba(30,6,26,.6)'; c.shadowBlur = 18; c.shadowOffsetX = 5; c.shadowOffsetY = 11; c.fillStyle = CREMA; c.fill(); c.restore();
    let x = -tot / 2; L.forEach(p => { const on = act && act.ini === p.ini && t < p.fin + .25; if (on) { c.save(); c.translate(x + p.m / 2, 2); c.rotate((rnd(p.ini * 50) - .5) * .05); c.fillStyle = '#ffc62e'; c.fillRect(-p.m / 2 - 13, -45, p.m + 26, 90); c.restore(); } c.fillStyle = '#2f1426'; c.fillText(p.w, x + p.m / 2, 3); x += p.m + sp; }); c.restore();
  }); c.restore();
}
function cuadro(t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.clearRect(0, 0, W, H);
  TT = t; if (t < 0) return portada(); const s = PLAN.findLast(p => t >= p.a) || PLAN[0], lb = BEATS.findLast(b => b <= t), beat = lb === undefined ? 0 : Math.exp(-(t - lb) * 9), lt = t - s.a;
  const zi = s.a > 0 && !s.f.suave ? 1 + .13 * Math.exp(-lt * 15) : 1;
  c.save(); c.translate(W / 2, H / 2); c.scale(zi, zi); c.translate(-W / 2, -H / 2); s.f(lt, s.b - s.a, beat); c.restore(); hud(t, s); subs(t);
}
