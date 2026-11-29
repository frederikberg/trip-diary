// Greedy clustering in screen space. Points are taken in the order given, so the same points at the
// same zoom always group the same way.

export interface ScreenPoint {
  key: string;
  x: number;
  y: number;
  /** How far the marker reaches left and right of its point beyond a single pin, in pixels. */
  wide?: number;
}

/**
 * Puts each point into the first group whose first point lies within `radius` pixels, else starts a
 * group. A wide marker is a horizontal bar: the distance is counted from its nearer end.
 */
export function cluster(points: ScreenPoint[], radius: number): string[][] {
  const groups: { seed: ScreenPoint; keys: string[] }[] = [];
  for (const p of points) {
    const g = groups.find(
      (c) =>
        Math.hypot(Math.max(0, Math.abs(c.seed.x - p.x) - (c.seed.wide ?? 0) - (p.wide ?? 0)), c.seed.y - p.y) < radius,
    );
    if (g) g.keys.push(p.key);
    else groups.push({ seed: p, keys: [p.key] });
  }
  return groups.map((g) => g.keys);
}

/**
 * Points no farther than `metres` from a spot's first point share that spot (a household at one
 * address). Returns the spots holding two or more points, each in the order given.
 */
export function spots(points: { key: string; lat: number; lon: number }[], metres: number): string[][] {
  const out: { seed: { lat: number; lon: number }; keys: string[] }[] = [];
  for (const p of points) {
    const s = out.find((c) => distanceM(c.seed, p) <= metres);
    if (s) s.keys.push(p.key);
    else out.push({ seed: p, keys: [p.key] });
  }
  return out.filter((s) => s.keys.length > 1).map((s) => s.keys);
}

function distanceM(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const y = (b.lat - a.lat) * 111_320;
  const x = (b.lon - a.lon) * 111_320 * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(x, y);
}

/** The middle of the points. */
export function centroid(points: { lat: number; lon: number }[]): { lat: number; lon: number } {
  const n = points.length;
  return { lat: points.reduce((s, p) => s + p.lat, 0) / n, lon: points.reduce((s, p) => s + p.lon, 0) / n };
}

/** Names as one line: "A", "A & B", "A, B & C". */
export function joinNames(names: string[]): string {
  if (names.length < 2) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} & ${names.at(-1)}`;
}
