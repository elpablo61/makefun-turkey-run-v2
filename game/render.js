// render.js — every pixel of Turkey Run, drawn on canvas: the three
// stages, Tom the turkey, Farmer Hank, the knives and ovens, the HUD,
// the title / pause / end screens, particles and floating score text.
// No images are loaded: the art is all vector shapes in this file.

const PARTICLES = [];
const FLOATS = [];

function spawnDust(x, y, n) {
  for (let i = 0; i < n; i++) {
    PARTICLES.push({
      x: x + rand(-6, 6), y: y + rand(-3, 3),
      vx: rand(-24, 24), vy: rand(-38, -8),
      life: rand(0.3, 0.6), maxLife: 0.6,
      size: rand(3, 7), color: '#d9c49a', kind: 'dust',
    });
  }
}

function spawnFeatherPuff(x, y, n) {
  const colors = ['#8a5a2b', '#c97e2e', '#e8a33d', '#f5d9a8'];
  for (let i = 0; i < n; i++) {
    PARTICLES.push({
      x, y: y - 6,
      vx: rand(-90, 90), vy: rand(-120, -20),
      life: rand(0.4, 0.8), maxLife: 0.8,
      size: rand(3, 6), color: colors[randi(0, colors.length - 1)], kind: 'feather',
    });
  }
}

function spawnBurst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    PARTICLES.push({
      x, y,
      vx: rand(-140, 140), vy: rand(-140, 60),
      life: rand(0.3, 0.7), maxLife: 0.7,
      size: rand(3, 7), color, kind: 'burst',
    });
  }
}

function addFloat(x, y, text, color) {
  FLOATS.push({ x, y, text, color: color || '#fff', life: 1.1, maxLife: 1.1 });
}

function updateParticles(dt) {
  for (const p of PARTICLES) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
    p.life -= dt;
  }
  for (let i = PARTICLES.length - 1; i >= 0; i--) {
    if (PARTICLES[i].life <= 0) PARTICLES.splice(i, 1);
  }
  for (const f of FLOATS) {
    f.y -= 42 * dt;
    f.life -= dt;
  }
  for (let i = FLOATS.length - 1; i >= 0; i--) {
    if (FLOATS[i].life <= 0) FLOATS.splice(i, 1);
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function textWithOutline(ctx, text, x, y, size, fill, outline) {
  ctx.font = 'bold ' + size + 'px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 8);
  ctx.strokeStyle = outline || '#3a1c05';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

// ------------------------------------------------------------- backgrounds

function drawBackground(ctx, level, time) {
  if (level.theme === 'farmyard') drawFarmyard(ctx, level, time);
  else if (level.theme === 'garden') drawGarden(ctx, level, time);
  else drawKitchen(ctx, level, time);
}

function drawFarmyard(ctx, level, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 240);
  sky.addColorStop(0, '#f7c873');
  sky.addColorStop(1, '#eda14e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 240);
  // Dawn sun + drifting clouds.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(820, 84, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 3; i++) {
    const cx = ((time * 6 + i * 340) % 1100) - 70;
    ctx.beginPath();
    ctx.ellipse(cx, 52 + i * 26, 52, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Barn on the horizon.
  ctx.fillStyle = '#a33327';
  ctx.fillRect(60, 120, 130, 100);
  ctx.fillStyle = '#7e241b';
  ctx.beginPath();
  ctx.moveTo(48, 122);
  ctx.lineTo(125, 72);
  ctx.lineTo(202, 122);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5d9a8';
  ctx.fillRect(112, 160, 26, 60);
  // Grass + dirt path.
  ctx.fillStyle = '#7a9a3f';
  ctx.fillRect(0, 220, VIEW_W, VIEW_H - 220);
  ctx.fillStyle = '#b98a4e';
  ctx.beginPath();
  ctx.moveTo(60, VIEW_H);
  ctx.bezierCurveTo(300, 420, 600, 380, 900, 120);
  ctx.lineTo(960, 120);
  ctx.bezierCurveTo(660, 400, 380, 460, 140, VIEW_H);
  ctx.closePath();
  ctx.fill();
  drawFences(ctx, level);
  drawPumpkins(ctx, time);
}

function drawGarden(ctx, level, time) {
  ctx.fillStyle = '#8fb84f';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Orchard trees.
  for (let i = 0; i < 5; i++) {
    const tx = 90 + i * 190;
    const ty = 66 + (i % 2) * 22;
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(tx - 7, ty, 14, 42);
    ctx.fillStyle = i % 2 ? '#4a7a2e' : '#5d8f36';
    ctx.beginPath();
    ctx.arc(tx, ty - 6, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d94f2b';
    for (let a = 0; a < 4; a++) {
      const ax = tx + Math.cos(a * 1.7 + i) * 28;
      const ay = ty - 6 + Math.sin(a * 1.7 + i) * 24;
      ctx.beginPath();
      ctx.arc(ax, ay, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Grass tufts + fallen leaves.
  ctx.fillStyle = '#5d8f36';
  for (let i = 0; i < 26; i++) {
    const gx = (i * 97) % VIEW_W;
    const gy = 180 + ((i * 61) % 400);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 4, gy - 10);
    ctx.lineTo(gx + 8, gy);
    ctx.fill();
  }
  ctx.fillStyle = '#e8a33d';
  for (let i = 0; i < 10; i++) {
    const lx = (i * 173 + 40) % VIEW_W;
    const ly = 200 + ((i * 113) % 380);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(i * 0.7);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  drawFences(ctx, level);
}

function drawKitchen(ctx, level, time) {
  // Warm tile floor + wall.
  ctx.fillStyle = '#c98f4e';
  ctx.fillRect(0, 0, VIEW_W, 120);
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(0, 120, VIEW_W, VIEW_H - 120);
  ctx.strokeStyle = '#cbb894';
  ctx.lineWidth = 2;
  for (let x = 0; x <= VIEW_W; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 120);
    ctx.lineTo(x, VIEW_H);
    ctx.stroke();
  }
  for (let y = 120; y <= VIEW_H; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  // Window with evening light.
  ctx.fillStyle = '#7a4a1d';
  ctx.fillRect(400, 16, 160, 88);
  ctx.fillStyle = '#f7c873';
  ctx.fillRect(410, 26, 140, 68);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(510, 52, 18, 0, Math.PI * 2);
  ctx.fill();
  // Hanging pans.
  ctx.strokeStyle = '#5d4030';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(120, 16);
  ctx.lineTo(120, 44);
  ctx.moveTo(230, 16);
  ctx.lineTo(230, 44);
  ctx.stroke();
  ctx.fillStyle = '#8a8d90';
  ctx.beginPath();
  ctx.arc(120, 62, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(230, 62, 17, 0, Math.PI * 2);
  ctx.fill();
  drawFences(ctx, level);
}

function drawFences(ctx, level) {
  // Solid fence runs are drawn as wooden rails; the top wall is a hedge.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(0, 0, VIEW_W, 14);
  ctx.fillStyle = '#4a7a2e';
  for (let x = 0; x < VIEW_W; x += 26) {
    ctx.beginPath();
    ctx.arc(x + 8, 10, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of level.solids) {
    if (s.y === 0) continue;
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(s.x, s.y, s.w, 5);
    ctx.fillRect(s.x, s.y + s.h - 5, s.w, 5);
    for (let x = s.x + 8; x < s.x + s.w; x += 26) {
      ctx.fillRect(x, s.y - 4, 5, s.h + 8);
    }
  }
}

function drawPumpkins(ctx, time) {
  const spots = [[820, 470], [860, 500], [70, 180]];
  for (const [px, py] of spots) {
    ctx.fillStyle = '#d96a1e';
    ctx.beginPath();
    ctx.ellipse(px, py, 22, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a34d12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(px, py, 12, 17, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#4a7a2e';
    ctx.fillRect(px - 2, py - 22, 5, 8);
  }
}

function drawHides(ctx, level) {
  for (const h of level.hides) {
    if (h.kind === 'hay') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#a67c1e';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(h.x + i * 14, h.y - h.r + 8);
        ctx.lineTo(h.x + i * 16, h.y - 6);
        ctx.stroke();
      }
      ctx.fillStyle = '#b98a2e';
      ctx.fillRect(h.x - h.r, h.y - 4, h.r * 2, 6);
    } else {
      ctx.fillStyle = '#3f6d24';
      ctx.beginPath();
      ctx.arc(h.x - 16, h.y, h.r * 0.62, 0, Math.PI * 2);
      ctx.arc(h.x + 16, h.y - 8, h.r * 0.62, 0, Math.PI * 2);
      ctx.arc(h.x, h.y + 6, h.r * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5d8f36';
      ctx.beginPath();
      ctx.arc(h.x - 10, h.y - 12, h.r * 0.4, 0, Math.PI * 2);
      ctx.arc(h.x + 14, h.y + 2, h.r * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawGate(ctx, level, time) {
  const g = level.gate;
  const glow = 0.5 + 0.3 * Math.sin(time * 3);
  ctx.save();
  ctx.shadowColor = '#ffe27a';
  ctx.shadowBlur = 22 * glow;
  ctx.fillStyle = '#2f7a33';
  roundRect(ctx, g.x, g.y, g.w, g.h, 8);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#f5d9a8';
  ctx.lineWidth = 3;
  roundRect(ctx, g.x + 5, g.y + 5, g.w - 10, g.h - 10, 6);
  ctx.stroke();
  ctx.fillStyle = '#ffe27a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EXIT', g.x + g.w / 2, g.y + g.h / 2 - 8);
  ctx.font = 'bold 9px Georgia, serif';
  ctx.fillText('GATE', g.x + g.w / 2, g.y + g.h / 2 + 10);
  ctx.fillStyle = '#3a1c05';
  ctx.font = 'bold 11px Georgia, serif';
  // Keep the label inside the canvas even when the gate hugs the edge.
  ctx.fillText(g.label, clamp(g.x + g.w / 2, 80, VIEW_W - 80), g.y + g.h + 14);
}

function drawOvens(ctx, level, time) {
  for (const o of level.ovens) {
    const flicker = 0.6 + 0.4 * Math.sin(time * 9 + o.x);
    ctx.save();
    ctx.shadowColor = '#ff7a1e';
    ctx.shadowBlur = 26 * flicker;
    ctx.fillStyle = '#4a4a52';
    roundRect(ctx, o.x, o.y, o.w, o.h, 8);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#1e1e24';
    roundRect(ctx, o.x + 12, o.y + 34, o.w - 24, o.h - 46, 5);
    ctx.fill();
    // Fire glow inside the oven mouth.
    ctx.fillStyle = 'rgba(255,' + Math.floor(110 + 60 * flicker) + ',20,0.9)';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + o.h - 18, 26, 12 + 6 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OVEN', o.x + o.w / 2, o.y + 16);
    ctx.fillStyle = '#ff5340';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText('HOT!', o.x + o.w / 2, o.y + 28);
    if (o.heat > 0.05) {
      ctx.fillStyle = '#3a1c05';
      ctx.fillRect(o.x + 10, o.y - 12, o.w - 20, 7);
      ctx.fillStyle = o.heat > 0.66 ? '#ff2e1e' : '#ff9a1e';
      ctx.fillRect(o.x + 10, o.y - 12, (o.w - 20) * o.heat, 7);
    }
  }
}

// ------------------------------------------------------------- characters

function drawTurkey(ctx, player, time) {
  const bob = player.moving ? Math.sin(player.stepPhase) * 3 : Math.sin(time * 2) * 1.5;
  const squashX = 1 + player.squash * 0.25;
  const squashY = 1 - player.squash * 0.25;
  ctx.save();
  ctx.translate(player.x, player.y + bob * 0.4);
  ctx.scale(player.face * squashX, squashY);
  if (player.invuln > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  if (player.hidden) ctx.globalAlpha = 0.55;
  // Tail fan: five autumn feathers.
  const featherColors = ['#c97e2e', '#a34d12', '#e8a33d', '#8a5a2b', '#d96a1e'];
  for (let i = 0; i < 5; i++) {
    const ang = (-0.9 + i * 0.45) * player.face;
    ctx.save();
    ctx.rotate(-ang * 0.9);
    ctx.fillStyle = featherColors[i];
    ctx.beginPath();
    ctx.ellipse(-16, -14, 7, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5d9a8';
    ctx.beginPath();
    ctx.ellipse(-16, -26, 3.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath();
  ctx.ellipse(0, -4, 15, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(-4, 2, 11, 7, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head + beak + wattle.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(14, -18, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(22, -20);
  ctx.lineTo(32, -16);
  ctx.lineTo(22, -13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d94f2b';
  ctx.beginPath();
  ctx.ellipse(20, -10, 3, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e1e24';
  ctx.beginPath();
  ctx.arc(16, -21, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Feet mid-waddle.
  const step = player.moving ? Math.sin(player.stepPhase) * 5 : 0;
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-5, 14);
  ctx.lineTo(-5 + step, 20);
  ctx.moveTo(6, 14);
  ctx.lineTo(6 - step, 20);
  ctx.stroke();
  ctx.restore();

  if (player.hidden) {
    ctx.fillStyle = '#2f7a33';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', player.x, player.y - 46);
  }
}

function drawFarmer(ctx, farmer, time) {
  const chasing = farmer.state === 'chase';
  const suspicious = farmer.state === 'suspicious' || farmer.state === 'search';
  // Vision cone.
  const facing = Math.atan2(farmer.vy, farmer.vx);
  const range = FARMER_VISION_RANGE;
  ctx.save();
  ctx.fillStyle = chasing ? 'rgba(255,60,40,0.13)' : 'rgba(255,220,90,0.10)';
  ctx.beginPath();
  ctx.moveTo(farmer.x, farmer.y);
  ctx.arc(farmer.x, farmer.y, range, facing - FARMER_VISION_HALF_ANGLE, facing + FARMER_VISION_HALF_ANGLE);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const bob = Math.sin(farmer.walkPhase) * 2;
  ctx.save();
  ctx.translate(farmer.x, farmer.y + bob * 0.3);
  ctx.scale(farmer.face, 1);
  // Legs + overalls.
  ctx.fillStyle = '#3a5a8a';
  ctx.fillRect(-11, 2, 9, 18);
  ctx.fillRect(3, 2, 9, 18);
  ctx.fillStyle = '#2f4a73';
  ctx.fillRect(-12, -8, 25, 14);
  // Shirt + arms.
  ctx.fillStyle = '#b03a2a';
  ctx.fillRect(-14, -24, 29, 18);
  ctx.strokeStyle = '#7e241b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -16);
  ctx.lineTo(15, -16);
  ctx.moveTo(-14, -9);
  ctx.lineTo(15, -9);
  ctx.stroke();
  ctx.strokeStyle = '#b03a2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(12, -20);
  ctx.lineTo(24, -2);
  ctx.stroke();
  // Pitchfork in hand.
  ctx.strokeStyle = '#8a8d90';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, -2);
  ctx.lineTo(30, -34);
  ctx.moveTo(24, -34);
  ctx.lineTo(30, -34);
  ctx.moveTo(27, -34);
  ctx.lineTo(30, -40);
  ctx.moveTo(33, -34);
  ctx.lineTo(36, -40);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(0, -32, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(0, -40, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -44, 10, 6, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#1e1e24';
  ctx.beginPath();
  ctx.arc(4, -34, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Alert marks: "!" on chase, "?" while suspicious or searching.
  if (farmer.alertFlash > 0 || chasing) {
    textWithOutline(ctx, '!', farmer.x, farmer.y - 56, 30, '#ff5340', '#3a1c05');
  } else if (suspicious) {
    textWithOutline(ctx, '?', farmer.x, farmer.y - 56, 26, '#ffe27a', '#3a1c05');
  }
  // Suspicion meter while he is getting wary.
  if (farmer.suspicion > 0.05 && farmer.suspicion < 1) {
    ctx.fillStyle = '#3a1c05';
    ctx.fillRect(farmer.x - 22, farmer.y - 50, 44, 6);
    ctx.fillStyle = '#ff9a1e';
    ctx.fillRect(farmer.x - 22, farmer.y - 50, 44 * farmer.suspicion, 6);
  }
}

// ------------------------------------------------------------- items

function drawKnives(ctx, knives) {
  for (const k of knives) {
    if (k.kind === 'falling') {
      if (k.warn > 0) {
        // Telegraph: a growing shadow where the knife will land.
        const a = 0.25 + 0.45 * (1 - k.warn / 0.55);
        ctx.fillStyle = 'rgba(30,10,0,' + a.toFixed(2) + ')';
        ctx.beginPath();
        ctx.ellipse(k.x, k.groundY, 20, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff5340';
        ctx.font = 'bold 16px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', k.x, k.groundY - 16);
      } else if (k.state === 'falling') {
        drawKnifeShape(ctx, k.x, k.y, Math.PI / 2);
        ctx.fillStyle = 'rgba(30,10,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(k.x, k.groundY, 14, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (k.state === 'stuck') {
        drawKnifeShape(ctx, k.x, k.y - 8, Math.PI / 2 - 0.15);
      }
    } else if (k.kind === 'sliding') {
      if (k.warn > 0) {
        // Telegraph: a dashed danger line across the knife's path.
        ctx.save();
        ctx.strokeStyle = 'rgba(255,60,40,0.7)';
        ctx.setLineDash([10, 8]);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(k.vx > 0 ? 0 : VIEW_W, k.y);
        ctx.lineTo(k.vx > 0 ? VIEW_W : 0, k.y);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#ff5340';
        ctx.font = 'bold 14px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', k.vx > 0 ? 24 : VIEW_W - 24, k.y - 12);
      } else {
        drawKnifeShape(ctx, k.x, k.y, k.vx > 0 ? 0 : Math.PI);
      }
    }
  }
}

function drawKnifeShape(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#c0c4c8';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(26, 0);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d4030';
  ctx.fillRect(-12, -4, 12, 8);
  ctx.restore();
}

function drawPickups(ctx, pickups, time) {
  for (const p of pickups) {
    const bobY = Math.sin(time * 3 + p.x) * 4;
    if (p.kind === 'corn') {
      ctx.fillStyle = '#e8a33d';
      ctx.save();
      ctx.translate(p.x, p.y + bobY);
      ctx.rotate(0.5);
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5d9a8';
      for (let r = -1; r <= 1; r++) {
        for (let c = -1; c <= 1; c++) {
          ctx.beginPath();
          ctx.arc(c * 3.4, r * 7, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    } else if (p.kind === 'feather') {
      const glow = 0.5 + 0.3 * Math.sin(time * 4);
      ctx.save();
      ctx.shadowColor = '#ffe27a';
      ctx.shadowBlur = 16 * glow;
      ctx.fillStyle = '#e8a33d';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + bobY, 8, 16, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.ellipse(p.x + 3, p.y + bobY - 8, 3, 7, 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'pie') {
      ctx.save();
      ctx.translate(p.x, p.y + bobY);
      ctx.fillStyle = '#b4661f';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 15, -0.5, 1.1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e8a33d';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 11, -0.4, 1.0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
}

// ------------------------------------------------------------- particles + floats

function drawParticles(ctx) {
  for (const p of PARTICLES) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of FLOATS) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    textWithOutline(ctx, f.text, f.x, f.y, 20, f.color, '#3a1c05');
  }
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------- HUD

function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#e8452c' : '#5d4030';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -6, -11, 0, -5);
  ctx.bezierCurveTo(6, -11, 11, -4, 0, 6);
  ctx.fill();
  ctx.restore();
}

function drawHUD(ctx, G) {
  const level = levelAt(G.stage);
  ctx.fillStyle = 'rgba(30,14,2,0.72)';
  ctx.fillRect(0, 0, VIEW_W, 52);
  ctx.fillStyle = '#f5d9a8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('SCORE', 16, 14);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(String(G.score), 16, 34);

  // Distance: progress bar to the gate + metres left.
  const total = dist(level.playerStart.x, level.playerStart.y, level.gate.x, level.gate.y);
  const left = dist(G.player.x, G.player.y, level.gate.x, level.gate.y);
  const progress = clamp(1 - left / total, 0, 1);
  const metres = Math.max(0, Math.round(level.lengthMeters * (1 - progress)));
  ctx.textAlign = 'center';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = '#f5d9a8';
  ctx.fillText(level.name.toUpperCase() + '  ·  ' + metres + 'm TO THE GATE', VIEW_W / 2, 14);
  ctx.fillStyle = '#3a1c05';
  roundRect(ctx, VIEW_W / 2 - 150, 26, 300, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#7fc93f';
  roundRect(ctx, VIEW_W / 2 - 150, 26, 300 * progress, 12, 6);
  ctx.fill();
  ctx.strokeStyle = '#f5d9a8';
  ctx.lineWidth = 1.5;
  roundRect(ctx, VIEW_W / 2 - 150, 26, 300, 12, 6);
  ctx.stroke();

  // Lives + stamina, right side.
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, VIEW_W - 96 + i * 26, 20, i < G.lives);
  }
  ctx.fillStyle = '#3a1c05';
  roundRect(ctx, VIEW_W - 122, 32, 100, 8, 4);
  ctx.fill();
  ctx.fillStyle = G.player.stamina > 25 ? '#4fc3f7' : '#ff9a1e';
  roundRect(ctx, VIEW_W - 122, 32, 100 * (G.player.stamina / 100), 8, 4);
  ctx.fill();
  ctx.fillStyle = '#f5d9a8';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('SPRINT', VIEW_W - 128, 36);

  // Alert line under the bar.
  if (G.alertText) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillStyle = G.alertColor;
    ctx.strokeStyle = '#3a1c05';
    ctx.lineWidth = 4;
    ctx.strokeText(G.alertText, VIEW_W / 2, 76);
    ctx.fillText(G.alertText, VIEW_W / 2, 76);
  }
  if (G.message) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillStyle = '#fff3c4';
    ctx.strokeStyle = '#3a1c05';
    ctx.lineWidth = 4;
    ctx.strokeText(G.message, VIEW_W / 2, 104);
    ctx.fillText(G.message, VIEW_W / 2, 104);
  }
  // Mute state, bottom-right corner.
  ctx.textAlign = 'right';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillStyle = 'rgba(245,217,168,0.85)';
  ctx.fillText(audioMuted ? 'M: SOUND OFF' : 'M: SOUND ON', VIEW_W - 12, VIEW_H - 12);
}

// ------------------------------------------------------------- screens

function drawButton(ctx, btn, label) {
  const hover = mouseX >= btn.x && mouseX <= btn.x + btn.w && mouseY >= btn.y && mouseY <= btn.y + btn.h;
  ctx.fillStyle = hover ? '#e8a33d' : '#c97e2e';
  ctx.strokeStyle = '#3a1c05';
  ctx.lineWidth = 3;
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
  ctx.fill();
  ctx.stroke();
  textWithOutline(ctx, label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 22, '#fff8e8', '#3a1c05');
}

function drawTitle(ctx, G, time) {
  drawBackground(ctx, levelAt(0), time);
  drawHides(ctx, levelAt(0));
  drawGate(ctx, levelAt(0), time);
  // Posed turkey + farmer for the cover shot, clear of the START button.
  const posedTurkey = { x: 262, y: 492, vx: 0, vy: 0, r: 20, face: 1, moving: false, sprinting: false, stepPhase: 0.6, squash: 0, invuln: 0, hidden: false };
  const posedFarmer = { x: 712, y: 480, vx: 0, vy: 0, r: 24, face: -1, state: 'patrol', suspicion: 0.35, alertFlash: 0, walkPhase: 1.2 };
  drawTurkey(ctx, posedTurkey, time);
  drawFarmer(ctx, posedFarmer, time);
  ctx.fillStyle = 'rgba(30,14,2,0.38)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  textWithOutline(ctx, 'TURKEY RUN', VIEW_W / 2, 118, 84, '#f5d9a8', '#3a1c05');
  textWithOutline(ctx, 'THE GREAT THANKSGIVING ESCAPE', VIEW_W / 2, 178, 26, '#ffe27a', '#3a1c05');
  ctx.fillStyle = '#fff8e8';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Tom the turkey is on the menu. Outrun Farmer Hank, dodge the', VIEW_W / 2, 232);
  ctx.fillText('falling carving knives, keep out of the ovens — and reach the gate.', VIEW_W / 2, 256);
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = '#ffe27a';
  ctx.fillText('Hide in haystacks · Grab corn for points · 3 stages: Farmyard → Orchard → Kitchen', VIEW_W / 2, 292);
  ctx.fillStyle = '#fff8e8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Move: WASD / Arrows or click to run   ·   Sprint: Shift   ·   Flap-dash: Space', VIEW_W / 2, 330);
  ctx.fillText('Pause: P   ·   Sound: M', VIEW_W / 2, 352);
  drawButton(ctx, G.startButton, 'START THE RUN');
  if (G.best > 0) {
    ctx.fillStyle = '#ffe27a';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('BEST SCORE: ' + G.best, VIEW_W / 2, 528);
  }
  if (Math.floor(time * 1.6) % 2 === 0) {
    ctx.fillStyle = '#fff8e8';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('— press ENTER or click START —', VIEW_W / 2, 566);
  }
}

function drawPaused(ctx, G) {
  ctx.fillStyle = 'rgba(20,10,2,0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  textWithOutline(ctx, 'PAUSED', VIEW_W / 2, 240, 56, '#f5d9a8', '#3a1c05');
  ctx.fillStyle = '#fff8e8';
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press P or click to keep running.', VIEW_W / 2, 300);
  drawButton(ctx, G.resumeButton, 'KEEP RUNNING');
}

function drawEndScreen(ctx, G, escaped) {
  ctx.fillStyle = escaped ? 'rgba(20,60,20,0.55)' : 'rgba(40,8,2,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (escaped) {
    textWithOutline(ctx, 'ESCAPED!', VIEW_W / 2, 130, 72, '#7fc93f', '#12300a');
    ctx.fillStyle = '#fff8e8';
    ctx.font = '18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Tom slipped out the back door into the forest —', VIEW_W / 2, 196);
    ctx.fillText('Thanksgiving dinner will have to wait another year.', VIEW_W / 2, 222);
  } else {
    textWithOutline(ctx, 'CAUGHT!', VIEW_W / 2, 130, 72, '#ff5340', '#3a1c05');
    ctx.fillStyle = '#fff8e8';
    ctx.font = '18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Farmer Hank got his turkey after all.', VIEW_W / 2, 196);
    ctx.fillText('The oven was already warming up…', VIEW_W / 2, 222);
  }
  ctx.fillStyle = '#ffe27a';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('SCORE: ' + G.score, VIEW_W / 2, 288);
  ctx.fillStyle = '#fff8e8';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('BEST: ' + G.best + '    ·    STAGE REACHED: ' + (G.stage + 1) + ' / 3', VIEW_W / 2, 326);
  ctx.fillText('Corn +100 · Golden feather +500 · Stage clear +1000', VIEW_W / 2, 356);
  drawButton(ctx, G.restartButton, 'RUN AGAIN');
  ctx.fillStyle = '#fff8e8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('— press R or click RUN AGAIN —', VIEW_W / 2, 528);
}

// ------------------------------------------------------------- frame

function drawFrame(ctx, G, time) {
  const level = levelAt(G.stage);
  drawBackground(ctx, level, time);
  drawHides(ctx, level);
  drawGate(ctx, level, time);
  drawOvens(ctx, level, time);
  drawPickups(ctx, G.pickups, time);
  drawKnives(ctx, G.knives);
  drawTurkey(ctx, G.player, time);
  drawFarmer(ctx, G.farmer, time);
  drawParticles(ctx);
  drawHUD(ctx, G);
}
