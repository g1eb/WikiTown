import { SIZE, TILES } from '../data/tiles.js';

// Points of a pointy-top hexagon of radius r centred on 0,0.
export const hexPoints = (r) =>
  [0, 1, 2, 3, 4, 5]
    .map((i) => {
      const a = (Math.PI / 180) * (30 + 60 * i);
      return (r * Math.cos(a)).toFixed(1) + ',' + (r * Math.sin(a)).toFixed(1);
    })
    .join(' ');

// Tile centre in map units, tile by id, and adjacent tile ids, all keyed by tile id.
export const POS = {};
export const BY_ID = {};
export const NEIGHBORS = {};

const at = {};
for (const t of TILES) {
  POS[t.id] = { x: SIZE * Math.sqrt(3) * (t.q + t.r / 2), y: SIZE * 1.5 * t.r };
  BY_ID[t.id] = t;
  at[t.q + ',' + t.r] = t.id;
}

const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
for (const t of TILES) {
  NEIGHBORS[t.id] = DIRECTIONS.map(([dq, dr]) => at[(t.q + dq) + ',' + (t.r + dr)]).filter(Boolean);
}

// A place with no adjacent tiles (out at sea) is linked to the tiles two steps
// away, in both directions, so that the arrow keys can still reach and leave it.
const hexDistance = (a, b) => Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.q + a.r - b.q - b.r));
for (const t of TILES) {
  if (NEIGHBORS[t.id].length > 0) continue;
  for (const other of TILES) {
    if (hexDistance(t, other) !== 2) continue;
    NEIGHBORS[t.id].push(other.id);
    NEIGHBORS[other.id].push(t.id);
  }
}

const xs = TILES.map((t) => POS[t.id].x);
const ys = TILES.map((t) => POS[t.id].y);
export const BOUNDS = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
export const CENTER = { x: (BOUNDS.x0 + BOUNDS.x1) / 2, y: (BOUNDS.y0 + BOUNDS.y1) / 2 };
