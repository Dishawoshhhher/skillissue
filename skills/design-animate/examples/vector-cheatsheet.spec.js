// Buy · Build · Rent cheatsheet (vector). Icons move by meaning, rating dots fill + clear,
// Blend diagram routes balls into "Your AI workflow" and down to act/review, playbook bars
// fill along the timeline and a ball rides the dashed loop back up.
A.duration(8);

// ---- icons: motion that matches the object (4 Ways header, Blend diagram, Security headers)
const icon = (x, y, kind, phase = 0) => {
  const g = A.pick({ near: [x, y], r: 22, maxW: 60, maxH: 60 }, { origin: kind === 'hammer' ? [.1, .9] : 'center' });
  A.loop(g, kind, { period: kind === 'float' || kind === 'swirl' ? 4 : 2, phase });
};
[[80, 330, 'roll'], [485, 330, 'float'], [891, 329, 'hammer'], [1294, 330, 'swirl'],
 [176, 855, 'float', .5], [431, 855, 'roll', .3], [690, 854, 'hammer', .4],
 [97, 1310, 'roll', 1], [503, 1309, 'float', 1.5], [908, 1308, 'hammer', 1], [1305, 1308, 'swirl', 2],
].forEach(a => icon(...a));

// ---- rating dots: an empty ring stays, the fill pops in card→row→column, then clears
A.find({ tag: 'circle', where: e => e.getAttribute('fill') }).forEach(c => {
  const cx = +c.getAttribute('cx'), cy = +c.getAttribute('cy');
  c.before(A.el('circle', { cx, cy, r: 8.875, fill: 'none', stroke: '#101523', 'stroke-opacity': .3, 'stroke-width': 2.25 }));
  const card = Math.round((cx - 292.75) / 404.75), row = Math.round((cy - 407) / 46), col = Math.round((cx - 292.75 - card * 404.75) / 28);
  A.appear(A.wrap([c]), { at: .35 + card * .18 + row * .22 + col * .09, dur: .32, from: 'pop', out: 7.05 + card * .06 + (4 - col) * .04, outDur: .22 });
});

// ---- Blend diagram: three sources → workflow → confident / unsure (runs twice per loop)
const box = (x, y, w, h) => A.pick({ inside: [x, y, x + w, y + h], maxW: w + 10 });
const workflow = box(280, 980, 305, 75), act = box(90, 1098, 292, 56), review = box(508, 1098, 240, 56);
[['M176 922V941Q176 951 186 951H356Q366 951 366 961V992', '#FE6237', 0],
 ['M432 922V992', '#7CC3FF', .12],
 ['M688 922V941Q688 951 678 951H508Q498 951 498 961V992', '#FFB62E', .24],
].forEach(([path, color, d]) => A.ball({ path, color, at: .2 + d, every: 4, dur: 1, r: 10, stroke: '#101523', strokeWidth: 2.5, shine: false }));
A.pop(workflow, { at: 1.32, every: 4, scale: 1.07, glow: 14, glowColor: 'rgba(65,100,255,.8)' });
A.ball({ path: 'M432 1045V1063Q432 1073 422 1073H246Q236 1073 236 1083V1108', color: '#4164FF', at: 1.59, every: 4, dur: .85, r: 10, stroke: '#101523', strokeWidth: 2.5, shine: false });
A.ball({ path: 'M432 1045V1073H618Q628 1073 628 1083V1108', color: '#fff', at: 1.69, every: 4, dur: .85, r: 10, stroke: '#101523', strokeWidth: 2.5, shine: false });
A.pop(act, { at: 2.36, every: 4, scale: 1.06 });
A.pop(review, { at: 2.46, every: 4, scale: 1.06 });

// ---- playbook: bars fill as a playhead sweeps the timeline (x 326 → 1600 over 0.5s → 6.2s)
const SW = t => .5 + (t - 326) / 1274 * 5.7;          // x → time the playhead reaches it
[[{ tag: 'rect', attr: { x: '326', y: '1781' } }, '#FE6237'],
 [{ tag: 'rect', attr: { x: '486', y: '1823' } }, '#7CC3FF'],
 [{ tag: 'rect', attr: { x: '796', y: '1865' } }, '#4164FF'],
 [{ tag: 'rect', fill: '#EFF0F2' }, null],               // "in parallel" bar keeps its dashed outline
 [{ d: 'M1130 1949H1580' }, '#FFB62E'],
].forEach(([q, color]) => {
  const g = A.pick(q), b = g.bb;
  A.reveal(g, { at: SW(b.x), dur: b.w / 1274 * 5.7, ease: 'linear', ghost: color ? 'clone' : false, ghostColor: color, out: 7.35, outDur: .45 });
});
A.appear(A.pick({ inside: [845, 1822, 1100, 1856], maxH: 40 }), { at: SW(836), from: 'pop', out: 7.35 });   // "85% stall here"
A.ball({ path: 'M1598 1963H1620Q1632 1963 1632 1951V1807Q1632 1795 1620 1795H1544', color: '#FFB62E', at: 6.15, dur: .9, r: 10, stroke: '#101523', strokeWidth: 2.5, shine: false });
