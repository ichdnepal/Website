#!/usr/bin/env node
/*
 * Builds the inline SVG map of Nepal's seven provinces used in the
 * "Why Nepal" band of index.html, and writes it between the markers
 *   <!-- nepal-map:start --> ... <!-- nepal-map:end -->
 *
 * Source data (not kept in this repo):
 *   nepal-with-provinces-acesmndr.geojson from
 *   https://github.com/Acesmndr/nepal-geojson (generated-geojson folder)
 *   Copyright (c) 2018 Aashish Manandhar, MIT licence.
 *   It includes the Lipulekh, Kalapani and Limpiyadhura area shown on
 *   Nepal's official map of May 2020.
 *
 * Usage: node tools/build-nepal-map.js <path-to-geojson>
 *
 * Shared borders are split into arcs and each arc is simplified once,
 * so neighbouring provinces still meet exactly after simplification.
 */
"use strict";
const fs = require("fs");
const path = require("path");

const src = process.argv[2];
if (!src) {
  console.error("Usage: node tools/build-nepal-map.js <path-to-geojson>");
  process.exit(1);
}
const INDEX = path.join(__dirname, "..", "index.html");
const WIDTH = 1000;          // viewBox width
const TOLERANCE = 0.9;       // simplification tolerance, in viewBox units
const MID_LAT = 28.3;        // latitude used to correct east-west scale

// Province order in the source file is 1..7. Names are the current official names.
// tone: one of three fills, chosen so that no two neighbours share a colour.
// Labels are placed automatically (see placeLabel) so each name fits inside its province.
const PROVINCES = [
  { name: "Koshi",         tone: "a" },
  { name: "Madhesh",       tone: "b" },
  { name: "Bagmati",       tone: "c" },
  { name: "Gandaki",       tone: "b" },
  { name: "Lumbini",       tone: "a" },
  { name: "Karnali",       tone: "c" },
  { name: "Sudurpashchim", tone: "b" },
];
const KATHMANDU = [85.324, 27.717];
const NAME_SIZE = 21;        // label font size in viewBox units (CSS sets the font)
const MIN_NAME_SIZE = 14;    // a long name may shrink to this to fit

const gj = JSON.parse(fs.readFileSync(src, "utf8"));
if (gj.features.length !== 7) throw new Error("Expected 7 provinces, found " + gj.features.length);
const ringsOf = g => (g.type === "Polygon" ? g.coordinates : g.coordinates.flat());

// ---- projection (simple equirectangular, fine for a country this size) ----
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
gj.features.forEach(f => ringsOf(f.geometry).forEach(r => r.forEach(([x, y]) => {
  minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
})));
const k = Math.cos(MID_LAT * Math.PI / 180);
const scale = WIDTH / ((maxX - minX) * k);
const HEIGHT = Math.ceil((maxY - minY) * scale);
const project = ([x, y]) => [(x - minX) * k * scale, (maxY - y) * scale];
const r1 = v => Math.round(v * 10) / 10;

// ---- topology: which provinces own each point ----
const key = ([x, y]) => x.toFixed(6) + "," + y.toFixed(6);
const owners = new Map();
gj.features.forEach((f, i) => ringsOf(f.geometry).forEach(r => r.forEach(p => {
  const kk = key(p);
  if (!owners.has(kk)) owners.set(kk, new Set());
  owners.get(kk).add(i);
})));
const sig = p => [...owners.get(key(p))].sort().join("|");

// Douglas-Peucker on projected points, endpoints kept
function simplify(pts) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1e-9;
    let best = -1, bestD = 0;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / len;
      if (d > bestD) { bestD = d; best = i; }
    }
    if (bestD > TOLERANCE) { keep[best] = 1; stack.push([a, best], [best, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

// Split a ring at junctions (where the set of owners changes) and simplify each arc
// in a fixed direction, so the shared arc comes out identical for both neighbours.
function simplifyRing(ring) {
  const pts = ring.slice(0, -1); // drop the closing duplicate
  const n = pts.length;
  const isJunction = pts.map((p, i) => {
    const s = sig(p);
    return s.split("|").length > 2 || s !== sig(pts[(i - 1 + n) % n]) || s !== sig(pts[(i + 1) % n]);
  });
  let start = isJunction.indexOf(true);
  if (start < 0) { // no neighbours: simplify as one closed arc
    const proj = pts.concat([pts[0]]).map(project);
    return simplify(proj).slice(0, -1);
  }
  const out = [];
  let arc = [pts[start]];
  for (let s = 1; s <= n; s++) {
    const i = (start + s) % n;
    arc.push(pts[i]);
    if (isJunction[i]) {
      const forward = key(arc[0]) <= key(arc[arc.length - 1]);
      const ordered = forward ? arc : arc.slice().reverse();
      let simp = simplify(ordered.map(project));
      if (!forward) simp = simp.reverse();
      out.push(...simp.slice(0, -1));
      arc = [pts[i]];
    }
  }
  return out;
}

const fmt = pts => "M" + pts.map(([x, y]) => r1(x) + " " + r1(y)).join("L") + "Z";
let totalPoints = 0;
const shapes = gj.features.map(f => ringsOf(f.geometry).map(simplifyRing));
const paths = shapes.map((rs, i) => {
  totalPoints += rs.reduce((n, r) => n + r.length, 0);
  const p = PROVINCES[i];
  return `<path class="tone-${p.tone}" d="${rs.map(fmt).join("")}"><title>${p.name} Province</title></path>`;
});

// ---- label placement ----
const [kx, ky] = project(KATHMANDU);
// keep names clear of the Kathmandu dot and its label (written to the left of the dot)
const avoid = [[kx - 120, ky - 16, kx + 14, ky + 16]];
function insideRings(x, y, rs) {
  let c = false;
  rs.forEach(r => {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
  });
  return c;
}
// Does a label box of the given font size, centred at (x, y), fit inside the province?
function fits(x, y, size, chars, rs) {
  const w = chars * size * 0.62 + 14, h = size * 0.8 + 8;  // Oswald capitals with letter-spacing, plus padding
  const x0 = x - w / 2, x1 = x + w / 2, y0 = y - h / 2, y1 = y + h / 2;
  if (avoid.some(([a, b, c, d]) => x0 < c && x1 > a && y0 < d && y1 > b)) return false;
  for (let t = 0; t <= 1.0001; t += 1 / 12) {
    const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
    if (!insideRings(px, y0, rs) || !insideRings(px, y1, rs) || !insideRings(x0, py, rs) || !insideRings(x1, py, rs)) return false;
  }
  return true;
}
// Try the full size first, then smaller sizes; among the spots that fit,
// pick the one with the most room around it (largest size that still fits there).
function placeLabel(rs, name) {
  const xs = rs.flat().map(p => p[0]), ys = rs.flat().map(p => p[1]);
  const [bx0, bx1, by0, by1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  for (let size = NAME_SIZE; size >= MIN_NAME_SIZE; size -= 1) {
    let best = null;
    for (let x = bx0; x <= bx1; x += 4) for (let y = by0; y <= by1; y += 4) {
      if (!fits(x, y, size, name.length, rs)) continue;
      let room = size; while (room < size * 1.8 && fits(x, y, room + 1, name.length, rs)) room += 1;
      if (!best || room > best.room) best = { x, y, size, room };
    }
    if (best) return best;
  }
  throw new Error("No room for the label " + name);
}
const labels = shapes.map((rs, i) => {
  const p = PROVINCES[i];
  const { x, y, size } = placeLabel(rs, p.name);
  console.log(`  label ${p.name.padEnd(14)} at ${r1(x)}, ${r1(y)} size ${size}`);
  return `<text x="${r1(x)}" y="${r1(y)}"><tspan class="map-name" font-size="${size}">${p.name}</tspan><tspan class="map-num" x="${r1(x)}">${i + 1}</tspan></text>`;
});

const names = PROVINCES.map(p => p.name);
const svg = `<svg class="nepal-map-svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="nepal-map-title nepal-map-desc" focusable="false">
            <title id="nepal-map-title">Map of Nepal's seven provinces</title>
            <desc id="nepal-map-desc">Nepal is divided into seven provinces: ${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}. Kathmandu, the capital, is in Bagmati Province.</desc>
            <g class="map-provinces">${paths.join("")}</g>
            <g class="map-labels" aria-hidden="true">${labels.join("")}</g>
            <g class="map-capital" aria-hidden="true"><circle cx="${r1(kx)}" cy="${r1(ky)}" r="7"/><text x="${r1(kx - 12)}" y="${r1(ky + 5)}">Kathmandu</text></g>
          </svg>`;

const html = fs.readFileSync(INDEX, "utf8");
const re = /(<!-- nepal-map:start -->)[\s\S]*?(<!-- nepal-map:end -->)/;
if (!re.test(html)) throw new Error("index.html has no <!-- nepal-map:start --> ... <!-- nepal-map:end --> markers");
fs.writeFileSync(INDEX, html.replace(re, `$1\n          ${svg}\n          $2`));
console.log(`map written: ${WIDTH}x${HEIGHT}, ${totalPoints} points, ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
