# Examples
- `raster-isometric-stack.spec.js` — PNG input (1691×2114). Energy packet climbs a 5-layer isometric
  stack; per layer: flash + flattened ripples, tile sprites pop with glow (ids from boxes.txt),
  connector spark, list cascade, lit shimmer on headings/pills; climax burst + top→down sync wave.
  8 s, 25 fps → 8.3 MB GIF.
- `vector-cheatsheet.spec.js` — SVG input (Figma export). Icons move by meaning (roll/float/hammer/
  swirl), rating dots fill + clear, balls route through a Blend diagram into a workflow box and down
  to two outcomes, playbook bars fill along a timeline playhead, a ball rides a dashed loop.
  8 s, 25 fps → ~2.5 MB GIF.
Both show the pattern: coordinate tables + computed timing + one call per effect.
