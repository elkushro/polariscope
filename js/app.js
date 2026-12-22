// Polariscope: page code. All maths lives in mechanics.js (shared, tested).
import { stress2D, rosette, strainAt, wrap90, GAUGE_ANGLES } from './mechanics.js';
import { STRESS_CASES, ROSETTE_CASES } from './cases.js';
import { fringeColor } from './fringe.js';

const $ = (id) => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const DEG = Math.PI / 180;
const css = getComputedStyle(document.documentElement);
const C = Object.fromEntries(['ink', 'ink-2', 'hair', 'accent', 'sigma', 'tau', 'eps2', 'surface-2']
  .map((k) => [k, css.getPropertyValue('--' + k).trim()]));

const fmt = (v, d = 2) => {
  if (!Number.isFinite(v)) return '—';
  const s = v.toFixed(d);
  return Number(s) === 0 ? (0).toFixed(d) : s;
};

// ---------- svg helpers ----------
function el(name, attrs = {}, parent) {
  const n = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}
function text(parent, x, y, str, attrs = {}) { const t = el('text', { x, y, ...attrs }, parent); t.textContent = str; return t; }
function arrow(parent, x1, y1, x2, y2, color, width = 2) {
  el('line', { x1, y1, x2, y2, stroke: color, 'stroke-width': width, 'stroke-linecap': 'round' }, parent);
  const a = Math.atan2(y2 - y1, x2 - x1), L = 8, W = 4.5;
  const p = [[x2, y2],
    [x2 - L * Math.cos(a) + W * Math.sin(a), y2 - L * Math.sin(a) - W * Math.cos(a)],
    [x2 - L * Math.cos(a) - W * Math.sin(a), y2 - L * Math.sin(a) + W * Math.cos(a)]];
  el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill: color }, parent);
}
const clear = (svg) => { while (svg.firstChild) svg.removeChild(svg.firstChild); };

// ---------- state <-> URL ----------
const STRESS_IDS = ['sx', 'sy', 'txy', 'theta'];
const ROS_IDS = ['ea', 'eb', 'ec', 'E', 'nu'];
const POL_IDS = ['tm', 'fs'];
let mode = 'stress';

function readState() {
  const p = new URLSearchParams(location.hash.slice(1));
  if (p.get('m') === 'rosette' || p.get('m') === 'validation') mode = p.get('m');
  for (const id of [...STRESS_IDS, ...ROS_IDS, ...POL_IDS]) if (p.has(id) && Number.isFinite(Number(p.get(id)))) $(id).value = p.get(id);
  if (p.get('r') === 'delta' || p.get('r') === 'rect') document.querySelector(`input[name=rtype][value=${p.get('r')}]`).checked = true;
}
function writeState() {
  const p = new URLSearchParams({ m: mode });
  const ids = mode === 'stress' ? STRESS_IDS : ROS_IDS;
  for (const id of [...ids, ...POL_IDS]) p.set(id, $(id).value);
  if (mode === 'rosette') p.set('r', rtype());
  history.replaceState(null, '', '#' + p.toString());
}

function nums(ids, errEl) {
  const out = {}; let bad = false;
  for (const id of ids) {
    const n = $(id), v = n.value.trim() === '' ? NaN : Number(n.value);
    n.setAttribute('aria-invalid', String(!Number.isFinite(v)));
    if (!Number.isFinite(v)) bad = true;
    out[id] = v;
  }
  if (errEl) errEl.textContent = bad ? 'Every field needs a number.' : '';
  return bad ? null : out;
}

// ---------- Mohr's circle ----------
function drawMohr(svg, o) {
  clear(svg);
  const W = 560, H = 480, m = 56;
  const pw = W - 2 * m, ph = H - 2 * m;
  const xmin = Math.min(o.avg - o.R, 0), xmax = Math.max(o.avg + o.R, 0);
  const spanX = Math.max(xmax - xmin, 1e-12), spanY = Math.max(2 * o.R, 1e-12);
  let k = Math.min(pw / spanX, ph / spanY);
  if (o.R === 0 && xmax === xmin) k = 1;
  const left = m + (pw - spanX * k) / 2, cy = H / 2;
  const X = (s) => left + (s - xmin) * k, Y = (t) => cy + t * k;

  // axes
  el('line', { x1: 8, y1: cy, x2: W - 8, y2: cy, stroke: C.hair }, svg);
  el('line', { x1: X(0), y1: 8, x2: X(0), y2: H - 8, stroke: C.hair }, svg);
  text(svg, W - 10, cy + 22, o.xName, { 'text-anchor': 'end', class: 'muted' });
  text(svg, X(0) + 8, H - 12, `${o.yName} ↓`, { class: 'muted' });

  // the circle: a thin ring, no fill
  const cx = X(o.avg), r = Math.max(o.R * k, 0.5);
  el('circle', { cx, cy, r, fill: 'none', stroke: C.ink, 'stroke-width': 1.25, opacity: 0.85 }, svg);
  el('circle', { cx, cy, r: 2.5, fill: C['ink-2'] }, svg);
  text(svg, cx, cy + 20, `C ${fmt(o.avg, 1)}`, { 'text-anchor': 'middle', class: 'muted' });

  for (const [v, lab, side] of [[o.avg + o.R, o.p1, 1], [o.avg - o.R, o.p2, -1]]) {
    el('circle', { cx: X(v), cy, r: 4, fill: C.sigma }, svg);
    text(svg, X(v) + side * 8, cy - 8, `${lab} ${fmt(v, 1)}`, { 'text-anchor': side > 0 ? 'start' : 'end', style: `fill:${C.sigma}` });
  }
  el('circle', { cx, cy: Y(-o.R), r: 3.5, fill: C.tau }, svg);
  text(svg, cx, Y(-o.R) - 10, `${o.smax} ${fmt(o.R, 1)}`, { 'text-anchor': 'middle', style: `fill:${C.tau}` });

  if (o.pair) el('line', { x1: X(o.pts[0].x), y1: Y(o.pts[0].y), x2: X(o.pts[1].x), y2: Y(o.pts[1].y), stroke: C['ink-2'], 'stroke-dasharray': '3 4' }, svg);
  for (const p of o.pts) {
    el('circle', { cx: X(p.x), cy: Y(p.y), r: 3.5, fill: C['ink-2'] }, svg);
    text(svg, X(p.x) + 8, Y(p.y) - 8, p.label, { class: 'muted' });
  }
  if (o.cur) {
    const px = X(o.cur.x), py = Y(o.cur.y);
    el('line', { x1: cx, y1: cy, x2: px, y2: py, stroke: C.ink, 'stroke-width': 1.5 }, svg);
    el('circle', { cx: px, cy: py, r: 18, fill: 'transparent', style: 'cursor:grab' }, svg); // bigger hit area
    el('circle', { cx: px, cy: py, r: 7, fill: C.ink, stroke: C['surface-2'], 'stroke-width': 3, style: 'cursor:grab', 'pointer-events': 'none' }, svg);
    const right = px >= cx;
    text(svg, px + (right ? 14 : -14), py + 18, o.cur.label, { 'text-anchor': right ? 'start' : 'end' });
  }
  return { cx, cy };
}

// ---------- element in a dark-field polariscope ----------
function drawElement(svg, theta, sxp, syp, txyp, tint) {
  clear(svg);
  const cx = 180, cy = 180, h = 58;
  const th = theta * DEG, c = Math.cos(th), s = Math.sin(th);
  const P = (u, w) => [cx + u * c - w * s, cy - (u * s + w * c)];

  el('line', { x1: 20, y1: cy, x2: 340, y2: cy, stroke: '#ffffff22', 'stroke-dasharray': '3 4' }, svg);
  el('line', { x1: cx, y1: 20, x2: cx, y2: 340, stroke: '#ffffff22', 'stroke-dasharray': '3 4' }, svg);
  text(svg, 336, cy - 6, 'x', { class: 'muted', 'text-anchor': 'end' });
  text(svg, cx + 6, 50, 'y', { class: 'muted' });
  const xa = P(160, 0);
  el('line', { x1: cx, y1: cy, x2: xa[0], y2: xa[1], stroke: '#ffffff55' }, svg);
  text(svg, xa[0] + 4, xa[1] - 4, "x′", { class: 'muted' });
  if (Math.abs(theta) > 0.5) { // the θ arc from x to x′
    const rr = 34, e = [cx + rr * c, cy - rr * s];
    el('path', { d: `M ${cx + rr} ${cy} A ${rr} ${rr} 0 0 ${theta > 0 ? 0 : 1} ${e[0]} ${e[1]}`, fill: 'none', stroke: '#ffffff88' }, svg);
  }

  const sq = [P(-h, -h), P(h, -h), P(h, h), P(-h, h)];
  el('polygon', { points: sq.map((p) => p.join(',')).join(' '), fill: tint, stroke: '#ffffffaa', 'stroke-width': 1 }, svg);

  const maxV = Math.max(Math.abs(sxp), Math.abs(syp), Math.abs(txyp), 1e-9);
  const len = (v) => (Math.abs(v) < 1e-9 ? 0 : 18 + 36 * Math.abs(v) / maxV);
  const normal = (v, du, dw, label) => {
    const L = len(v); if (!L) return;
    for (const g of [1, -1]) {
      const a = [g * du * (h + 6), g * dw * (h + 6)], b = [g * du * (h + 6 + L), g * dw * (h + 6 + L)];
      const [p, q] = v >= 0 ? [a, b] : [b, a];
      arrow(svg, ...P(...p), ...P(...q), C.sigma);
    }
    const d = h + 12 + L, t = P(du * d - dw * 20, dw * d - du * 20);
    text(svg, t[0], t[1] + 4, `${label} ${fmt(v, 1)}`, { 'text-anchor': 'middle', style: `fill:${C.sigma}` });
  };
  normal(sxp, 1, 0, 'σx′');
  normal(syp, 0, 1, 'σy′');
  const L = len(txyp);
  if (L) {
    const g = Math.sign(txyp), off = h + 2, hl = Math.min(L, 2 * h - 10) / 2;
    for (const [a, b] of [[[off, -g * hl], [off, g * hl]], [[-off, g * hl], [-off, -g * hl]], [[-g * hl, off], [g * hl, off]], [[g * hl, -off], [-g * hl, -off]]])
      arrow(svg, ...P(...a), ...P(...b), C.tau);
    text(svg, 14, 346, `τx′y′ ${fmt(txyp, 1)} MPa`, { style: `fill:${C.tau}` });
  }
  text(svg, 14, 24, `x′ at θ ${fmt(theta, 1)}° (CCW from x)`, { class: 'muted' });
}

function polariscope(s1, s2) {
  const v = nums(POL_IDS);
  if (!v || !(v.fs > 0) || !(v.tm > 0)) { $('fringe').textContent = 'Set t and fσ above zero to see fringes.'; return '#000'; }
  const N = Math.abs(s1 - s2) * v.tm / v.fs; // MPa = N/mm², t mm, fσ N/mm
  $('fringe').innerHTML = `Fringe order <b>N = ${fmt(N, 2)}</b> for a ${fmt(v.tm, 1)} mm model with f<sub>σ</sub> ${fmt(v.fs, 0)} N/mm.`;
  return fringeColor(N);
}

const dl = (rows) => rows.map((r) => r === 'gap' ? '<div class="gap"></div>'
  : `<dt>${r[0]}</dt><dd class="${r[3] || ''}">${r[1]}<small>${r[2] || ''}</small></dd>`).join('');

// ---------- stress mode ----------
let mohrGeom = null, lastStress = null;
function updateStress() {
  const v = nums(STRESS_IDS, $('stressErr'));
  if (!v) return;
  $('thetaSlider').value = wrap90(v.theta);
  const r = stress2D(v.sx, v.sy, v.txy, v.theta);
  lastStress = { v, r };
  mohrGeom = drawMohr($('mohr'), {
    avg: r.avg, R: r.R, p1: 'σ₁', p2: 'σ₂', smax: 'τmax', pair: true, xName: 'σ', yName: 'τ',
    pts: [{ x: v.sx, y: v.txy, label: 'X' }, { x: v.sy, y: -v.txy, label: 'Y' }],
    cur: { x: r.sxp, y: r.txyp, label: `θ ${fmt(v.theta, 1)}°` },
  });
  drawElement($('element'), v.theta, r.sxp, r.syp, r.txyp, polariscope(r.s1, r.s2));
  $('read').innerHTML = dl([
    ['σ<sub>1</sub>', fmt(r.s1), 'MPa', 'big'], ['σ<sub>2</sub>', fmt(r.s2), 'MPa', 'big'],
    ['θ<sub>p1</sub>, x to σ<sub>1</sub>', fmt(r.thetaP1), '°'], ['θ<sub>p2</sub>, x to σ<sub>2</sub>', fmt(r.thetaP2), '°'], 'gap',
    ['τ<sub>max</sub> in plane', fmt(r.tauMax), 'MPa', 'big'], ['σ<sub>avg</sub> on that plane', fmt(r.avg), 'MPa'], ['θ<sub>s</sub>, plane of +τ<sub>max</sub>', fmt(r.thetaS), '°'], 'gap',
    [`σ<sub>x′</sub> at θ ${fmt(v.theta, 1)}°`, fmt(r.sxp), 'MPa'], ['τ<sub>x′y′</sub>', fmt(r.txyp), 'MPa'], ['σ<sub>y′</sub>', fmt(r.syp), 'MPa'],
    ['Check: σ<sub>x′</sub> + σ<sub>y′</sub> = σ<sub>x</sub> + σ<sub>y</sub>', `${fmt(r.sxp + r.syp)} = ${fmt(v.sx + v.sy)}`, ''],
  ]);
  $('elCap').textContent = 'Element at θ (x′ axis), counter-clockwise from x. Arrows show the actual direction of each stress, values in MPa.';
  $('mohrCap').textContent = 'σ to the right, τ positive downward, so the point turns 2θ the same way the element turns θ. Drag the white dot.';
  writeState();
}

(function drag() {
  const svg = $('mohr');
  let on = false;
  const move = (e) => {
    if (mode !== 'stress' || !mohrGeom || !lastStress) return;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const dx = p.x - mohrGeom.cx, dy = p.y - mohrGeom.cy;
    if (Math.hypot(dx, dy) < 2) return;
    $('theta').value = Math.round(wrap90(Math.atan2(-dy, dx) / DEG / 2 + lastStress.r.thetaP1) * 10) / 10;
    updateStress();
  };
  svg.addEventListener('pointerdown', (e) => { if (mode !== 'stress') return; on = true; svg.setPointerCapture(e.pointerId); move(e); });
  svg.addEventListener('pointermove', (e) => on && move(e));
  svg.addEventListener('pointerup', () => { on = false; });
  svg.addEventListener('pointercancel', () => { on = false; });
})();

// ---------- rosette mode ----------
const rtype = () => document.querySelector('input[name=rtype]:checked').value;
let lastRos = null;
function updateRosette() {
  const type = rtype(), angs = GAUGE_ANGLES[type];
  ['la', 'lb', 'lc'].forEach((id, i) => { $(id).textContent = angs[i] + '°'; });
  const v = nums(ROS_IDS, $('rosErr'));
  if (!v) return;
  if (!(v.E > 0)) { $('rosErr').textContent = 'E has to be above zero.'; return; }
  if (!(v.nu > -1 && v.nu < 0.5)) { $('rosErr').textContent = 'ν has to be between −1 and 0.5.'; return; }
  const q = rosette(type, v.ea * 1e-6, v.eb * 1e-6, v.ec * 1e-6, v.E * 1000, v.nu);
  lastRos = { type, v, q };
  const ue = (x) => fmt(x * 1e6, 1);
  const pts = angs.map((a, i) => {
    const t = 2 * a * DEG;
    return { x: strainAt(q.ex, q.ey, q.gxy, a) * 1e6, y: (-(q.ex - q.ey) / 2 * Math.sin(t) + q.gxy / 2 * Math.cos(t)) * 1e6, label: 'abc'[i] };
  });
  drawMohr($('mohr'), { avg: q.avg * 1e6, R: q.R * 1e6, p1: 'ε₁', p2: 'ε₂', smax: 'γmax/2', xName: 'ε', yName: 'γ/2', pts });
  $('mohrCap').textContent = 'Mohr’s circle of strain in µε, γ/2 positive downward. Points a, b, c are the three gauges.';
  drawRosetteScope($('element'), type, q, [v.ea, v.eb, v.ec]);
  $('elCap').textContent = 'Gauges a, b, c on the part. ε₁ and ε₂ arrows show the principal strain directions, counter-clockwise from gauge a (the x axis).';
  $('read').innerHTML = dl([
    ['ε<sub>1</sub>', ue(q.e1), 'µε', 'big'], ['ε<sub>2</sub>', ue(q.e2), 'µε', 'big'], ['θ<sub>p1</sub>, x to ε<sub>1</sub>', fmt(q.thetaP1), '°'], ['θ<sub>p2</sub>, x to ε<sub>2</sub>', fmt(q.thetaP2), '°'], ['γ<sub>max</sub> in plane', ue(q.gammaMax), 'µε'], 'gap',
    ['ε<sub>x</sub>', ue(q.ex), 'µε'], ['ε<sub>y</sub>', ue(q.ey), 'µε'], ['γ<sub>xy</sub>, engineering shear', ue(q.gxy), 'µε'], ['ε<sub>z</sub>, out of plane', ue(q.ez), 'µε'], 'gap',
    ['σ<sub>1</sub>', fmt(q.s1), 'MPa', 'big'], ['σ<sub>2</sub>', fmt(q.s2), 'MPa', 'big'], ['σ<sub>x</sub>', fmt(q.sx), 'MPa'], ['σ<sub>y</sub>', fmt(q.sy), 'MPa'], ['τ<sub>xy</sub>', fmt(q.txy), 'MPa'], ['τ<sub>max</sub> = (σ<sub>1</sub> − σ<sub>2</sub>)/2', fmt((q.s1 - q.s2) / 2), 'MPa'], ['G = E / 2(1+ν)', fmt(q.G / 1000), 'GPa'],
  ]);
  writeState();
}

function drawRosetteScope(svg, type, q, readings = []) {
  clear(svg);
  const cx = 180, cy = 185, Lg = 110;
  const P = (d, r) => [cx + r * Math.cos(d * DEG), cy - r * Math.sin(d * DEG)];
  // the gauge foil sits on a part seen through the polariscope
  el('circle', { cx, cy, r: Lg + 22, fill: polariscope(q.s1, q.s2), opacity: 0.9 }, svg);
  GAUGE_ANGLES[type].forEach((a, i) => {
    const p = P(a, -Lg * 0.15), e = P(a, Lg);
    el('line', { x1: p[0], y1: p[1], x2: e[0], y2: e[1], stroke: '#000000aa', 'stroke-width': 9, 'stroke-linecap': 'round' }, svg);
    el('line', { x1: p[0], y1: p[1], x2: e[0], y2: e[1], stroke: '#ffffffdd', 'stroke-width': 2, 'stroke-linecap': 'round' }, svg);
    const t = P(a, Lg + 38);
    text(svg, t[0], t[1] + 5, 'abc'[i], { 'text-anchor': 'middle' });
  });
  [[q.thetaP1, C.sigma, 'ε₁'], [q.thetaP1 + 90, C.eps2, 'ε₂']].forEach(([a, col, lab]) => {
    const b = P(a, Lg * 0.75), b2 = P(a + 180, Lg * 0.75);
    el('line', { x1: b2[0], y1: b2[1], x2: b[0], y2: b[1], stroke: col, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
    arrow(svg, cx, cy, ...b, col, 2.2);
    const t = P(a, Lg * 0.75 + 16);
    text(svg, t[0], t[1] + 5, lab, { 'text-anchor': 'middle', style: `fill:${col}` });
  });
  GAUGE_ANGLES[type].forEach((a, i) => text(svg, 14, 22 + i * 16, `${'abc'[i]} ${a}°: ${fmt(readings[i], 0)} µε`, { class: 'muted', 'font-size': 11 }));
  text(svg, 14, 330, `ε₁ ${fmt(q.e1 * 1e6, 1)} µε at ${fmt(q.thetaP1, 1)}°`, { style: `fill:${C.sigma}`, 'font-size': 11 });
  text(svg, 14, 346, `ε₂ ${fmt(q.e2 * 1e6, 1)} µε at ${fmt(q.thetaP2, 1)}°`, { style: `fill:${C.eps2}`, 'font-size': 11 });
}

// ---------- modes, keys, clipboard ----------
function setMode(m) {
  mode = m;
  document.querySelectorAll('.modes button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.mode === m)));
  const val = m === 'validation';
  document.querySelector('.bench').hidden = val;
  $('validation').hidden = !val;
  if (val) { history.replaceState(null, '', '#m=validation'); window.scrollTo(0, 0); return; }
  document.querySelectorAll('[data-show]').forEach((s) => { s.hidden = s.dataset.show !== m; });
  $('element').setAttribute('aria-label', m === 'stress' ? 'Rotated element in a dark-field polariscope' : 'Rosette gauges and principal strain directions');
  refresh();
}
const refresh = () => (mode === 'stress' ? updateStress() : mode === 'rosette' ? updateRosette() : null);

function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 1600);
}
async function copy(str, msg) {
  try { await navigator.clipboard.writeText(str); toast(msg); }
  catch { toast('Copy was blocked by the browser.'); }
}
function snapshot() {
  const round = (o) => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, typeof x === 'number' ? Number(x.toPrecision(6)) : x]));
  if (mode === 'validation') return { mode, note: 'Open Stress or Rosette to copy results.' };
  if (mode === 'stress' && lastStress) return { mode, units: 'MPa, degrees', input: lastStress.v, result: round(lastStress.r) };
  if (lastRos) {
    const q = lastRos.q, micro = ['ex', 'ey', 'gxy', 'avg', 'R', 'e1', 'e2', 'gammaMax', 'ez'];
    const res = { ...q }; for (const k of micro) res[k] = q[k] * 1e6;
    return { mode, rosette: lastRos.type, units: 'strain µε, stress MPa, G MPa, degrees', input: lastRos.v, result: round(res) };
  }
  return {};
}

document.querySelectorAll('.modes button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
STRESS_IDS.forEach((id) => $(id).addEventListener('input', updateStress));
ROS_IDS.forEach((id) => $(id).addEventListener('input', updateRosette));
POL_IDS.forEach((id) => $(id).addEventListener('input', refresh));
document.querySelectorAll('input[name=rtype]').forEach((r) => r.addEventListener('change', updateRosette));
$('thetaSlider').addEventListener('input', (e) => { $('theta').value = e.target.value; updateStress(); });
document.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
  const c = STRESS_CASES.find((x) => x.id === b.dataset.preset).input;
  for (const k of STRESS_IDS) $(k).value = c[k];
  updateStress();
}));
document.querySelectorAll('[data-rpreset]').forEach((b) => b.addEventListener('click', () => {
  const c = ROSETTE_CASES.find((x) => x.id === b.dataset.rpreset).input;
  document.querySelector(`input[name=rtype][value=${c.type}]`).checked = true;
  for (const k of ROS_IDS) $(k).value = c[k];
  updateRosette();
}));
$('copyLink').addEventListener('click', () => copy(location.href, 'Link copied'));
$('copyJson').addEventListener('click', () => copy(JSON.stringify(snapshot(), null, 2), 'JSON copied'));
function toggleHelp(force) {
  const h = $('help'), show = force ?? h.hidden;
  h.hidden = !show; $('helpBtn').setAttribute('aria-expanded', String(show));
}
$('helpBtn').addEventListener('click', () => toggleHelp());

document.addEventListener('keydown', (e) => {
  if (e.target.matches?.('input') || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === '1') setMode('stress');
  else if (k === '2') setMode('rosette');
  else if (k === '3') setMode('validation');
  else if ((k === '[' || k === ']' || k === '{' || k === '}') && mode === 'stress') {
    const step = (e.shiftKey ? 5 : 1) * (k === '[' || k === '{' ? -1 : 1);
    $('theta').value = Math.round(wrap90(Number($('theta').value) + step) * 10) / 10;
    updateStress();
  } else if (k === 'l' || k === 'L') $('copyLink').click();
  else if (k === 'j' || k === 'J') $('copyJson').click();
  else if (k === '?') toggleHelp();
  else if (k === 'Escape') toggleHelp(false);
  else return;
  e.preventDefault();
});

// ---------- self-check against the hand-worked cases ----------
(function selfCheck() {
  let pass = 0, total = 0;
  for (const c of STRESS_CASES) {
    const i = c.input, r = stress2D(i.sx, i.sy, i.txy, i.theta);
    for (const [k, e] of Object.entries(c.expect)) { total++; if (Math.abs(r[k] - e) <= 0.05) pass++; }
  }
  const micro = new Set(['ex', 'ey', 'gxy', 'e1', 'e2']);
  for (const c of ROSETTE_CASES) {
    const i = c.input, q = rosette(i.type, i.ea * 1e-6, i.eb * 1e-6, i.ec * 1e-6, i.E * 1000, i.nu);
    for (const [k, e] of Object.entries(c.expect)) { total++; if (Math.abs((micro.has(k) ? q[k] * 1e6 : q[k]) - e) <= 0.05) pass++; }
  }
  const s = $('selfcheck');
  s.textContent = `Self-check: ${pass} of ${total} hand-worked values match`;
  s.classList.toggle('bad', pass !== total);
})();

// ---------- validation: hand-worked cases run live ----------
(function renderValidation() {
  const TOL = 0.05, micro = new Set(['ex', 'ey', 'gxy', 'e1', 'e2']);
  const names = { s1: 'σ₁', s2: 'σ₂', thetaP1: 'θp1', tauMax: 'τmax', sxp: 'σx′', syp: 'σy′', txyp: 'τx′y′',
    ex: 'εx', ey: 'εy', gxy: 'γxy', e1: 'ε₁', e2: 'ε₂' };
  const unit = (k) => (k === 'thetaP1' ? '°' : micro.has(k) ? 'µε' : 'MPa');
  let html = '', pass = 0, total = 0;
  const card = (c, kind, inputs, rows) => {
    html += `<article class="case"><header><span class="id">${c.id}</span><h2>${c.name}</h2>
      <button class="ghost" data-open="${kind}:${c.id}">Load on the bench</button></header>
      <p class="in">${inputs}</p><div class="tw"><table><thead><tr><th>Quantity</th><th>Hand</th><th>App</th><th>Δ</th><th></th></tr></thead><tbody>`;
    for (const [k, exp, got] of rows) {
      const d = got - exp, ok = Math.abs(d) <= TOL; total++; if (ok) pass++;
      html += `<tr><td>${names[k] || k} <small>${unit(k)}</small></td><td>${fmt(exp)}</td><td>${fmt(got, 4)}</td><td>${fmt(d, 4)}</td><td class="${ok ? 'ok' : 'bad'}">${ok ? 'pass' : 'fail'}</td></tr>`;
    }
    html += '</tbody></table></div></article>';
  };
  for (const c of STRESS_CASES) {
    const i = c.input, r = stress2D(i.sx, i.sy, i.txy, i.theta);
    card(c, 'S', `σx ${i.sx} · σy ${i.sy} · τxy ${i.txy} MPa · θ ${i.theta}°`, Object.entries(c.expect).map(([k, e]) => [k, e, r[k]]));
  }
  for (const c of ROSETTE_CASES) {
    const i = c.input, q = rosette(i.type, i.ea * 1e-6, i.eb * 1e-6, i.ec * 1e-6, i.E * 1000, i.nu);
    card(c, 'R', `${i.type === 'rect' ? '0/45/90°' : '0/60/120°'} · εa ${i.ea} · εb ${i.eb} · εc ${i.ec} µε · E ${i.E} GPa · ν ${i.nu}`,
      Object.entries(c.expect).map(([k, e]) => [k, e, micro.has(k) ? q[k] * 1e6 : q[k]]));
  }
  $('valOut').innerHTML = `<p class="sum ${pass === total ? 'ok' : 'bad'}">${pass} of ${total} values agree with the hand calculations.</p><div class="cases">${html}</div>`;
})();

document.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]');
  if (go) return setMode(go.dataset.go);
  const op = e.target.closest('[data-open]');
  if (!op) return;
  const [kind, id] = op.dataset.open.split(':');
  if (kind === 'S') {
    const c = STRESS_CASES.find((x) => x.id === id).input;
    for (const k of STRESS_IDS) $(k).value = c[k];
    setMode('stress');
  } else {
    const c = ROSETTE_CASES.find((x) => x.id === id).input;
    document.querySelector(`input[name=rtype][value=${c.type}]`).checked = true;
    for (const k of ROS_IDS) $(k).value = c[k];
    setMode('rosette');
  }
});

readState();
setMode(mode);
