// A tiny seeded random generator, so the painted scene (stars, waves, clouds)
// is the same on every load and every screenshot is a deterministic render.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Build a fixed list of decorative scatter points from one seed. */
export function scatterPoints(seed, count, x0, y0, x1, y1) {
  const rand = mulberry32(seed);
  const points = [];
  for (let i = 0; i < count; i += 1) {
    points.push({
      x: x0 + rand() * (x1 - x0),
      y: y0 + rand() * (y1 - y0),
      size: 0.6 + rand() * 1.8,
      phase: rand() * Math.PI * 2,
    });
  }
  return points;
}
