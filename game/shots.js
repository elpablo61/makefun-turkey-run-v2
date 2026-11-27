// shots.js — deterministic staged scenes for the entry's screenshots.
// ?shot=title | gameplay | caught | escaped boots the game straight into
// a fixed, hand-placed scene (no randomness) so each screenshot shows the
// game at its best and most complete. Real play never uses these paths.

function shotFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === 'title' || shot === 'gameplay' || shot === 'caught' || shot === 'escaped') {
    return shot;
  }
  return null;
}

function applyShot(G, shot) {
  G.shotMode = true;
  setAudioSilent(true); // screenshots need no sound; avoids autoplay warnings
  G.time = 0.5; // frozen clock: deterministic blink / glow phase
  PARTICLES.length = 0;
  FLOATS.length = 0;

  if (shot === 'title') {
    G.state = 'title';
    return;
  }

  if (shot === 'gameplay') {
    // Stage 2, mid-chase: Hank closing in, a knife about to land, corn
    // on the ground, HUD full — the run at its most readable.
    startRun(G, 1);
    G.state = 'playing';
    G.score = 1250;
    G.player.x = 470;
    G.player.y = 380;
    G.player.vx = 150;
    G.player.vy = -40;
    G.player.stepPhase = 1.9;
    G.player.stamina = 62;
    G.farmer.x = 330;
    G.farmer.y = 420;
    G.farmer.vx = 120;
    G.farmer.vy = -30;
    G.farmer.state = 'chase';
    G.farmer.suspicion = 1;
    G.farmer.alertFlash = 0.9;
    G.knives = [
      { kind: 'falling', x: 560, y: 150, vy: 420, groundY: 420, state: 'falling', timer: 0, warn: 0 },
      { kind: 'falling', x: 700, y: -30, vy: 0, groundY: 300, state: 'falling', timer: 0, warn: 0.3 },
    ];
    addFloat(560, 300, '+100', '#ffe27a');
    addFloat(330, 370, 'SPOTTED!', '#ff5340');
    spawnDust(470, 396, 5);
    spawnFeatherPuff(470, 380, 3);
    G.alertText = 'CHASE!';
    G.alertColor = '#ff5340';
    return;
  }

  if (shot === 'caught') {
    startRun(G, 2);
    G.state = 'caught';
    G.score = 2480;
    G.best = 2480;
    G.lives = 0;
    // Hank has Tom by the wing: the pair flanks the end text, both visible.
    G.farmer.x = 368;
    G.farmer.y = 330;
    G.farmer.face = 1;
    G.player.x = 604;
    G.player.y = 350;
    return;
  }

  // escaped
  startRun(G, 2);
  G.state = 'escaped';
  G.score = 7420;
  G.best = 7420;
  G.lives = 2;
  G.player.x = 880;
  G.player.y = 110;
  return;
}
