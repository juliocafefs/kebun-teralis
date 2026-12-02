// Sound, synthesised with WebAudio — no audio files. Short plucked notes
// for the tools, a noise swish for the watering can, a two-tone chime
// for coins, and a slow pentatonic pluck loop drifting under the play.

let ctx = null;
let master = null;
let musicOn = true;
let nextNoteAt = 0;
let melodyStep = 0;

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  nextNoteAt = ctx.currentTime + 0.2;
}

function tone(freq, at, dur, type = 'sine', vol = 0.16, slideTo = null) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(vol, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

function noiseSwish(at, dur, vol = 0.1) {
  if (!ctx || !master) return;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1600;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(at);
}

const now = () => (ctx ? ctx.currentTime : 0);

export const sfx = {
  click() { tone(660, now(), 0.07, 'triangle', 0.1); },
  plant() {
    tone(196, now(), 0.12, 'sine', 0.2);
    tone(392, now() + 0.05, 0.14, 'triangle', 0.12);
  },
  water() { noiseSwish(now(), 0.4, 0.14); },
  harvest() {
    tone(523, now(), 0.1, 'triangle', 0.14);
    tone(659, now() + 0.06, 0.1, 'triangle', 0.14);
    tone(784, now() + 0.12, 0.16, 'triangle', 0.14);
  },
  coin() {
    tone(988, now(), 0.09, 'square', 0.06);
    tone(1319, now() + 0.07, 0.18, 'square', 0.06);
  },
  clear() {
    tone(330, now(), 0.08, 'sawtooth', 0.07);
    tone(247, now() + 0.06, 0.1, 'sawtooth', 0.07);
  },
  error() { tone(147, now(), 0.16, 'square', 0.08); },
  dayEnd() {
    const seq = [392, 330, 262, 196];
    seq.forEach((f, i) => tone(f, now() + i * 0.16, 0.24, 'sine', 0.12));
  },
  win() {
    const seq = [262, 330, 392, 523, 659, 784];
    seq.forEach((f, i) => tone(f, now() + i * 0.11, 0.22, 'triangle', 0.13));
  },
};

// A gentle plucked loop: two bars of a pentatonic pattern, scheduled a
// little ahead of the clock each frame. M toggles it.
const MELODY = [262, 330, 392, 330, 294, 330, 392, 494, 440, 392, 330, 294, 262, 294, 330, 0];

export function updateMusic() {
  if (!ctx || !musicOn) return;
  while (nextNoteAt < ctx.currentTime + 0.25) {
    const freq = MELODY[melodyStep % MELODY.length];
    if (freq) tone(freq, nextNoteAt, 0.5, 'triangle', 0.045);
    if (melodyStep % 8 === 0) tone(131, nextNoteAt, 0.9, 'sine', 0.05);
    melodyStep += 1;
    nextNoteAt += 0.34;
  }
}

export function toggleMusic() {
  musicOn = !musicOn;
  return musicOn;
}
