// main.js — Turkey Run's state machine and game loop: title, playing,
// paused, caught, escaped. Owns the run state (score, lives, stage),
// collisions, scoring and stage transitions. Everything else renders or
// simulates one piece; this file puts the pieces together.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const G = {
  state: 'title',       // title | playing | paused | caught | escaped
  stage: 0,
  stageTime: 0,
  score: 0,
  lives: 3,
  best: 0,
  time: 0,
  player: null,
  farmer: null,
  knives: [],
  pickups: [],
  spawnTimer: 2,
  alertText: '',
  alertColor: '#ff5340',
  message: '',
  messageTimer: 0,
  shake: 0,
  flash: 0,
  shotMode: false,
  startButton: { x: 330, y: 392, w: 300, h: 56 },
  resumeButton: { x: 330, y: 340, w: 300, h: 56 },
  restartButton: { x: 330, y: 400, w: 300, h: 56 },
};

function loadBest() {
  try {
    const raw = window.localStorage.getItem('turkey-run-best');
    G.best = raw ? parseInt(raw, 10) || 0 : 0;
  } catch (err) {
    G.best = 0;
  }
}

function saveBest() {
  if (G.score > G.best) {
    G.best = G.score;
    try {
      window.localStorage.setItem('turkey-run-best', String(G.best));
    } catch (err) {
      // Offline file play may block storage; the best score is a bonus.
    }
  }
}

function showMessage(text, seconds) {
  G.message = text;
  G.messageTimer = seconds || 2.2;
}

function startStage(G, stageIndex) {
  const level = levelAt(stageIndex);
  G.stage = stageIndex;
  G.stageTime = 0;
  G.player = makeTurkey(level);
  G.farmer = makeFarmer(level);
  G.knives = [];
  G.pickups = makePickups(level);
  G.spawnTimer = 1.6;
  G.alertText = '';
  G.message = '';
  G.messageTimer = 0;
  // Ovens cool down between stages.
  for (const oven of level.ovens) oven.heat = 0;
}

function startRun(G, stageIndex) {
  G.score = 0;
  G.lives = 3;
  G.state = 'playing';
  startStage(G, stageIndex || 0);
  showMessage('RUN, TOM, RUN!', 2.4);
  soundGobble();
}

function loseLife(G, fromX, fromY, why) {
  if (G.player.invuln > 0) return;
  G.lives -= 1;
  G.shake = 14;
  G.flash = 0.35;
  G.player.target = null; // stop running blindly into the danger that hit Tom
  spawnBurst(G.player.x, G.player.y, '#ff5340', 10);
  spawnFeatherPuff(G.player.x, G.player.y, 8);
  if (G.lives <= 0) {
    saveBest();
    G.state = 'caught';
    soundCaught();
    return;
  }
  turkeyHurt(G.player, fromX, fromY);
  showMessage(why === 'oven' ? 'TOO HOT! OUT OF THE OVEN!' : 'OUCH! HANK GOT A FEATHER!', 1.8);
  // A real escape window: shove Tom clear of the danger and send Hank to
  // the farthest patrol point, so a hit never chains into a second one.
  const awayX = G.player.x - fromX;
  const awayY = G.player.y - fromY;
  const awayLen = Math.hypot(awayX, awayY) || 1;
  G.player.x = clamp(G.player.x + (awayX / awayLen) * 120, G.player.r + 4, VIEW_W - G.player.r - 4);
  G.player.y = clamp(G.player.y + (awayY / awayLen) * 120, G.player.r + 16, VIEW_H - G.player.r - 4);
  for (const s of levelAt(G.stage).solids) {
    const push = circleRectPush(G.player.x, G.player.y, G.player.r, s);
    if (push) {
      G.player.x += push.x;
      G.player.y += push.y;
    }
  }
  // Hank loses Tom in the scramble and goes back to patrol, far away.
  G.farmer.state = 'patrol';
  G.farmer.suspicion = 0;
  let farSpot = levelAt(G.stage).patrol[0];
  let farDist = -1;
  for (const wp of levelAt(G.stage).patrol) {
    const d = dist(wp.x, wp.y, G.player.x, G.player.y);
    if (d > farDist) {
      farDist = d;
      farSpot = wp;
    }
  }
  G.farmer.x = farSpot.x;
  G.farmer.y = farSpot.y;
}

function clearStage(G) {
  const timeBonus = Math.max(0, Math.round((75 - G.stageTime) * 10));
  G.score += 1000 + timeBonus;
  if (G.stage >= LEVELS.length - 1) {
    G.score += 2000;
    saveBest();
    G.state = 'escaped';
    soundEscaped();
    return;
  }
  soundStageClear();
  startStage(G, G.stage + 1);
  showMessage('STAGE CLEAR! +' + (1000 + timeBonus) + '  —  ' + levelAt(G.stage).name.toUpperCase(), 2.6);
}

function collectPickups(G) {
  const player = G.player;
  for (let i = G.pickups.length - 1; i >= 0; i--) {
    const p = G.pickups[i];
    if (dist(p.x, p.y, player.x, player.y) < 32) {
      G.pickups.splice(i, 1);
      G.score += pickupValue(p.kind);
      addFloat(p.x, p.y - 18, '+' + pickupValue(p.kind), '#ffe27a');
      if (p.kind === 'corn') {
        player.stamina = Math.min(100, player.stamina + 25);
        soundPickup();
        spawnBurst(p.x, p.y, '#e8a33d', 6);
      } else if (p.kind === 'feather') {
        soundFeather();
        spawnFeatherPuff(p.x, p.y, 8);
        showMessage('GOLDEN FEATHER! +500', 1.6);
      } else {
        G.lives = Math.min(3, G.lives + 1);
        soundFeather();
        showMessage('PUMPKIN PIE! +1 LIFE', 1.8);
        spawnBurst(p.x, p.y, '#ff9a1e', 8);
      }
    }
  }
}

function updatePlaying(G, dt) {
  const level = levelAt(G.stage);
  G.stageTime += dt;
  G.time += dt;

  if (consumePressed('p') || consumePressed('Escape')) {
    G.state = 'paused';
    return;
  }
  if (consumePressed('m')) {
    const muted = toggleMute();
    showMessage(muted ? 'SOUND OFF' : 'SOUND ON', 1.2);
  }

  if (mouseClicked) {
    G.player.target = { x: clickX, y: clickY };
  }

  updateTurkey(G.player, dt, level);
  const farmerInfo = updateFarmer(G.farmer, G.player, dt, level, level.farmerSpeed);

  // Alert line: what the turkey needs to know right now.
  if (G.farmer.state === 'chase') {
    G.alertText = farmerInfo.cornered ? 'CORNERED — RUN!' : 'CHASE!';
    G.alertColor = '#ff5340';
  } else if (G.player.hidden) {
    G.alertText = 'HIDDEN';
    G.alertColor = '#7fc93f';
  } else if (G.farmer.state === 'suspicious' || G.farmer.state === 'search') {
    G.alertText = 'HE IS LOOKING FOR YOU…';
    G.alertColor = '#ff9a1e';
  } else {
    G.alertText = '';
  }

  // Knives: spawn on the stage's rhythm, then move and test hits.
  G.spawnTimer -= dt;
  if (G.spawnTimer <= 0) {
    G.knives.push(level.knifeKind === 'sliding' ? makeKnifeSlide(level) : makeKnifeFall(level));
    G.spawnTimer = (1 / level.knifeRate) * rand(0.8, 1.25);
  }
  G.knives = updateKnives(G.knives, dt, level);
  for (const k of G.knives) {
    if (knifeHitsTurkey(k, G.player)) {
      loseLife(G, k.x, k.y, 'knife');
      if (G.state !== 'playing') return;
      break;
    }
  }

  // Ovens: heat builds while Tom stands in one.
  if (updateOvens(level, G.player, dt)) {
    const oven = level.ovens[0];
    loseLife(G, oven.x + oven.w / 2, oven.y + oven.h / 2, 'oven');
    if (G.state !== 'playing') return;
  }

  collectPickups(G);

  // Farmer touch: caught — unless Tom is hidden, dashing or flashing.
  const dFarmer = dist(G.player.x, G.player.y, G.farmer.x, G.farmer.y);
  if (
    dFarmer < G.player.r + G.farmer.r - 4 &&
    G.player.invuln <= 0 &&
    G.player.dashTimer <= 0 &&
    !G.player.hidden
  ) {
    loseLife(G, G.farmer.x, G.farmer.y, 'farmer');
    if (G.state !== 'playing') return;
  }

  // The gate: stage clear, or freedom on the last stage.
  const gate = level.gate;
  if (pointInRect(G.player.x, G.player.y, { x: gate.x - 6, y: gate.y - 6, w: gate.w + 12, h: gate.h + 12 })) {
    clearStage(G);
    return;
  }

  updateParticles(dt);
  if (G.messageTimer > 0) {
    G.messageTimer -= dt;
    if (G.messageTimer <= 0) G.message = '';
  }
  G.shake = Math.max(0, G.shake - dt * 26);
  G.flash = Math.max(0, G.flash - dt);
}

function handleScreenClick(G) {
  if (!mouseClicked) return false;
  if (G.state === 'title' && pointInButton(clickX, clickY, G.startButton)) {
    soundClick();
    startRun(G, 0);
    return true;
  }
  if (G.state === 'paused' && pointInButton(clickX, clickY, G.resumeButton)) {
    soundClick();
    G.state = 'playing';
    return true;
  }
  if ((G.state === 'caught' || G.state === 'escaped') && pointInButton(clickX, clickY, G.restartButton)) {
    soundClick();
    startRun(G, 0);
    return true;
  }
  return false;
}

let lastNow = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const dt = lastNow === 0 ? 0.016 : clamp((now - lastNow) / 1000, 0, 0.05);
  lastNow = now;

  if (G.shotMode) {
    // Screenshot staging: the scene is frozen exactly as shots.js placed
    // it — no simulation runs, so every render is the same picture.
  } else if (G.state === 'title') {
    G.time += dt;
    if (consumePressed('Enter') || consumePressed(' ')) {
      soundClick();
      startRun(G, 0);
    } else {
      handleScreenClick(G);
    }
  } else if (G.state === 'playing') {
    updatePlaying(G, dt);
  } else if (G.state === 'paused') {
    if (consumePressed('p') || consumePressed('Escape')) {
      G.state = 'playing';
    } else {
      handleScreenClick(G);
    }
  } else if (G.state === 'caught' || G.state === 'escaped') {
    G.time += dt;
    if (consumePressed('r') || consumePressed('Enter')) {
      soundClick();
      startRun(G, 0);
    } else {
      handleScreenClick(G);
    }
  }

  // Render (with screen shake while it lasts).
  ctx.save();
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (G.shake > 0.2) {
    ctx.translate(rand(-G.shake, G.shake) * 0.5, rand(-G.shake, G.shake) * 0.5);
  }
  if (G.state === 'title') {
    drawTitle(ctx, G, G.time);
  } else if (G.state === 'paused') {
    drawFrame(ctx, G, G.time);
    drawPaused(ctx, G);
  } else if (G.state === 'caught') {
    drawFrame(ctx, G, G.time);
    drawEndScreen(ctx, G, false);
  } else if (G.state === 'escaped') {
    drawFrame(ctx, G, G.time);
    drawEndScreen(ctx, G, true);
  } else {
    drawFrame(ctx, G, G.time);
  }
  if (G.flash > 0) {
    ctx.fillStyle = 'rgba(255,40,20,' + (G.flash * 0.5).toFixed(2) + ')';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  ctx.restore();
  endInputFrame();
}

function boot() {
  attachInput(canvas);
  loadBest();
  startStage(G, 0);
  G.state = 'title';
  const shot = shotFromQuery();
  if (shot) applyShot(G, shot);
  requestAnimationFrame(frame);
}

boot();
