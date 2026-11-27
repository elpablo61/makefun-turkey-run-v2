// audio.js — all sound in Turkey Run is synthesised with WebAudio.
// No audio files, no network: every effect is a few oscillators shaped
// in code, so the game stays silent-file-free and fully offline.

let audioCtx = null;
let audioMuted = false;
let audioSilent = false; // screenshot staging: no sound at all, no warnings

function setAudioSilent(v) {
  audioSilent = !!v;
}

function ensureAudio() {
  if (audioMuted || audioSilent) return null;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch (err) {
    return null;
  }
}

function tone(freqFrom, freqTo, dur, type, vol, delay) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freqFrom, t0);
  if (freqTo !== freqFrom) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), t0 + dur);
  gain.gain.setValueAtTime(vol || 0.15, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, vol, lowFreq) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowFreq || 800;
  const gain = ctx.createGain();
  gain.gain.value = vol || 0.2;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
}

function soundGobble() {
  // Tom's signature gobble: a run of quick descending clucks.
  tone(420, 300, 0.09, 'square', 0.12, 0);
  tone(380, 260, 0.09, 'square', 0.12, 0.1);
  tone(340, 220, 0.12, 'square', 0.12, 0.2);
  tone(300, 180, 0.16, 'square', 0.1, 0.32);
}

function soundPickup() {
  tone(660, 880, 0.09, 'sine', 0.16, 0);
  tone(880, 1180, 0.1, 'sine', 0.12, 0.07);
}

function soundFeather() {
  tone(523, 523, 0.1, 'triangle', 0.16, 0);
  tone(659, 659, 0.1, 'triangle', 0.16, 0.1);
  tone(784, 784, 0.14, 'triangle', 0.16, 0.2);
  tone(1046, 1046, 0.2, 'triangle', 0.14, 0.3);
}

function soundAlert() {
  // Farmer spots the turkey: two-note sawtooth sting.
  tone(220, 220, 0.14, 'sawtooth', 0.16, 0);
  tone(330, 330, 0.2, 'sawtooth', 0.16, 0.13);
}

function soundHit() {
  tone(160, 45, 0.25, 'sine', 0.25, 0);
  noiseBurst(0.18, 0.22, 500);
}

function soundDash() {
  noiseBurst(0.16, 0.12, 2400);
  tone(300, 620, 0.14, 'sine', 0.08, 0);
}

function soundClick() {
  tone(700, 500, 0.06, 'square', 0.08, 0);
}

function soundStageClear() {
  tone(523, 523, 0.12, 'triangle', 0.16, 0);
  tone(659, 659, 0.12, 'triangle', 0.16, 0.12);
  tone(784, 784, 0.12, 'triangle', 0.16, 0.24);
  tone(1046, 1046, 0.28, 'triangle', 0.16, 0.36);
}

function soundCaught() {
  tone(392, 392, 0.22, 'sawtooth', 0.16, 0);
  tone(311, 311, 0.22, 'sawtooth', 0.16, 0.22);
  tone(233, 180, 0.5, 'sawtooth', 0.16, 0.44);
}

function soundEscaped() {
  const notes = [523, 659, 784, 1046, 784, 1046, 1318];
  notes.forEach((n, i) => tone(n, n, 0.22, 'triangle', 0.16, i * 0.13));
  tone(262, 262, 0.9, 'sine', 0.1, 0.1);
}

function toggleMute() {
  audioMuted = !audioMuted;
  return audioMuted;
}
