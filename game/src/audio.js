// Tiny synthesized sounds — no audio files, just a few WebAudio notes:
// a soft pluck on pickup, a click on unlock, a warm chord when the lamp
// catches. Created lazily on the first gesture, so browsers never block it.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function note(freq, at, dur, type, gain) {
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime + at);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

export const sfx = {
  unlock() { note(520, 0, 0.12, 'triangle', 0.12); note(780, 0.07, 0.16, 'triangle', 0.12); },
  pickup() { note(660, 0, 0.14, 'sine', 0.14); note(880, 0.08, 0.2, 'sine', 0.12); },
  talk() { note(440, 0, 0.1, 'sine', 0.06); },
  lamp() {
    note(392, 0, 0.5, 'sine', 0.12);
    note(494, 0.08, 0.5, 'sine', 0.12);
    note(587, 0.16, 0.7, 'sine', 0.14);
    note(784, 0.3, 0.9, 'triangle', 0.1);
  },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.12, 0.6, 'triangle', 0.12));
  },
};
