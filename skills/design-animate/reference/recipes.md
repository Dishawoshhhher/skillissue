# Recipes, choreography and pitfalls

## 1. Choreography: build the loop around one travelling cause
Good animated infographics read like a sentence. Pick the design's core flow and make one
"cause" travel it; everything else reacts when the cause arrives.

1. **Find the flow**: the connector path, the stack spine, the timeline axis, the numbered steps.
2. **Timeline table**: compute arrival times in code, not by hand:
   ```js
   const T0 = .35, SEG = .72, DWELL = .3;
   stops.forEach((s, k) => { const hit = T0 + k * (SEG + DWELL); /* effects at hit */ });
   ```
   Ball segments between stops with a short dwell = the "step by step" feel. Continuous
   fixed-speed travel = "flow".
3. **At each arrival**: node pulse/ripple → nearby cards pop/lift → related list cascades
   (`A.sequence(..., {stagger: .06})`) → a small spark along the side connector.
4. **Climax** at the end of the flow: bigger flash + multi-colour ripple, the destination
   card lifts/glows, or the ball bursts into streaks (see §3).
5. **Loop reset**: fade trails/fills (`out:`) 0.5–0.8 s before the end, everything empty at t=0.
6. **Idle layer**: subtle continuous motion (`A.flow` on spines, `A.loop` icons) so the GIF never
   looks frozen during holds. Loop periods divide the duration (D=8 → periods 1, 2, 4, 8).

Typical loop: 6–10 s. Durations: pops .4–.5 s, lifts ~1 s, ripples .6–1.2 s, segments .6–1 s.

## 2. Motion by meaning (icons "animate according to their property")
| object | preset | notes |
|---|---|---|
| cart / vehicle / truck | `roll` | period 2 |
| cloud / balloon / leaf | `float` | period 4 |
| hammer / gavel / tool | `hammer` | origin `[.1, .9]` (handle end) |
| gear / refresh / blend circles | `spin` / `swirl` | period 4 |
| bell / alert | `wiggle` / `shake` | |
| heart / live dot / pin | `heartbeat` / `breathe` | |
| lamp / sign / pendulum | `sway` | origin `'top'` |
| people / avatars | `bob` small amp | |
| shield / lock (security) | usually static, or a single `glow` on arrival | users often say "don't animate security icons" |
Phase-offset repeated icons (`phase` or `stagger`) so they don't move in unison.

## 3. Proven patterns (copy/paste)
**Ball along a serpentine path with the path colouring behind it, cards lift as it passes**
```js
const P = 'M180 960H1360C1599 960 1613 1362 1373 1362H333C80 1362 77 1822 330 1822H1457';
const b = A.ball({ path: P, at: .4, dur: 5, ease: 'linear', color: '#7D73FF', r: 15, stroke: '#111827',
                   trail: { color: '#7D73FF', width: 8, out: 7.3 } });
cards.forEach(c => { const u = /* nearest length on path / len */; A.lift(c, { at: .4 + 5 * u, h: 30, rot: 6 }); });
```
(For nearest length: sample `b.path.at(i/400)` and take the min distance to the card centre.)

**Burst into wind streaks that converge on a target**
```js
curves.forEach((d, i) => A.streak({ path: d, at: 6.3 + i * .03, dur: .55, color: cols[i], width: 9, tail0: 50, tail1: 300 }));
A.ripple({ x: 1450, y: 1820, at: 6.85, count: 3, gap: .12, r1: 120, color: cols });
A.lift(docCard, { at: 7.2, h: 40 }); A.glow(docCard, { at: 7.1, dur: 1.3, size: 28, color: 'rgba(125,115,255,.85)' });
```
Tip: re-use the design's own decorative curves (their `d`) as streak paths, prefixed with a
line from the burst point: `d.replace(/^M([\d.]+) ([\d.]+)/, 'M950 1820L$1 $2')`.

**Rating dots empty → fill → clear**
```js
A.find({ tag: 'circle', where: e => e.getAttribute('fill') }).forEach(c => {
  c.before(A.el('circle', { cx: c.getAttribute('cx'), cy: c.getAttribute('cy'), r: c.getAttribute('r'), fill: 'none', stroke: '#101523', 'stroke-opacity': .3, 'stroke-width': 2.25 }));
  A.appear(A.wrap([c]), { at: /* card/row/col order */, from: 'pop', dur: .32, out: 7.05, outDur: .22 });
});
```

**Gantt/timeline bars fill as a playhead sweeps**
```js
const SW = x => .5 + (x - X0) / (X1 - X0) * SPAN;          // x → time
bars.forEach(g => A.reveal(g, { at: SW(g.bb.x), dur: g.bb.w / (X1 - X0) * SPAN, ease: 'linear', ghost: 'clone', ghostColor: col, out: 7.35 }));
```

**Energy climbing an isometric stack (raster)**
```js
A.flow({ path: `M830 1810V512`, color: '#9FF3FF', width: 3, dash: 6, gap: 44, cycles: 6, opacity: .45, glow: 6 });
A.flash({ x: 830, y, at: hit, r1: 190, scaleY: .55, color });                   // flattened = on the plane
A.ripple({ x: 830, y, at: hit, count: 2, r1: 280, scaleY: .52, color, width: 3 });
A.sequence(A.sprites(tileIds), 'pop', { at: hit + .05, stagger: .06, scale: 1.17, glow: 16, glowColor: color });
```

**Connector route from an outlined Figma arrow**: take the arrow's bbox from `inventory.txt`;
the centreline is `M x0 y0 V yMid-r Q x0 yMid x0±r yMid H x1∓r Q x1 yMid x1 yMid+r V y1` with the
corner radius r≈10. Start the ball ~5 px before the line, end it ~6 px inside the target box.

## 4. Raster designs (PNG/JPG/flattened GIF)
- You can't address layers, so: **sprites for things that pop/glow; overlays for everything else**.
- Scale ≥ 1 transforms hide the original under the sprite → no artefacts. Translations/rotations
  show the original underneath (ghost) — avoid, or use `cover:'auto'` on flat backgrounds.
- `shimmer` on raster lights the design itself (brightness under a moving mask) — use it for
  titles, headings, pills. White bands look like grey haze on dark designs.
- Dark designs: glows/flashes in the design's accent colours look great; keep flash opacity ≤ .8.
- Detected boxes include false positives in large text — only use ids you saw on real tiles.
- If the input is already an animated GIF, `inspect` uses frame 0; ask for the static source if
  frame 0 shows mid-animation state.

## 5. GIF size
- `diff_mode=rectangle` stores only changed rectangles: a full-page static design with local
  motion is small (2–4 MB at 1691×2114, 25 fps, 8 s). Big glows, flashes, full-width shimmers and
  gradients in motion cost the most.
- `render` auto-downsizes to fit `--max-mb`. If still too big: fewer/lower fps (20), shorter loop,
  smaller flashes, fewer simultaneous ripples.

## 6. Pitfalls checklist (run through before rendering)
- [ ] `build` prints no warnings (a `pick` that matched nothing silently animates nothing).
- [ ] Balls sit exactly on the lines (zoom still at a corner).
- [ ] Nothing animates in areas the user excluded.
- [ ] t = 0 and t = D−ε look the same (stills at `0` and `D-0.05`).
- [ ] No duplicate sprites of one tile; handles reused.
- [ ] Loop periods divide D; `appear/reveal/trail` have `out` before D.
- [ ] Text stays readable — ripples/flashes don't sit over body text for long.
