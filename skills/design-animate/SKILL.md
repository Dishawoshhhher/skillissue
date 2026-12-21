---
name: design-animate
description: "Animate a static design (SVG from Figma/Penpot/Illustrator, or a PNG/JPG/GIF raster) and export a looping GIF at the same aspect ratio under a size budget, with a live browser preview that shows exactly what the GIF will contain. Use when the user wants to animate a design/infographic/diagram/poster/social graphic, make an animated GIF from an SVG or PNG, add motion (moving balls along paths, icons that move by meaning, popping/lifting cards, filling bars/dots, glows, shimmers, bursts), or asks for an 'animated version' of a Figma export without using After Effects. Triggers: 'animate this svg', 'animate this design', 'make a gif', 'animated infographic', 'ball moving along the path', 'make the icons move', 'export as gif under N MB', 'show me the animation live'. Works for Claude Code, Codex and OpenCode — pure Python + headless Chromium + ffmpeg."
version: 1.0.0
---

# design-animate — static design → looping GIF, with a live preview

Pipeline: **inspect → write a short `spec.js` → build → check stills → iterate → render**.
All heavy lifting lives in the bundled scripts; per design you only write a ~20–60 line spec
against a small animation API. Every visual is a **pure function of time t**, so the live
preview and the frame-by-frame GIF are identical and loops are seamless.

`<skill>` below = the folder containing this file (e.g. `~/.claude/skills/design-animate`,
`~/.codex/skills/design-animate`, `~/.config/opencode/skills/design-animate`).

## Requirements (check once)
- Python 3.9+ with `playwright` (+ `python -m playwright install chromium`), `pillow`, `numpy`,
  `opencv-python` (raster box detection only).
- `ffmpeg` on PATH.
- Quick check: `python -c "import playwright, PIL, numpy, cv2" && ffmpeg -version`.

## The workflow (follow in order)

### 1. Understand the ask — decide only what's genuinely the user's call
Ask at most once, and only if not already given: **what should move** (or "get creative") and the
**max file size** (default 10 MB). Aspect ratio always = the design's. Frame rate default 25 fps.
Re-read the user's words for each element: "ball comes from X, goes through Y, then down" is a
route; "icons animate according to their property" = motion by meaning (see recipes);
"no need to animate Z" = leave Z static.

### 2. Inspect (one command, cheap output)
```
python <skill>/scripts/animate.py inspect path/to/design.svg|png
```
Creates `<design dir>/<stem>.anim/` with:
- `grid.png` — the render with a 100 px coordinate grid. **Read this image once**; it's the map.
- SVG → `inventory.txt`: one line per top-level element: `idx tag x,y wxh fill/stroke d:prefix`.
  Grep it by region/colour instead of reading the raw SVG (never dump raw SVG — it's huge).
- Raster → `boxes.txt` + `boxes.png`: auto-detected tiles/pills/cards with ids. `A.sprite(id)`
  uses them directly, so you never copy coordinates.
- `spec.js` starter (only if none exists).
For precise positions use `animate.py zoom DESIGN x y w h` (fine 20 px grid, one small image)
or measure pixels with a 5-line numpy snippet. Don't guess coordinates that a ball must follow.

### 3. Write `spec.js` (the only per-design code)
Read `reference/api.md` (API) and `reference/recipes.md` (choreography, motion-by-meaning,
raster rules, pitfalls) before writing the first spec in a session. Start from the closest
example in `examples/`. Keep it declarative: one call per effect, tables of coordinates, loops.

### 4. Build + look at stills (not the whole GIF)
```
python <skill>/scripts/animate.py build DESIGN              # prints warnings / JS errors
python <skill>/scripts/animate.py stills DESIGN 0.5,1.2,2.4,6 [--crop x,y,w,h] [--cols 4]
```
`build` fails loudly on spec errors and lists warnings (e.g. a `pick()` that matched nothing,
a loop period that doesn't divide the duration). `stills` renders the chosen instants into ONE
contact sheet — pick times at key beats (arrivals, bursts, loop end) and crop to the area that
moves. Fix what you see, rebuild. 1–3 iterations is normal.

### 5. Show it live
`python <skill>/scripts/animate.py open DESIGN` opens `page.html` in the default browser (space =
pause, ←/→ scrub). Tell the user to refresh after each rebuild. Optionally `build --copy-to`
to place the preview next to their file.

### 6. Render the GIF (auto size budget)
```
python <skill>/scripts/animate.py render DESIGN --out "<dir>/<name> – animated.gif" --fps 25 --max-mb 10 --workers 4
```
Captures frames in parallel headless Chromium workers, encodes with a global palette +
`diff_mode=rectangle` (only changed regions stored → static designs stay small), and if the file
exceeds `--max-mb` it re-encodes at 85/75/64/50/40 % scale (same aspect ratio) until it fits —
no recapture. Report the final size, resolution, fps, loop length. Then `open` the GIF.

### 7. Iterate on feedback
Edit only `spec.js`, rebuild, stills, re-render. When the user interrupts with a change mid-way,
fold it in before rendering (rendering is the slow part — ~1–2 min for 200 frames).

## Token discipline (why this is cheap)
- Never paste or print the SVG body; use `inventory.txt` (grep) + `grid.png`.
- Never hand-write capture/encode/boilerplate — the CLI does it; command output is 1–4 lines.
- Verify with ONE contact sheet per iteration (`stills`), cropped to the moving area.
- Raster: select by box id (`A.sprite(53)`), not by pasted coordinates.
- Reuse element handles: create sprites/groups once, then attach several presets to them.

## Hard rules (learned the hard way)
1. **Always animate a wrapper group**, never the original node: Figma elements often carry their
   own `transform="rotate(..)"`, which a CSS transform would silently replace. `pick/wrap/sprite`
   do this for you.
2. **Cloned SVG nodes keep inline `style="fill:…"`** which overrides attributes — strip `style`
   on clones (the runtime's `reveal ghost:'clone'` does).
3. **Figma outlines strokes and text into filled paths** — you cannot animate a connector's
   stroke. Build your own motion path from the connector's centreline (bbox + corner radius) and
   run balls/streaks on it.
4. **Loops must be seamless:** loop periods must divide the duration; anything that fills/appears
   during the loop must clear (`out:`) before the end; the runtime wraps windows across the seam.
5. **Raster designs:** moving a sprite away reveals its duplicate underneath. Prefer scale-up pops,
   glows, overlays (balls, streaks, ripples, flashes, lit shimmers). If a sprite must translate,
   pass `cover:'auto'` (flat patch) and keep it over flat backgrounds.
6. **One sprite/group per region:** don't create two sprites of the same tile — the later one sits
   on top and hides the first one's animation. Keep handles in variables.
7. **Tell a story, not noise:** one travelling "cause" (ball/packet/playhead) triggers the effects
   in sequence (pop, ripple, list cascade). Idle motion stays subtle. Leave excluded areas static.
