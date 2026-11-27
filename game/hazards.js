// hazards.js — the dangers that are not the farmer: falling carving
// knives (telegraphed by a growing shadow), sliding knives in the kitchen,
// the glowing ovens, and the pickups that reward a bold turkey.

function makeKnifeFall(level) {
  return {
    kind: 'falling',
    x: rand(60, VIEW_W - 60),
    y: -30,
    vy: 0,
    groundY: rand(120, VIEW_H - 60),
    state: 'falling',   // falling | stuck | gone
    timer: 0,
    warn: 0.55,         // shadow warning before the drop
  };
}

function makeKnifeSlide(level) {
  const fromLeft = Math.random() < 0.5;
  return {
    kind: 'sliding',
    x: fromLeft ? -30 : VIEW_W + 30,
    y: rand(90, VIEW_H - 50),
    vx: (fromLeft ? 1 : -1) * rand(240, 320),
    state: 'sliding',
    timer: 0,
    warn: 0.7,
  };
}

function updateKnives(knives, dt, level, spawnTimer) {
  // Spawn pacing lives in main.js (spawnTimer); here knives just move.
  for (const k of knives) {
    if (k.kind === 'falling') {
      if (k.state === 'falling') {
        if (k.warn > 0) {
          k.warn -= dt;
        } else {
          k.vy += 2600 * dt;
          k.y += k.vy * dt;
          if (k.y >= k.groundY) {
            k.y = k.groundY;
            k.state = 'stuck';
            k.timer = 0.9;
            noiseBurst(0.08, 0.1, 900);
          }
        }
      } else if (k.state === 'stuck') {
        k.timer -= dt;
        if (k.timer <= 0) k.state = 'gone';
      }
    } else if (k.kind === 'sliding') {
      if (k.warn > 0) {
        k.warn -= dt;
      } else {
        k.x += k.vx * dt;
        if (k.x < -60 || k.x > VIEW_W + 60) k.state = 'gone';
      }
    }
  }
  return knives.filter((k) => k.state !== 'gone');
}

function knifeHitsTurkey(k, player) {
  if (player.invuln > 0 || player.dashTimer > 0) return false;
  if (k.kind === 'falling') {
    // Only dangerous at the moment it lands, in a small radius.
    return k.state === 'stuck' && k.timer > 0.55 && dist(k.x, k.y, player.x, player.y) < 34;
  }
  return k.state === 'sliding' && k.warn <= 0 && dist(k.x, k.y, player.x, player.y) < 32;
}

function makePickups(level) {
  const list = level.corn.map((c) => ({ kind: 'corn', x: c.x, y: c.y, t: rand(0, 6) }));
  list.push({ kind: 'feather', x: level.feather.x, y: level.feather.y, t: 0 });
  list.push({ kind: 'pie', x: level.pie.x, y: level.pie.y, t: 0 });
  return list;
}

function pickupValue(kind) {
  if (kind === 'corn') return 100;
  if (kind === 'feather') return 500;
  return 250; // pie
}

function updateOvens(level, player, dt) {
  // Standing in a hot oven builds heat; a full heat meter costs a life.
  let burned = false;
  for (const oven of level.ovens) {
    const inside = pointInRect(player.x, player.y, {
      x: oven.x + 6, y: oven.y + 6, w: oven.w - 12, h: oven.h - 12,
    });
    if (inside && player.invuln <= 0 && player.dashTimer <= 0) {
      oven.heat = Math.min(1, oven.heat + dt * 0.85);
      if (oven.heat >= 1) {
        oven.heat = 0;
        burned = true;
      }
    } else {
      oven.heat = Math.max(0, oven.heat - dt * 0.5);
    }
  }
  return burned;
}
