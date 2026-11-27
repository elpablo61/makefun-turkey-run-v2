// farmer.js — Farmer Hank: patrol, suspicion, chase, search and the
// cornered boost. He sees through a vision cone, hears sprinting, and
// searches the last place he saw the turkey — he never cheats by knowing
// where a hidden turkey is.

const FARMER_RADIUS = 24;
const FARMER_VISION_RANGE = 265;
const FARMER_VISION_HALF_ANGLE = 0.96; // radians, about 55 degrees

function makeFarmer(level) {
  return {
    x: level.farmerStart.x,
    y: level.farmerStart.y,
    vx: 0,
    vy: 0,
    r: FARMER_RADIUS,
    face: -1,
    state: 'patrol',      // patrol | suspicious | chase | search
    patrolIndex: 0,
    waitTimer: 0,
    lastSeen: { x: level.farmerStart.x, y: level.farmerStart.y },
    suspicion: 0,         // 0..1, full means chase
    searchTimer: 0,
    searchSpots: [],
    alertFlash: 0,        // >0 just after spotting: shows "!"
    walkPhase: 0,
  };
}

function farmerSeesTurkey(farmer, player, level) {
  if (player.hidden) {
    // A hidden turkey is only found when Hank walks almost on top of it.
    return dist(farmer.x, farmer.y, player.x, player.y) < 52;
  }
  const d = dist(farmer.x, farmer.y, player.x, player.y);
  if (d > FARMER_VISION_RANGE) return false;
  const angTo = Math.atan2(player.y - farmer.y, player.x - farmer.x);
  const facing = Math.atan2(farmer.vy, farmer.vx);
  let diff = angTo - facing;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) > FARMER_VISION_HALF_ANGLE && d > 70) return false;
  // Close behind him still counts when the turkey sprints loudly.
  if (Math.abs(diff) > FARMER_VISION_HALF_ANGLE && !player.sprinting) return false;
  return !lineBlocked(farmer.x, farmer.y, player.x, player.y, level.solids);
}

function moveFarmerToward(farmer, tx, ty, speed, dt, level) {
  const dx = tx - farmer.x;
  const dy = ty - farmer.y;
  const d = Math.hypot(dx, dy);
  if (d < 4) return true;
  const vx = (dx / d) * speed;
  const vy = (dy / d) * speed;
  farmer.vx = lerp(farmer.vx, vx, Math.min(1, 8 * dt));
  farmer.vy = lerp(farmer.vy, vy, Math.min(1, 8 * dt));
  farmer.x += farmer.vx * dt;
  farmer.y += farmer.vy * dt;
  farmer.x = clamp(farmer.x, farmer.r + 4, VIEW_W - farmer.r - 4);
  farmer.y = clamp(farmer.y, farmer.r + 16, VIEW_H - farmer.r - 4);
  for (const s of level.solids) {
    const push = circleRectPush(farmer.x, farmer.y, farmer.r, s);
    if (push) {
      farmer.x += push.x;
      farmer.y += push.y;
    }
  }
  if (Math.abs(farmer.vx) > 12) farmer.face = farmer.vx > 0 ? 1 : -1;
  farmer.walkPhase += dt * 8;
  return false;
}

function updateFarmer(farmer, player, dt, level, baseSpeed) {
  farmer.alertFlash = Math.max(0, farmer.alertFlash - dt);
  const sees = farmerSeesTurkey(farmer, player, level);

  if (sees) {
    farmer.lastSeen = { x: player.x, y: player.y };
    // Suspicion builds fast up close, slower at the edge of the cone.
    const d = dist(farmer.x, farmer.y, player.x, player.y);
    const rate = d < 120 ? 2.6 : 1.4;
    farmer.suspicion = Math.min(1, farmer.suspicion + rate * dt);
  } else {
    farmer.suspicion = Math.max(0, farmer.suspicion - 0.55 * dt);
  }

  if (farmer.state !== 'chase' && farmer.suspicion >= 1) {
    farmer.state = 'chase';
    farmer.alertFlash = 0.9;
    soundAlert();
    addFloat(farmer.x, farmer.y - 44, 'SPOTTED!', '#ff5340');
  }

  // Cornered boost: when Tom is pinned against a wall with Hank closing
  // in, Hank smells dinner and speeds up — the escape window is narrow.
  const pinned =
    player.x < 70 || player.x > VIEW_W - 70 || player.y < 80 || player.y > VIEW_H - 70;
  const cornered =
    farmer.state === 'chase' && pinned && dist(farmer.x, farmer.y, player.x, player.y) < 230;

  let speed = baseSpeed;
  if (farmer.state === 'chase') speed = baseSpeed * 1.12;
  if (cornered) speed = baseSpeed * 1.3;

  if (farmer.state === 'patrol') {
    if (farmer.waitTimer > 0) {
      farmer.waitTimer -= dt;
      farmer.vx *= 0.8;
      farmer.vy *= 0.8;
    } else {
      const wp = level.patrol[farmer.patrolIndex % level.patrol.length];
      const arrived = moveFarmerToward(farmer, wp.x, wp.y, speed * 0.62, dt, level);
      if (arrived) {
        farmer.patrolIndex++;
        farmer.waitTimer = rand(0.6, 1.6);
      }
    }
    if (farmer.suspicion > 0.45) {
      farmer.state = 'suspicious';
    }
  } else if (farmer.state === 'suspicious') {
    // Walk to the spot that made him suspicious and look around.
    const arrived = moveFarmerToward(farmer, farmer.lastSeen.x, farmer.lastSeen.y, speed * 0.8, dt, level);
    if (arrived || farmer.suspicion <= 0.05) {
      farmer.state = farmer.suspicion > 0.45 ? 'suspicious' : 'patrol';
      if (farmer.suspicion <= 0.05) farmer.state = 'patrol';
    }
  } else if (farmer.state === 'chase') {
    if (sees) {
      moveFarmerToward(farmer, player.x, player.y, speed, dt, level);
    } else {
      // Lost sight: run to the last seen spot, then search around it.
      const arrived = moveFarmerToward(farmer, farmer.lastSeen.x, farmer.lastSeen.y, speed, dt, level);
      if (arrived) {
        farmer.state = 'search';
        farmer.searchTimer = 3.2;
        farmer.searchSpots = level.hides
          .slice()
          .sort(() => Math.random() - 0.5)
          .slice(0, 2)
          .map((h) => ({ x: h.x, y: h.y }));
      }
    }
    if (farmer.suspicion <= 0.12 && !sees) {
      farmer.state = 'search';
      farmer.searchTimer = 2.4;
      farmer.searchSpots = [];
    }
  } else if (farmer.state === 'search') {
    farmer.searchTimer -= dt;
    if (farmer.searchSpots.length > 0) {
      const spot = farmer.searchSpots[0];
      const arrived = moveFarmerToward(farmer, spot.x, spot.y, speed * 0.7, dt, level);
      if (arrived) farmer.searchSpots.shift();
    } else {
      farmer.vx *= 0.85;
      farmer.vy *= 0.85;
    }
    if (farmer.searchTimer <= 0) {
      farmer.state = 'patrol';
      farmer.suspicion = 0;
    }
  }

  return { cornered, sees };
}
