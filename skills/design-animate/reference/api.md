# design-animate runtime API (`window.A`)

A spec is plain JavaScript executed once after the design loads. Calls register *tracks*
(pure functions of time). Coordinates are **design pixels** (SVG user units = image pixels).
Times are seconds inside the loop `[0, A.D)`.

## Setup
| call | meaning |
|---|---|
| `A.duration(8)` | loop length in seconds (call first). |
| `A.W`, `A.H`, `A.D` | design width/height, loop duration. |
| `A.el(tag, attrs, parent?)` | create an SVG element (not attached if no parent). |
| `A.fx` / `A.under` | overlay layer (top) / layer beneath the content (SVG only). |

## Selecting & grouping (vector SVG)
`A.find(q)` → array of top-level elements (the children of the innermost single `<g>` wrapper).
Query fields, all optional and AND-ed:
- `idx: n | [..]` — index from `inventory.txt`
- `near: [x,y], r: 30` — bbox centre within r of the point
- `inside: [x0,y0,x1,y1]` — bbox centre inside the rect
- `maxW maxH minW minH` — bbox size limits (use `maxW` to exclude big text/panels)
- `tag`, `fill`, `stroke` (case-insensitive), `d: 'M12.3 4'` (path-data prefix)
- `attr: {x:'326', y:'1781'}` exact attribute values · `where: e => bool` · `not: [els]`
- `deep: true` — search every leaf shape instead of top-level children

`A.pick(q, {origin})` = find + wrap into one group (warns if nothing matched).
`A.pickEach(q, opts)` = one group per match. `A.wrap(elements, {origin})` = group given nodes.
The group is inserted at the **last** member's z-position. An element can belong to one group only.

**origin** (pivot for rotate/scale): `'center'` (default) · `'top'|'bottom'|'left'|'right'` ·
`[fx, fy]` fractions of the bbox (hammer: `[.1,.9]`) · `{x, y}` absolute.
Groups expose `g.bb` `{x,y,w,h,cx,cy}`, `g.cx`, `g.cy`.

## Raster sprites (PNG/JPG/GIF designs)
`A.sprite(idOrRect, {radius, cover, origin})` cuts a region of the base image into a movable
layer. `idOrRect` = a box id from `boxes.txt` or `[x,y,w,h]`. `radius` defaults to 20 % of the
short side. `cover: 'auto' | '#hex'` paints over the original spot (only needed when the sprite
translates). `A.sprites([ids|rects], opts)` → array. `A.sample(x,y,w,h)` → average ring colour.

## Motion presets on groups/sprites
All accept a single target or an array. One-shot presets take `at` (number or array of start
times), optional `every` (repeat period inside the loop) and `stagger` (per-target offset).
Several presets on one target **compose** (translations add, scales multiply, max glow wins).

| call | effect | key options (defaults) |
|---|---|---|
| `A.loop(t, kind, o)` | continuous motion | `period 2` (must divide D), `phase`, `amp 1`, `stagger` |
| `A.pop(t, o)` | scale bump (raster-safe) | `at`, `dur .45`, `scale 1.15`, `glow px`, `glowColor` |
| `A.lift(t, o)` | jump up, tilt, bounce down | `at`, `h 30`, `rot 0`, `dur 1` |
| `A.shake(t, o)` | horizontal shake | `at`, `amp 4`, `dur .4` |
| `A.glow(t, o)` | drop-shadow pulse | `at`+`dur .8` or `period` (continuous), `size 18`, `color` |
| `A.appear(t, o)` | hidden until `at`, animates in | `from 'pop'|'fade'|'up'|'down'|'left'|'right'`, `dur .45`, `dist 24`, `out`, `outDur .3`, `outStagger` |
| `A.reveal(t, o)` | clip wipe (bars, charts, lines) | `at`, `dur 1`, `dir 'right'|'left'|'up'|'down'`, `ease 'io'`, `ghost: {color,width,rx,dash}` or `'clone'` (+`ghostColor`), `out`, `outDur` |
| `A.draw(t, o)` | stroke-draw real stroked paths (vector only) | `at`, `dur`, `ease`, `out` |
| `A.sequence(list, preset, o)` | cascade a preset over a list | `at`, `stagger .08`, + preset options |

**Loop kinds** (`A.LOOPS`, add your own `(p, amp) => ({x,y,r,s,o})`):
`bob` · `float` (cloud: drift + breathe) · `roll` (cart: roll + bumps) · `hammer` (wind-up, slam,
recoil — use origin `[.1,.9]`) · `spin` · `swirl` (eased 360°) · `wiggle` · `sway` · `breathe` ·
`heartbeat` · `blink` · `shake`.

## Overlay FX (drawn on top; work on vector and raster)
Paths are SVG path strings (`'M176 922V941Q176 951 186 951H356'`) or `A.path(d)`.

| call | effect | key options |
|---|---|---|
| `A.ball(o)` | ball travels a path | `path`, `at`, `every`, `dur 1`, `ease 'io'`, `color`, `r 12`, `stroke`, `strokeWidth`, `shine` (true), `glow px`, `glowColor`, `tail px` (comet) + `tailColor`, `trail: {color,width,out,outDur,under}` (path fills in behind), `colorAt: u => colour`, `grow` (fade in/out size, true) |
| `A.streak(o)` | wind/comet dash that accelerates along a path | `path`, `at`, `dur .6`, `color`, `width 6`, `tail0 40`, `tail1 220`, `ease 'in'`, `glow`, `opacity` |
| `A.flow(o)` | endless marching dashes (energy/data flow) | `path`, `color`, `width 4`, `dash 14`, `gap 40`, `cycles` (whole patterns per loop → seamless), `reverse`, `glow`, `opacity`, `window: [t0,t1]` |
| `A.ripple(o)` | expanding rings | `x`, `y`, `at`, `every`, `color` (or array → per ring), `count 1`, `gap .15`, `r0 10`, `r1 60`, `dur .8`, `width 4`, `scaleY` (flatten for isometric planes), `opacity` |
| `A.flash(o)` | soft radial light burst | `x`, `y`, `at`, `color`, `r0`, `r1 120`, `dur .7`, `scaleY`, `opacity`, `blend` |
| `A.shimmer(o)` | light sweep across a rect | `rect [x,y,w,h]`, `at`, `every`, `dur .9`, `width`, `angle 20`, `radius 8`, `opacity .55`; raster default lights the design itself (`brightness 2.1`); `mode:'band'` = white band (vector default, `color`, `blend`) |
| `A.custom(fn)` / `A.track(fn)` | raw per-frame hook `fn(t)` | set attributes yourself; must be pure in t |

`A.ball/streak/flow` return handles; `A.ball` returns `{path, end}` so you can chain timings.

## Helpers
`A.E` easings: `linear in out io sine expoIn expoOut back bounce hump` · `A.ease(name|fn)` ·
`A.clamp(v,a,b)` · `A.lerp(a,b,p)` · `A.win(t, start, dur)` → progress or null (wraps the seam) ·
`A.starts(at, every)` · `A.bbox(el)` · `A.path(d)` → path with `.len` and `.at(u)` →
`{x,y}` · `A.warnings` (array, also printed by `build`).

## Page controls (live preview)
Space = pause/resume · ← / → = scrub 0.1 s · HUD shows time and warning count.
Capture mode is `page.html?capture` (fixed 1:1 size, no HUD) — used by stills/render.
