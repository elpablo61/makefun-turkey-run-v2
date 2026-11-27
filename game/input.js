// input.js — keyboard + mouse input for Turkey Run.
// Owns the pressed-keys set, the click-to-move target, and the on-screen
// buttons (start / restart). Never touches game logic directly: main.js
// reads what this file records.

const KEYS = {};           // currently held keys, by KeyboardEvent.key
const PRESSED = {};        // keys pressed since last frame (edge-triggered)
let mouseX = 0;            // last mouse position, canvas coordinates
let mouseY = 0;
let mouseClicked = false;  // a click happened since last frame
let clickX = 0;            // last click position, canvas coordinates
let clickY = 0;

function canvasFromEvent(canvas, evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (canvas.width / rect.width),
    y: (evt.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function attachInput(canvas) {
  window.addEventListener('keydown', (evt) => {
    const k = evt.key.length === 1 ? evt.key.toLowerCase() : evt.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(evt.key)) {
      evt.preventDefault();
    }
    if (!KEYS[k]) PRESSED[k] = true;
    KEYS[k] = true;
  });
  window.addEventListener('keyup', (evt) => {
    const k = evt.key.length === 1 ? evt.key.toLowerCase() : evt.key;
    KEYS[k] = false;
  });
  canvas.addEventListener('mousemove', (evt) => {
    const p = canvasFromEvent(canvas, evt);
    mouseX = p.x;
    mouseY = p.y;
  });
  canvas.addEventListener('mousedown', (evt) => {
    const p = canvasFromEvent(canvas, evt);
    clickX = p.x;
    clickY = p.y;
    mouseX = p.x;
    mouseY = p.y;
    mouseClicked = true;
  });
}

function keyHeld() {
  // Returns the movement vector from WASD / arrow keys, or null.
  let dx = 0;
  let dy = 0;
  if (KEYS['a'] || KEYS['ArrowLeft']) dx -= 1;
  if (KEYS['d'] || KEYS['ArrowRight']) dx += 1;
  if (KEYS['w'] || KEYS['ArrowUp']) dy -= 1;
  if (KEYS['s'] || KEYS['ArrowDown']) dy += 1;
  if (dx === 0 && dy === 0) return null;
  const len = Math.hypot(dx, dy);
  return { x: dx / len, y: dy / len };
}

function consumePressed(key) {
  if (PRESSED[key]) {
    PRESSED[key] = false;
    return true;
  }
  return false;
}

function endInputFrame() {
  // Call once per frame, after main.js has read the edge-triggered state.
  for (const k of Object.keys(PRESSED)) PRESSED[k] = false;
  mouseClicked = false;
}

function pointInButton(px, py, btn) {
  return px >= btn.x && px <= btn.x + btn.w && py >= btn.y && py <= btn.y + btn.h;
}
