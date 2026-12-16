// Tiny WebAudio chimes for Twin Harbors — every sound is synthesised in
// code, so the game ships no audio files and never touches the network.

let context = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(freq, start, length, type, gain) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function playFound(combo) {
  const step = Math.min(combo, 8);
  tone(620 + step * 60, 0, 0.22, "sine", 0.16);
  tone(930 + step * 90, 0.07, 0.3, "sine", 0.14);
}

export function playMiss() {
  tone(180, 0, 0.25, "triangle", 0.14);
  tone(140, 0.08, 0.3, "triangle", 0.12);
}

export function playHint() {
  tone(1180, 0, 0.18, "sine", 0.1);
  tone(1560, 0.1, 0.26, "sine", 0.09);
}

export function playTick() {
  tone(980, 0, 0.07, "square", 0.045);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.42, "sine", 0.15));
  tone(1318, 0.55, 0.6, "sine", 0.13);
}

export function playLose() {
  [392, 349, 311, 262].forEach((f, i) => tone(f, i * 0.17, 0.4, "triangle", 0.13));
}
