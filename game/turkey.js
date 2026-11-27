// turkey.js — Tom the turkey: movement, sprint, flap-dash, hiding, and
// the squash-and-stretch run cycle. The player answers at once: velocity
// builds in a few frames and stops almost immediately on key release.

const TURKEY_RADIUS = 20;
const TURKEY_WALK_SPEED = 205;
const TURKEY_SPRINT_SPEED = 285;
const TURKEY_DASH_SPEED = 520;

function makeTurkey(level) {
  return {
    x: level.playerStart.x,
    y: level.playerStart.y,
    vx: 0,
    vy: 0,
    r: TURKEY_RADIUS,
    face: 1,            // -1 left, 1 right
    moving: false,
    sprinting: false,
    stamina: 100,
    dashTimer: 0,       // >0 while a flap-dash is active
    dashCooldown: 0,
    invuln: 0,          // >0 while flashing after a hit
    hidden: false,
    hideSpot: null,
    target: null,       // click-to-move destination, or null
    stepPhase: 0,       // run-cycle phase for the waddle
    squash: 0,          // squash amount on landing / dash
  };
}

function updateTurkey(player, dt, level) {
  const keys = keyHeld();
  let mx = 0;
  let my = 0;
  let hasInput = false;

  if (keys) {
    mx = keys.x;
    my = keys.y;
    hasInput = true;
    player.target = null;
  } else if (player.target) {
    const dx = player.target.x - player.x;
    const dy = player.target.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d < 8) {
      player.target = null;
    } else {
      mx = dx / d;
      my = dy / d;
      hasInput = true;
    }
  }

  const wantSprint = (KEYS['Shift'] || false) && hasInput && player.stamina > 1;
  player.sprinting = wantSprint;

  // Flap-dash: Space, short burst with brief invulnerability, real cooldown.
  player.dashCooldown = Math.max(0, player.dashCooldown - dt);
  if (consumePressed(' ') && player.dashCooldown <= 0 && hasInput) {
    player.dashTimer = 0.22;
    player.dashCooldown = 1.1;
    player.squash = 0.35;
    soundDash();
    spawnFeatherPuff(player.x, player.y, 6);
  }

  let speed = wantSprint ? TURKEY_SPRINT_SPEED : TURKEY_WALK_SPEED;
  if (player.dashTimer > 0) {
    player.dashTimer -= dt;
    speed = TURKEY_DASH_SPEED;
  }

  // Stamina: sprint drains, rest refills. Dashing costs a little too.
  if (wantSprint) player.stamina = Math.max(0, player.stamina - 34 * dt);
  else player.stamina = Math.min(100, player.stamina + 26 * dt);

  const accel = 2400;
  player.vx += mx * accel * dt;
  player.vy += my * accel * dt;
  if (!hasInput) {
    // Stop fast: the turkey answers the keys, it never slides on ice.
    const damp = Math.max(0, 1 - 14 * dt);
    player.vx *= damp;
    player.vy *= damp;
  }
  const v = Math.hypot(player.vx, player.vy);
  if (v > speed) {
    player.vx = (player.vx / v) * speed;
    player.vy = (player.vy / v) * speed;
  }

  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // Arena bounds (the top fence line is a solid; the rest is the wall).
  player.x = clamp(player.x, player.r + 4, VIEW_W - player.r - 4);
  player.y = clamp(player.y, player.r + 16, VIEW_H - player.r - 4);

  // Solid obstacles push the turkey out.
  for (const s of level.solids) {
    const push = circleRectPush(player.x, player.y, player.r, s);
    if (push) {
      player.x += push.x;
      player.y += push.y;
    }
  }

  player.moving = v > 24;
  if (player.moving) {
    player.stepPhase += dt * (wantSprint ? 13 : 9);
    if (Math.abs(player.vx) > 12) player.face = player.vx > 0 ? 1 : -1;
    // Dust puffs while running, more while sprinting.
    if (Math.random() < (wantSprint ? 0.35 : 0.12)) {
      spawnDust(player.x, player.y + player.r - 4, 1);
    }
  }
  player.squash = Math.max(0, player.squash - dt * 2.2);
  player.invuln = Math.max(0, player.invuln - dt);

  // Hiding: standing still-ish inside a haystack or bush hides Tom. The
  // farmer cannot see a hidden turkey unless he walks right up to it.
  player.hidden = false;
  player.hideSpot = null;
  if (!player.sprinting && player.dashTimer <= 0) {
    for (const h of level.hides) {
      if (dist(player.x, player.y, h.x, h.y) < h.r * 0.62) {
        player.hidden = true;
        player.hideSpot = h;
        break;
      }
    }
  }
}

function turkeyHurt(player, fromX, fromY) {
  // Knockback away from the danger plus a short invulnerability window.
  const dx = player.x - fromX;
  const dy = player.y - fromY;
  const d = Math.hypot(dx, dy) || 1;
  player.vx = (dx / d) * 420;
  player.vy = (dy / d) * 420;
  player.invuln = 1.4;
  player.squash = 0.5;
  soundHit();
}
