// Tiny WebAudio synth: no audio files, everything is oscillators.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  play() { tone(520, 0.12, 'triangle', 0.06, 760); },
  hit() { tone(180, 0.16, 'sawtooth', 0.07, 70); tone(90, 0.2, 'square', 0.04, 50); },
  block() { tone(320, 0.14, 'triangle', 0.07, 240); },
  hurt() { tone(240, 0.22, 'sawtooth', 0.08, 110); },
  draw() { tone(700, 0.07, 'sine', 0.035, 940); },
  coin() { tone(1180, 0.1, 'sine', 0.06); tone(1560, 0.16, 'sine', 0.06, null, 0.07); },
  heal() { tone(520, 0.3, 'sine', 0.06, 780); },
  die() { tone(300, 0.5, 'triangle', 0.08, 60); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.07, null, i * 0.13)); },
  bell() { tone(196, 1.1, 'sine', 0.1); tone(294, 0.9, 'sine', 0.05, null, 0.02); },
};
