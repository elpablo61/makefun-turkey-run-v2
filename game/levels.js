// levels.js — shared math helpers plus the three stages of the escape:
// 1 Farmyard at Dawn, 2 Orchard & Garden, 3 The Kitchen. Each stage is one
// arena: obstacles to hide behind, hiding spots, ovens, the exit gate, and
// the farmer's patrol route. Difficulty rises stage by stage.

const VIEW_W = 960;
const VIEW_H = 600;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function rand(a, b) {
  return a + Math.random() * (b - a);
}

function randi(a, b) {
  return Math.floor(rand(a, b + 1));
}

function dist(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

// Circle vs axis-aligned rectangle: returns the push-out vector, or null.
function circleRectPush(cx, cy, r, rect) {
  const nx = clamp(cx, rect.x, rect.x + rect.w);
  const ny = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - nx;
  const dy = cy - ny;
  const d2 = dx * dx + dy * dy;
  if (d2 >= r * r) return null;
  if (d2 === 0) {
    // Centre inside the rectangle: push out along the smallest penetration.
    const left = cx - rect.x;
    const right = rect.x + rect.w - cx;
    const top = cy - rect.y;
    const bottom = rect.y + rect.h - cy;
    const m = Math.min(left, right, top, bottom);
    if (m === left) return { x: -(left + r), y: 0 };
    if (m === right) return { x: right + r, y: 0 };
    if (m === top) return { x: 0, y: -(top + r) };
    return { x: 0, y: bottom + r };
  }
  const d = Math.sqrt(d2);
  const push = (r - d) / d;
  return { x: dx * push, y: dy * push };
}

function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

// Cheap line-of-sight: sample the segment; blocked when a sample lands in
// a solid obstacle. Good enough for a vision cone in a single-screen arena.
function lineBlocked(x1, y1, x2, y2, solids) {
  const steps = 24;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = lerp(x1, x2, t);
    const y = lerp(y1, y2, t);
    for (const s of solids) {
      if (pointInRect(x, y, s)) return true;
    }
  }
  return false;
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

const LEVELS = [
  {
    name: 'Farmyard at Dawn',
    sub: 'Stage 1 of 3 — slip past Farmer Hank',
    theme: 'farmyard',
    lengthMeters: 120,
    farmerSpeed: 118,
    knifeRate: 0.55,
    knifeKind: 'falling',
    playerStart: { x: 90, y: 500 },
    gate: { x: 872, y: 60, w: 64, h: 76, label: 'FOREST GATE' },
    solids: [
      { x: 0, y: 0, w: 960, h: 14 },      // top fence line (visual wall)
      { x: 250, y: 180, w: 150, h: 26 },  // fence run
      { x: 520, y: 330, w: 150, h: 26 },  // fence run
      { x: 120, y: 330, w: 90, h: 90 },   // barn corner
    ],
    hides: [
      { x: 420, y: 470, r: 46, kind: 'hay' },
      { x: 700, y: 200, r: 44, kind: 'hay' },
      { x: 180, y: 130, r: 42, kind: 'hay' },
    ],
    ovens: [],
    farmerStart: { x: 620, y: 420 },
    patrol: [
      { x: 300, y: 420 }, { x: 620, y: 420 },
      { x: 700, y: 130 }, { x: 380, y: 130 },
    ],
    corn: [
      { x: 300, y: 500 }, { x: 480, y: 420 }, { x: 640, y: 520 },
      { x: 820, y: 380 }, { x: 240, y: 240 }, { x: 560, y: 120 },
    ],
    feather: { x: 850, y: 480 },
    pie: { x: 90, y: 110 },
  },
  {
    name: 'Orchard & Garden',
    sub: 'Stage 2 of 3 — the knives fall faster',
    theme: 'garden',
    lengthMeters: 150,
    farmerSpeed: 138,
    knifeRate: 0.85,
    knifeKind: 'falling',
    playerStart: { x: 80, y: 520 },
    gate: { x: 880, y: 70, w: 60, h: 72, label: 'KITCHEN DOOR' },
    solids: [
      { x: 0, y: 0, w: 960, h: 14 },
      { x: 300, y: 140, w: 26, h: 170 },  // hedge wall
      { x: 600, y: 300, w: 26, h: 170 },  // hedge wall
      { x: 420, y: 430, w: 140, h: 24 },  // low wall
    ],
    hides: [
      { x: 200, y: 420, r: 46, kind: 'bush' },
      { x: 480, y: 180, r: 44, kind: 'bush' },
      { x: 760, y: 420, r: 46, kind: 'bush' },
    ],
    ovens: [],
    farmerStart: { x: 500, y: 300 },
    patrol: [
      { x: 200, y: 300 }, { x: 500, y: 300 },
      { x: 760, y: 180 }, { x: 480, y: 470 },
    ],
    corn: [
      { x: 180, y: 520 }, { x: 380, y: 300 }, { x: 520, y: 520 },
      { x: 700, y: 300 }, { x: 850, y: 200 }, { x: 250, y: 120 },
    ],
    feather: { x: 120, y: 180 },
    pie: { x: 880, y: 500 },
  },
  {
    name: 'The Kitchen',
    sub: 'Final stage — dodge the ovens, reach the back door',
    theme: 'kitchen',
    lengthMeters: 90,
    farmerSpeed: 158,
    knifeRate: 1.05,
    knifeKind: 'sliding',
    playerStart: { x: 80, y: 520 },
    gate: { x: 880, y: 70, w: 60, h: 72, label: 'BACK DOOR — FREEDOM' },
    solids: [
      { x: 0, y: 0, w: 960, h: 14 },
      { x: 330, y: 90, w: 300, h: 46 },   // kitchen table
      { x: 120, y: 300, w: 200, h: 40 },  // counter
      { x: 640, y: 330, w: 200, h: 40 },  // counter
    ],
    hides: [
      { x: 210, y: 470, r: 44, kind: 'hay' },   // flour sacks to duck behind
      { x: 760, y: 160, r: 44, kind: 'bush' },  // herb pots
    ],
    ovens: [
      { x: 420, y: 210, w: 120, h: 90, heat: 0 },
      { x: 700, y: 430, w: 120, h: 90, heat: 0 },
    ],
    farmerStart: { x: 500, y: 260 },
    patrol: [
      { x: 220, y: 200 }, { x: 500, y: 260 },
      { x: 760, y: 260 }, { x: 480, y: 480 },
    ],
    corn: [
      { x: 180, y: 520 }, { x: 400, y: 480 }, { x: 580, y: 180 },
      { x: 860, y: 300 }, { x: 240, y: 120 }, { x: 680, y: 520 },
    ],
    feather: { x: 480, y: 90 },
    pie: { x: 90, y: 200 },
  },
];

function levelAt(stageIndex) {
  return LEVELS[clamp(stageIndex, 0, LEVELS.length - 1)];
}
