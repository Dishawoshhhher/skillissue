// AOS infrastructure stack — energy rises from your cloud (05) up to your AI agents (01),
// lighting each layer, its tiles, its connector and its right-hand list; then a sync wave
// runs back down and the loop resets. Raster design → sprites (ids from boxes.txt) + overlay FX.
A.duration(8);
const X = 830;                                    // spine x
const layers = [                                  // bottom → top
  { y: 1810, c: '#5EE7F0', tiles: [91, 92, 93, 94, 95, 96], list: [97, 98, 99, 100, 102, 103], head: [1190, 1791, 400, 40], pill: [54, 1662, 470, 46] },
  { y: 1490, c: '#FFB45C', tiles: [73, 74, 75, 76, 81, 82], list: [83, 84, 86, 87, 88, 89], head: [1190, 1473, 370, 40], pill: [54, 1334, 433, 44] },
  { y: 1163, c: '#63C7FF', tiles: [53, 54, 56, 57, 60, 61], list: [62, 64, 65, 66, 67, 69], head: [1190, 1146, 330, 40], pill: [54, 1008, 386, 44] },
  { y: 837,  c: '#8BE3FF', tiles: [40, 41, 44, 45],         list: [46, 48, 49, 50, 51],     head: [1190, 820, 400, 40],  pill: [54, 681, 462, 46] },
  { y: 512,  c: '#B8F07A', tiles: [28, 29, 30, 31],         list: [[1194, 541, 40, 40], [1194, 593, 40, 40], [1194, 645, 40, 40], [1194, 697, 40, 40]], head: [1190, 493, 440, 40] },
];
const DWELL = 0.3, SEG = 0.72, T0 = 0.35;         // packet timing
const FADE = 7.3;

// ambient: faint energy always flowing up the spine
A.flow({ path: `M${X} 1810V512`, color: '#9FF3FF', width: 3, dash: 6, gap: 44, cycles: 6, opacity: .45, glow: 6 });
A.shimmer({ rect: [240, 40, 1220, 180], at: [0.1, 5.4], dur: 1.1, width: 160, opacity: .45 });   // title sheen

layers.forEach((L, k) => {
  const hit = T0 + k * (SEG + DWELL);             // packet arrives at this layer's diamond
  // -- the diamond ignites
  A.flash({ x: X, y: L.y, at: hit, r1: 190, scaleY: .55, color: L.c, dur: .8, opacity: .8 });
  A.ripple({ x: X, y: L.y, at: hit, count: 2, gap: .14, r0: 16, r1: 280, scaleY: .52, color: L.c, width: 3, dur: 1.1, opacity: .7 });
  // -- the layer's tiles pop in a cascade, with a coloured glow
  L.S = A.sprites(L.tiles);
  A.sequence(L.S, 'pop', { at: hit + .05, stagger: .06, scale: 1.17, glow: 16, glowColor: L.c, dur: .5 });
  // -- connector spark runs out to the bullet, then the right-hand list lights up
  A.streak({ path: `M1110 ${L.y}H1172`, at: hit + .12, dur: .3, color: L.c, width: 4, tail0: 10, tail1: 40, glow: 6, ease: 'out' });
  A.ripple({ x: 1172, y: L.y, at: hit + .4, r0: 4, r1: 22, color: L.c, width: 3, dur: .6 });
  A.shimmer({ rect: L.head, at: hit + .35, dur: .7, width: 90, opacity: .6 });
  A.sequence(A.sprites(L.list, { radius: 9 }), 'pop', { at: hit + .45, stagger: .07, scale: 1.2, glow: 10, glowColor: L.c, dur: .45 });
  // -- climb to the next layer, with a comet tail + the spine lighting up behind it
  if (k < layers.length - 1) {
    const N = layers[k + 1];
    A.ball({ path: `M${X} ${L.y}V${N.y}`, at: hit + DWELL, dur: SEG, ease: 'io', r: 9, color: '#fff', glow: 14, glowColor: N.c, tail: 90, tailColor: N.c,
             trail: { color: N.c, width: 5, under: false, out: FADE, outDur: .5 } });
    // left pill on the boundary this packet crosses gets a sheen as it passes
    A.shimmer({ rect: L.pill, at: hit + DWELL + SEG * .35, dur: .8, width: 80, radius: 22, opacity: .5 });
  }
});

// -- arrival at the agents: bigger burst
const top = T0 + 4 * (SEG + DWELL);
A.flash({ x: X, y: 512, at: top, r1: 330, scaleY: .55, color: '#D8FF9A', dur: 1.2, opacity: .7 });
A.ripple({ x: X, y: 512, at: top + .1, count: 3, gap: .16, r0: 30, r1: 380, scaleY: .52, color: ['#B8F07A', '#8BE3FF', '#5EE7F0'], width: 4, dur: 1.3 });

// -- sync wave: every layer confirms, top → bottom
layers.slice().reverse().forEach((L, i) => {
  const t = top + 1.1 + i * .16;
  A.flash({ x: X, y: L.y, at: t, r1: 110, scaleY: .55, color: L.c, dur: .5, opacity: .75 });
  A.glow(L.S, { at: t, dur: .5, size: 12, color: L.c });
});
A.shimmer({ rect: [37, 2009, 1617, 74], at: top + 2, dur: 1.2, width: 200, opacity: .35, radius: 12 });   // footer sheen
