/* design-animate runtime — window.A
 * Deterministic, time-driven animation over an SVG (vector design) or a raster image
 * wrapped in SVG. Every visual is a pure function of t, so the live preview and the
 * frame-by-frame GIF render are identical. See reference/api.md for the full API.
 */
(() => {
'use strict';
const NS = 'http://www.w3.org/2000/svg';
const svg = document.querySelector('#stage > svg');
const vb = svg.viewBox && svg.viewBox.baseVal;
const W = (vb && vb.width) || +svg.getAttribute('width');
const H = (vb && vb.height) || +svg.getAttribute('height');
const SKIP = new Set(['defs', 'style', 'title', 'desc', 'mask', 'clipPath', 'script', 'metadata']);
let defs = svg.querySelector(':scope > defs');
if (!defs) { defs = document.createElementNS(NS, 'defs'); svg.insertBefore(defs, svg.firstChild); }

// content root = innermost single <g> wrapper (Figma exports wrap everything in one clip group)
let root = svg;
for (;;) {
  const k = [...root.children].filter(e => !SKIP.has(e.tagName));
  if (k.length === 1 && k[0].tagName === 'g') root = k[0]; else break;
}
const warnings = [];
const warn = m => { warnings.push(m); console.warn('[A] ' + m); };

// ---------- tiny DOM helpers ----------
function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
let uid = 0;
const nid = p => `da-${p}-${++uid}`;
const fxLayer = el('g', { id: 'da-fx' }, svg);        // overlays always on top
const underLayer = el('g', { id: 'da-under' });         // optional: beneath content
root.insertBefore(underLayer, root.firstChild);

// bbox in svg user space (includes the element's own transforms)
function bbox(e) {
  const r = e.getBoundingClientRect(), m = svg.getScreenCTM().inverse();
  const a = new DOMPoint(r.left, r.top).matrixTransform(m), b = new DOMPoint(r.right, r.bottom).matrixTransform(m);
  return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
}

// ---------- math / easing ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, p) => a + (b - a) * p;
const TAU = Math.PI * 2;
const E = {
  linear: p => p,
  in: p => p * p * p,
  out: p => 1 - Math.pow(1 - p, 3),
  io: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  sine: p => .5 - .5 * Math.cos(Math.PI * p),
  expoIn: p => p <= 0 ? 0 : Math.pow(2, 10 * p - 10),
  expoOut: p => p >= 1 ? 1 : 1 - Math.pow(2, -10 * p),
  back: p => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
  bounce: p => {
    const n = 7.5625, d = 2.75;
    if (p < 1 / d) return n * p * p;
    if (p < 2 / d) return n * (p -= 1.5 / d) * p + .75;
    if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + .9375;
    return n * (p -= 2.625 / d) * p + .984375;
  },
  hump: p => Math.sin(Math.PI * clamp(p)),          // 0 → 1 → 0
};
const ease = e => typeof e === 'function' ? e : (E[e] || E.io);

// ---------- timeline ----------
let D = 8;
const tracks = [];
const track = fn => { tracks.push(fn); return fn; };
// start times: at (number | array) plus optional `every` repeats inside the loop
function starts(at = 0, every) {
  const base = Array.isArray(at) ? at : [at];
  if (!every) return base;
  const out = [];
  base.forEach(s => { for (let k = 0; s + k * every < D - 1e-9; k++) out.push(s + k * every); });
  return out;
}
// progress of a window [s, s+dur] at time t, wrapping across the loop seam; null when outside
function win(t, s, dur) {
  for (const tt of [t, t + D, t - D]) { const p = (tt - s) / dur; if (p >= 0 && p <= 1) return p; }
  return null;
}

// ---------- composed transform state (several presets can drive one target) ----------
const targets = new Set();
let S = new Map();
function st(g) {
  let s = S.get(g);
  if (!s) { s = { x: 0, y: 0, r: 0, s: 1, o: 1, glow: 0, glowColor: '', hidden: false }; S.set(g, s); }
  return s;
}
function applyState() {
  for (const g of targets) {
    const s = S.get(g);
    if (!s) { g.style.transform = ''; g.style.opacity = ''; g.style.filter = ''; g.style.visibility = ''; continue; }
    const moved = s.x || s.y || s.r || s.s !== 1;
    g.style.transform = moved ? `translate(${s.x}px,${s.y}px) rotate(${s.r}deg) scale(${Math.max(0, s.s)})` : '';
    g.style.opacity = s.o >= 1 ? '' : Math.max(0, s.o);
    g.style.visibility = s.o <= 0.002 || s.s <= 0.002 ? 'hidden' : '';
    g.style.filter = s.glow > 0.3 ? `drop-shadow(0 0 ${s.glow.toFixed(1)}px ${s.glowColor})` : '';
  }
}

// prepare a target: transform origin in absolute user units so rotation/scale pivot is exact
function prep(g, origin = 'center', box) {
  const b = box || bbox(g);
  let ox = b.cx, oy = b.cy;
  if (Array.isArray(origin)) { ox = b.x + b.w * origin[0]; oy = b.y + b.h * origin[1]; }
  else if (origin && typeof origin === 'object') { ox = origin.x; oy = origin.y; }
  else if (origin === 'bottom') oy = b.y + b.h;
  else if (origin === 'top') oy = b.y;
  else if (origin === 'left') ox = b.x;
  else if (origin === 'right') ox = b.x + b.w;
  g.style.transformBox = 'view-box';
  g.style.transformOrigin = `${ox}px ${oy}px`;
  Object.assign(g, { bb: b, cx: b.cx, cy: b.cy });
  targets.add(g);
  return g;
}

// ---------- selection (vector) ----------
const bbCache = new Map();
const bbOf = e => { if (!bbCache.has(e)) bbCache.set(e, bbox(e)); return bbCache.get(e); };
const items = () => [...root.children].filter(e => !SKIP.has(e.tagName) && !e.classList.contains('da-g') && !e.id.startsWith('da-'));
const leaves = () => [...root.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon,image,use,text')]
  .filter(e => !e.closest('defs,clipPath,mask,pattern,.da-g,#da-fx,#da-under'));
/* find(q) → elements. q fields (all optional, AND-ed):
 *  idx: n | [n..]        index in inventory.txt (content-root children)
 *  near: [x,y], r        bbox centre within r (default 30) of point
 *  inside: [x0,y0,x1,y1] bbox centre inside rect
 *  maxW/maxH/minW/minH   bbox size limits
 *  tag, fill, stroke     exact attribute match (fill/stroke case-insensitive)
 *  d: 'M12.3 4'          path data prefix
 *  deep: true            search every leaf shape instead of top-level children
 *  where: e => bool       custom predicate
 *  not: [elements]       exclude */
function find(q = {}) {
  const pool = q.deep ? leaves() : items();
  if (q.idx !== undefined) {
    const all = items(), ids = [].concat(q.idx);
    return ids.map(i => inventoryList[i]).filter(e => e && all.includes(e));
  }
  const up = v => (v || '').toString().toUpperCase();
  return pool.filter(e => {
    if (q.not && q.not.includes(e)) return false;
    if (q.where && !q.where(e)) return false;
    if (q.tag && e.tagName !== q.tag) return false;
    if (q.fill && up(e.getAttribute('fill')) !== up(q.fill)) return false;
    if (q.stroke && up(e.getAttribute('stroke')) !== up(q.stroke)) return false;
    if (q.d && !(e.getAttribute('d') || '').startsWith(q.d)) return false;
    if (q.attr && Object.entries(q.attr).some(([k, v]) => e.getAttribute(k) !== String(v))) return false;
    const b = bbOf(e);
    if (q.maxW && b.w > q.maxW) return false;
    if (q.maxH && b.h > q.maxH) return false;
    if (q.minW && b.w < q.minW) return false;
    if (q.minH && b.h < q.minH) return false;
    if (q.near && Math.hypot(b.cx - q.near[0], b.cy - q.near[1]) > (q.r || 30)) return false;
    if (q.inside && !(b.cx >= q.inside[0] && b.cx <= q.inside[2] && b.cy >= q.inside[1] && b.cy <= q.inside[3])) return false;
    return true;
  });
}
// wrap elements into one animatable group placed at the LAST member's z-position
function wrap(elems, opts = {}) {
  elems = [].concat(elems).filter(Boolean);
  if (!elems.length) { warn(`wrap(): nothing matched ${opts.label || ''}`); return null; }
  const order = elems.slice().sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  const g = el('g', { class: 'da-g' });
  order[order.length - 1].after(g);
  order.forEach(e => g.appendChild(e));
  return prep(g, opts.origin);
}
const pick = (q, opts = {}) => {
  const f = find(q);
  if (!f.length) warn(`pick(${JSON.stringify(q)}) matched nothing`);
  return f.length ? wrap(f, opts) : null;
};
const pickEach = (q, opts = {}) => find(q).map(e => wrap([e], opts));
const sprites = (ids, opts) => ids.map(i => sprite(i, opts));

// ---------- raster sprites ----------
let sampler = null;
const baseEl = svg.querySelector('#da-base');
const ready = (async () => {
  if (!baseEl) return;
  const img = new Image();
  img.src = baseEl.getAttribute('href');
  await img.decode();
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  sampler = c.getContext('2d', { willReadFrequently: true });
  sampler.drawImage(img, 0, 0, W, H);
})();
// average colour of a thin ring just outside a rect (used to cover a lifted sprite's hole)
function sample(x, y, w, h, pad = 4) {
  if (!sampler) return '#000';
  const pts = [];
  const grab = (xx, yy, ww, hh) => { const d = sampler.getImageData(Math.max(0, xx | 0), Math.max(0, yy | 0), Math.max(1, ww | 0), Math.max(1, hh | 0)).data; for (let i = 0; i < d.length; i += 4) pts.push([d[i], d[i + 1], d[i + 2]]); };
  grab(x - pad, y - pad, w + 2 * pad, 2); grab(x - pad, y + h + pad - 2, w + 2 * pad, 2);
  grab(x - pad, y, 2, h); grab(x + w + pad - 2, y, 2, h);
  const m = [0, 1, 2].map(i => Math.round(pts.reduce((a, p) => a + p[i], 0) / pts.length));
  return `rgb(${m.join(',')})`;
}
const spriteLayer = baseEl ? el('g', { id: 'da-sprites' }) : null;
if (spriteLayer) baseEl.after(spriteLayer);
/* sprite([x,y,w,h], {radius, cover, origin}) — cut a region of the raster into a movable layer.
 * cover: 'auto' | colour → paint over the original spot (needed when the sprite MOVES away;
 * pure scale-up pops/glows cover the original by themselves and need no cover). */
function sprite(r, opts = {}) {
  if (!baseEl) { warn('sprite() needs a raster design'); return null; }
  if (typeof r === 'number') { const id = r; r = (window.DA_BOXES || {})[id]; if (!r) { warn(`sprite(${id}): no such box id`); return null; } }
  const [x, y, w, h] = r, rad = opts.radius ?? Math.round(Math.min(r[2], r[3]) * .2);
  if (opts.cover) el('rect', { x, y, width: w, height: h, rx: rad, fill: opts.cover === 'auto' ? sample(x, y, w, h) : opts.cover }, spriteLayer);
  const id = nid('clip');
  el('rect', { x, y, width: w, height: h, rx: rad }, el('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs));
  const g = el('g', { class: 'da-g' }, spriteLayer);
  const inner = el('g', { 'clip-path': `url(#${id})` }, g);
  el('use', { href: '#da-base' }, inner);
  return prep(g, opts.origin, { x, y, w, h, cx: x + w / 2, cy: y + h / 2 });
}

// ---------- paths ----------
function path(d, parent = fxLayer) {
  const p = el('path', { d, fill: 'none', stroke: 'none' }, parent);
  p.len = p.getTotalLength();
  p.at = u => p.getPointAtLength(clamp(u) * p.len);
  return p;
}
const asPath = p => typeof p === 'string' ? path(p) : p;

// ---------- presets: transforms on targets ----------
const LOOPS = {
  bob:     (p, a) => ({ y: -6 * a * Math.sin(TAU * p) }),
  float:   (p, a) => ({ x: 4 * a * Math.sin(TAU * p), y: -5 * a * Math.sin(TAU * p * 2), s: 1 + .05 * a * Math.sin(TAU * p * 2) }),
  roll:    (p, a) => ({ x: 7 * a * Math.sin(TAU * p), y: -2.5 * a * Math.abs(Math.sin(TAU * p * 4)), r: -4 * a * Math.cos(TAU * p) }),
  hammer:  (p, a) => { let r = 0; if (p < .35) r = -28 * E.out(p / .35); else if (p < .45) r = -28 + 38 * ((p - .35) / .1) ** 2; else if (p < .7) r = 10 * (1 - E.out((p - .45) / .25)); return { r: r * a }; },
  spin:    (p, a) => ({ r: 360 * p * a }),
  swirl:   (p, a) => ({ r: 360 * E.io(p) * a }),
  wiggle:  (p, a) => ({ r: 6 * a * Math.sin(TAU * p * 2) * Math.max(0, Math.sin(TAU * p)) }),
  sway:    (p, a) => ({ r: 5 * a * Math.sin(TAU * p) }),
  breathe: (p, a) => ({ s: 1 + .06 * a * Math.sin(TAU * p) }),
  heartbeat: (p, a) => ({ s: 1 + .12 * a * (Math.max(0, Math.sin(TAU * p * 2)) ** 6) }),
  blink:   (p, a) => ({ o: 1 - .6 * a * (Math.sin(TAU * p) * .5 + .5) }),
  shake:   (p, a) => ({ x: 2.5 * a * Math.sin(TAU * p * 9) * Math.max(0, Math.sin(TAU * p)) }),
};
function merge(g, d) {
  const s = st(g);
  if (d.x) s.x += d.x; if (d.y) s.y += d.y; if (d.r) s.r += d.r;
  if (d.s !== undefined) s.s *= d.s; if (d.o !== undefined) s.o *= d.o;
  if (d.glow) { if (d.glow > s.glow) { s.glow = d.glow; s.glowColor = d.glowColor; } }
}
/* loop(target|[targets], kind, {period, phase, amp, stagger}) — continuous motion.
 * period must divide the loop duration for a seamless GIF. */
function loop(tg, kind, o = {}) {
  const list = [].concat(tg).filter(Boolean), fn = typeof kind === 'function' ? kind : LOOPS[kind];
  if (!fn) return warn(`loop(): unknown kind ${kind}`);
  const period = o.period || 2, amp = o.amp ?? 1;
  if (Math.abs(D / period - Math.round(D / period)) > 1e-6) warn(`loop ${kind}: period ${period} does not divide duration ${D} → visible seam`);
  list.forEach((g, i) => track(t => {
    const p = (((t + (o.phase || 0) + i * (o.stagger || 0)) / period) % 1 + 1) % 1;
    merge(g, fn(p, amp));
  }));
}
/* one-shot presets: {at, every, dur, ease} */
function pop(tg, o = {}) {           // scale bump (raster-safe)
  const dur = o.dur || .45, k = (o.scale ?? 1.15) - 1;
  [].concat(tg).filter(Boolean).forEach((g, i) => track(t => starts((o.at || 0) + i * (o.stagger || 0), o.every).forEach(s => {
    const p = win(t, s, dur); if (p !== null) merge(g, { s: 1 + k * Math.sin(Math.PI * E.out(p)), glow: o.glow ? o.glow * E.hump(p) : 0, glowColor: o.glowColor || 'rgba(255,255,255,.8)' });
  })));
}
function lift(tg, o = {}) {          // jump up with tilt, bounce down
  const dur = o.dur || 1, h = o.h ?? 30, rot = o.rot ?? 0;
  [].concat(tg).filter(Boolean).forEach((g, i) => track(t => starts((o.at || 0) + i * (o.stagger || 0), o.every).forEach(s => {
    const p = win(t, s, dur); if (p === null) return;
    let q;
    if (p < .28) q = E.back(p / .28); else q = 1 - E.bounce((p - .28) / .72);
    merge(g, { y: -h * q, r: (i % 2 ? -1 : 1) * rot * q });
  })));
}
function shake(tg, o = {}) {
  const dur = o.dur || .4, amp = o.amp ?? 4;
  [].concat(tg).filter(Boolean).forEach(g => track(t => starts(o.at || 0, o.every).forEach(s => {
    const p = win(t, s, dur); if (p !== null) merge(g, { x: amp * Math.sin(p * TAU * 5) * (1 - p) });
  })));
}
function glow(tg, o = {}) {          // drop-shadow glow pulse; o.period for continuous
  const color = o.color || 'rgba(120,200,255,.9)', size = o.size || 18;
  [].concat(tg).filter(Boolean).forEach((g, i) => track(t => {
    if (o.period) { const p = ((t + (o.phase || 0) + i * (o.stagger || 0)) / o.period) % 1; merge(g, { glow: size * (.5 - .5 * Math.cos(TAU * p)), glowColor: color }); return; }
    starts((o.at || 0) + i * (o.stagger || 0), o.every).forEach(s => { const p = win(t, s, o.dur || .8); if (p !== null) merge(g, { glow: size * E.hump(p), glowColor: color }); });
  }));
}
/* appear(target, {at, dur, from:'pop'|'fade'|'up'|'down'|'left'|'right', out, outDur, dist})
 * hidden before `at`, animates in, optionally fades out at `out` (for clean loop resets). */
function appear(tg, o = {}) {
  const dur = o.dur || .45, from = o.from || 'pop', dist = o.dist ?? 24;
  [].concat(tg).filter(Boolean).forEach((g, i) => {
    const at = (o.at || 0) + i * (o.stagger || 0), out = o.out;
    track(t => {
      let p = clamp((t - at) / dur);
      if (out !== undefined && t >= out) p = 1 - clamp((t - out - i * (o.outStagger || 0)) / (o.outDur || .3));
      if (from === 'pop') merge(g, { s: p >= 1 ? 1 : E.back(p), o: p > 0 ? 1 : 0 });
      else {
        const q = E.out(p), off = (1 - q) * dist;
        merge(g, { o: q, x: from === 'left' ? -off : from === 'right' ? off : 0, y: from === 'up' ? off : from === 'down' ? -off : 0 });
      }
    });
  });
}
/* reveal(target, {at, dur, dir, ease, out, outDur, ghost}) — wipe-in via clip (bars, lines, charts).
 * ghost: {color, width, rx, dash} draws an empty outline of the bbox; ghost:'clone' outlines the real shapes. */
function reveal(tg, o = {}) {
  [].concat(tg).filter(Boolean).forEach((g, i) => {
    const b = g.bb || bbox(g), dir = o.dir || 'right', pad = o.pad ?? 4;
    if (o.ghost) {
      const gs = typeof o.ghost === 'object' ? o.ghost : {};
      if (o.ghost === 'clone') [...g.querySelectorAll('path,rect,circle,ellipse,polygon')].forEach(m => {
        const c = m.cloneNode(); c.removeAttribute('style'); c.removeAttribute('clip-path');
        c.setAttribute('fill', 'none'); c.setAttribute('stroke', o.ghostColor || m.getAttribute('fill') || '#888'); c.setAttribute('stroke-width', 2); c.setAttribute('stroke-opacity', .55);
        g.before(c);
      });
      else g.before(el('rect', { x: b.x + 1, y: b.y + 1, width: b.w - 2, height: b.h - 2, rx: gs.rx ?? 4, fill: 'none', stroke: gs.color || '#999', 'stroke-width': gs.width || 2, 'stroke-opacity': gs.opacity ?? .55, 'stroke-dasharray': gs.dash }));
    }
    const id = nid('rv'), cp = el('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs);
    const r = el('rect', {}, cp);
    const inner = el('g', { 'clip-path': `url(#${id})` });
    [...g.childNodes].forEach(c => inner.appendChild(c)); g.appendChild(inner);
    const at = (o.at || 0) + i * (o.stagger || 0), dur = o.dur || 1, e = ease(o.ease || 'io');
    track(t => {
      const p = e(clamp((t - at) / dur));
      const X = b.x - pad, Y = b.y - pad, Wd = b.w + 2 * pad, Hd = b.h + 2 * pad;
      const a = { x: X, y: Y, width: Wd, height: Hd };
      if (dir === 'right') a.width = Wd * p;
      if (dir === 'left') { a.width = Wd * p; a.x = X + Wd * (1 - p); }
      if (dir === 'down') a.height = Hd * p;
      if (dir === 'up') { a.height = Hd * p; a.y = Y + Hd * (1 - p); }
      for (const k in a) r.setAttribute(k, a[k]);
      if (o.out !== undefined) merge(g, { o: 1 - clamp((t - o.out) / (o.outDur || .4)) });
    });
  });
}
/* sequence(targets, preset, {at, stagger, ...presetOpts}) — cascade any one-shot preset */
function sequence(list, preset, o = {}) {
  const fn = { pop, lift, glow, appear, shake, reveal }[preset] || preset;
  list.filter(Boolean).forEach((g, i) => fn(g, { ...o, at: (o.at || 0) + i * (o.stagger ?? .08), stagger: 0 }));
}

// ---------- presets: overlay FX ----------
/* ball({path, at, dur, ease, color, r, stroke, strokeWidth, shine, glow, trail, tail, grow, colorAt})
 *  trail: {color, width, out, outDur}  — path fills in behind the ball
 *  tail:  px — comet streak behind the ball
 *  colorAt: u => colour (change colour along the way)                 returns {pos(t)} */
function ball(o) {
  const p = asPath(o.path), dur = o.dur || 1, e = ease(o.ease || 'io'), R = o.r || 12;
  let trailEl = null, tailEl = null;
  if (o.trail) {
    const tr = typeof o.trail === 'object' ? o.trail : {};
    trailEl = el('path', { d: p.getAttribute('d'), fill: 'none', stroke: tr.color || o.color || '#fff', 'stroke-width': tr.width || 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': `${p.len} ${p.len}`, 'stroke-dashoffset': p.len }, tr.under ? underLayer : fxLayer);
  }
  if (o.tail) tailEl = el('path', { d: p.getAttribute('d'), fill: 'none', stroke: o.tailColor || o.color || '#fff', 'stroke-width': R * 1.3, 'stroke-linecap': 'round', opacity: .45 }, fxLayer);
  const c = el('circle', { r: R, fill: o.color || '#fff', stroke: o.stroke || 'none', 'stroke-width': o.strokeWidth || 3 }, fxLayer);
  const sh = o.shine === false ? null : el('circle', { r: R * .3, fill: '#fff', opacity: .85 }, fxLayer);
  if (o.glow) c.style.filter = `drop-shadow(0 0 ${o.glow}px ${o.glowColor || o.color || '#fff'})`;
  const at = o.at || 0;
  track(t => {
    let u = null;
    for (const s of starts(at, o.every)) { const q = win(t, s, dur); if (q !== null) u = q; }
    const vis = u !== null && u > 0 && u < 1;
    const k = vis ? Math.min(1, u / .08, (1 - u) / .08) : 0;
    const L = vis ? e(u) : 0;
    if (vis) {
      const pt = p.at(L), rr = R * (o.grow === false ? 1 : k);
      c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y); c.setAttribute('r', rr);
      if (o.colorAt) c.setAttribute('fill', o.colorAt(L));
      if (sh) { sh.setAttribute('cx', pt.x - rr * .3); sh.setAttribute('cy', pt.y - rr * .3); sh.setAttribute('r', rr * .3); }
      if (tailEl) { const tl = o.tail * (0.4 + 0.6 * Math.sin(Math.PI * u)); tailEl.setAttribute('stroke-dasharray', `${tl} ${p.len * 2}`); tailEl.setAttribute('stroke-dashoffset', tl - L * p.len); }
    }
    c.style.display = vis ? '' : 'none'; if (sh) sh.style.display = vis ? '' : 'none'; if (tailEl) tailEl.style.display = vis ? '' : 'none';
    if (trailEl) {
      const tr = typeof o.trail === 'object' ? o.trail : {};
      const done = clamp((t - at) / dur);
      trailEl.setAttribute('stroke-dashoffset', p.len * (1 - e(done)));
      trailEl.setAttribute('opacity', tr.out !== undefined ? 1 - clamp((t - tr.out) / (tr.outDur || .4)) : 1);
    }
  });
  return { path: p, end: at + dur };
}
/* streak({path, at, dur, color, width, tail0, tail1, ease, opacity}) — wind/comet dash along a path */
function streak(o) {
  const p = asPath(o.path), dur = o.dur || .6, e = ease(o.ease || 'in');
  const s = el('path', { d: p.getAttribute('d'), fill: 'none', stroke: o.color || '#fff', 'stroke-width': o.width || 6, 'stroke-linecap': 'round', opacity: 0 }, fxLayer);
  if (o.glow) s.style.filter = `drop-shadow(0 0 ${o.glow}px ${o.color})`;
  track(t => {
    let shown = false;
    starts(o.at || 0, o.every).forEach(st0 => {
      const q = win(t, st0, dur); if (q === null || q <= 0 || q >= 1) return;
      const tail = lerp(o.tail0 ?? 40, o.tail1 ?? 220, q), h = e(q) * (p.len + tail);
      s.setAttribute('stroke-dasharray', `${tail} ${p.len + tail * 2}`); s.setAttribute('stroke-dashoffset', tail - h);
      s.setAttribute('opacity', o.opacity ?? 1); shown = true;
    });
    if (!shown) s.setAttribute('opacity', 0);
  });
}
/* flow({path, color, width, dash, gap, cycles, reverse, opacity, glow}) — endless marching
 * energy dashes. Seamless: moves exactly `cycles` pattern lengths per loop. */
function flow(o) {
  const p = asPath(o.path), dash = o.dash ?? 14, gap = o.gap ?? 40, cyc = o.cycles ?? Math.max(1, Math.round(p.len / (dash + gap) / 3));
  const f = el('path', { d: p.getAttribute('d'), fill: 'none', stroke: o.color || '#fff', 'stroke-width': o.width || 4, 'stroke-linecap': 'round', 'stroke-dasharray': `${dash} ${gap}`, opacity: o.opacity ?? 1 }, o.under ? underLayer : fxLayer);
  if (o.glow) f.style.filter = `drop-shadow(0 0 ${o.glow}px ${o.color})`;
  track(t => {
    const off = (t / D) * cyc * (dash + gap) * (o.reverse ? 1 : -1);
    f.setAttribute('stroke-dashoffset', off);
    if (o.window) { const [a, b] = o.window; f.style.display = t >= a && t <= b ? '' : 'none'; }
  });
  return f;
}
/* ripple({x, y, at, every, color, r0, r1, dur, width, count, gap}) — expanding rings */
function ripple(o) {
  const n = o.count || 1;
  for (let k = 0; k < n; k++) {
    const c = el('circle', { cx: o.x, cy: o.y, r: o.r0 || 10, fill: 'none', stroke: [].concat(o.color || '#fff')[k % [].concat(o.color || '#fff').length], 'stroke-width': o.width || 4, opacity: 0 }, o.under ? underLayer : fxLayer);
    if (o.scaleY) c.setAttribute('transform', `translate(${o.x} ${o.y}) scale(1 ${o.scaleY}) translate(${-o.x} ${-o.y})`);
    track(t => {
      let shown = false;
      starts((o.at || 0) + k * (o.gap ?? .15), o.every).forEach(s => {
        const p = win(t, s, o.dur || .8); if (p === null) return;
        c.setAttribute('r', lerp(o.r0 || 10, o.r1 || 60, E.out(p))); c.setAttribute('opacity', (o.opacity ?? .85) * (1 - p)); shown = true;
      });
      if (!shown) c.setAttribute('opacity', 0);
    });
  }
}
/* flash({x, y, at, every, color, r0, r1, dur, scaleY}) — soft radial light burst */
function flash(o) {
  const gid = nid('rg'), g = el('radialGradient', { id: gid }, defs);
  el('stop', { offset: 0, 'stop-color': o.color || '#fff', 'stop-opacity': 1 }, g);
  el('stop', { offset: .45, 'stop-color': o.color || '#fff', 'stop-opacity': .35 }, g);
  el('stop', { offset: 1, 'stop-color': o.color || '#fff', 'stop-opacity': 0 }, g);
  const c = el('ellipse', { cx: o.x, cy: o.y, rx: 0, ry: 0, fill: `url(#${gid})`, opacity: 0 }, o.under ? underLayer : fxLayer);
  if (o.blend) c.style.mixBlendMode = o.blend;
  track(t => {
    let shown = false;
    starts(o.at || 0, o.every).forEach(s => {
      const p = win(t, s, o.dur || .7); if (p === null) return;
      const r = lerp(o.r0 || 10, o.r1 || 120, E.out(p));
      c.setAttribute('rx', r); c.setAttribute('ry', r * (o.scaleY || 1)); c.setAttribute('opacity', (o.opacity ?? .9) * E.hump(Math.min(1, p * 1.6)) * (1 - p * .3)); shown = true;
    });
    if (!shown) c.setAttribute('opacity', 0);
  });
}
/* shimmer({rect:[x,y,w,h], at, every, dur, radius, color, width, angle, opacity}) — light sweep */
function shimmer(o) {
  const [x, y, w, h] = o.rect, cid = nid('sh'), gid = nid('shg');
  const lit = baseEl && o.mode !== 'band';   // raster default: light the design itself, not a white band
  el('rect', { x, y, width: w, height: h, rx: o.radius ?? 8 }, el('clipPath', { id: cid, clipPathUnits: 'userSpaceOnUse' }, defs));
  const lg = el('linearGradient', { id: gid, x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
  [[0, 0], [.5, 1], [1, 0]].forEach(([off, a]) => el('stop', { offset: off, 'stop-color': lit ? '#fff' : (o.color || '#fff'), 'stop-opacity': a }, lg));
  const bw = o.width || Math.max(60, h * 1.2);
  const g = el('g', { 'clip-path': `url(#${cid})` }, fxLayer);
  const bandAttrs = { x: -bw / 2, y: y - h - 200, width: bw, height: h * 3 + 400, fill: `url(#${gid})`, opacity: 0 };
  let band;
  if (lit) {
    // brightened copy of the base image, revealed only under a moving gradient mask →
    // text and icons catch the light while dark background stays dark (no grey haze)
    const mid = nid('shm'), mask = el('mask', { id: mid, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, defs);
    band = el('rect', bandAttrs, mask);
    const copy = el('use', { href: '#da-base', mask: `url(#${mid})` }, g);
    copy.style.filter = `brightness(${o.brightness || 2.1}) saturate(1.15)`;
  } else {
    band = el('rect', bandAttrs, g);
    if (o.blend !== false) band.style.mixBlendMode = o.blend || 'screen';
  }
  track(t => {
    let shown = false;
    starts(o.at || 0, o.every).forEach(s => {
      const p = win(t, s, o.dur || .9); if (p === null) return;
      const cx = lerp(x - bw, x + w + bw, E.io(p));
      band.setAttribute('transform', `translate(${cx} 0) rotate(${o.angle ?? 20} 0 ${y + h / 2})`);
      band.setAttribute('opacity', o.opacity ?? .55); shown = true;
    });
    if (!shown) band.setAttribute('opacity', 0);
  });
}
/* draw(target, {at, dur, ease, out}) — stroke-draw the stroked shapes inside a target (vector only) */
function draw(tg, o = {}) {
  [].concat(tg).filter(Boolean).forEach(g => {
    const shapes = [...g.querySelectorAll('path,line,polyline,circle,rect')].filter(s => s.getAttribute('stroke') && s.getAttribute('stroke') !== 'none');
    shapes.forEach(s => { s.len = s.getTotalLength ? s.getTotalLength() : 1000; s.style.strokeDasharray = `${s.len} ${s.len}`; });
    track(t => {
      const p = ease(o.ease || 'io')(clamp((t - (o.at || 0)) / (o.dur || 1)));
      const fade = o.out !== undefined ? 1 - clamp((t - o.out) / (o.outDur || .4)) : 1;
      shapes.forEach(s => { s.style.strokeDashoffset = s.len * (1 - p); s.style.opacity = fade; });
    });
  });
}
const custom = fn => track(fn);

// ---------- inventory (used by `animate.py inspect`) ----------
let inventoryList = items();
function inventory() {
  inventoryList = items();
  return inventoryList.map((e, i) => {
    const b = bbOf(e), f = e.getAttribute('fill'), s = e.getAttribute('stroke');
    const extra = e.tagName === 'path' ? ` d:${(e.getAttribute('d') || '').slice(0, 18)}` : e.tagName === 'g' ? ` kids:${e.children.length}${e.getAttribute('clip-path') ? ' clip' : ''}${e.getAttribute('filter') ? ' filter' : ''}` : e.tagName === 'circle' ? ` r:${e.getAttribute('r')}` : '';
    return `${i}\t${e.tagName}\t${b.x.toFixed(0)},${b.y.toFixed(0)} ${b.w.toFixed(0)}x${b.h.toFixed(0)}\t${f && f !== 'none' ? 'fill:' + f : ''}${s && s !== 'none' ? ' stroke:' + s : ''}${extra}`;
  });
}

// ---------- render + live loop ----------
function renderAt(t) {
  t = ((t % D) + D) % D;
  S = new Map();
  for (const fn of tracks) fn(t);
  applyState();
}
function start() {
  window.__ok = true;
  renderAt(0);
  if (location.search.includes('capture')) return;
  let paused = false, off = 0, pAt = 0, scrub = 0;
  const hud = document.getElementById('hud');
  const now = () => performance.now() / 1000;
  document.addEventListener('keydown', e => {
    if (e.code === 'Space') { paused = !paused; if (paused) pAt = now(); else off += now() - pAt; e.preventDefault(); }
    if (e.code === 'ArrowRight') scrub += .1; if (e.code === 'ArrowLeft') scrub -= .1;
  });
  const t0 = now();
  (function frame() {
    const tt = (paused ? pAt : now()) - t0 - off + scrub;
    renderAt(tt);
    hud.textContent = `${(((tt % D) + D) % D).toFixed(2)}s / ${D}s · space pause · ←/→ scrub${warnings.length ? ' · ⚠ ' + warnings.length + ' warnings (console)' : ''}`;
    requestAnimationFrame(frame);
  })();
}

window.A = {
  W, H, svg, root, defs, fx: fxLayer, under: underLayer, el, bbox, E, ease, clamp, lerp, win, starts, TAU,
  get D() { return D; }, duration(d) { D = d; return D; },
  find, wrap, pick, pickEach, sprite, sprites, sample, path, track: custom, custom,
  loop, pop, lift, shake, glow, appear, reveal, sequence, draw,
  ball, streak, flow, ripple, flash, shimmer, LOOPS,
  inventory, renderAt, start, ready, warnings,
  fail(e) { window.__err = String(e && e.stack || e); console.error(e); document.getElementById('hud').textContent = 'SPEC ERROR: ' + e; },
};
})();
