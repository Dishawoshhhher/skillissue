// spec.js — runs inside the page after the design loads. Everything is a pure function of time.
// Coordinates are design pixels (read them off grid.png / boxes.txt / inventory.txt).
// Full API: reference/api.md · recipes: reference/recipes.md
A.duration(8);                       // loop length (s). Loop periods must divide it.

// ---- vector (SVG) examples ----
// const card = A.pick({ near: [180, 1040], r: 40, maxW: 120 });    // group elements around a point
// A.lift(card, { at: 1.2, h: 30, rot: 6 });
// A.ball({ path: 'M180 960H1360', at: 0.5, dur: 2, color: '#7D73FF', trail: { width: 8 } });

// ---- raster (PNG) examples ----
// const tile = A.sprite([640, 395, 72, 72], { radius: 14 });       // cut a region into a layer
// A.pop(tile, { at: 1, scale: 1.18, glow: 18, glowColor: '#9fe' });
// A.flow({ path: 'M832 1840V520', color: '#7ff', width: 4, dash: 10, gap: 60, glow: 8 });
