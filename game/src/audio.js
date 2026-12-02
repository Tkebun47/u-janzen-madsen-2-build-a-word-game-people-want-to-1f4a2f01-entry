// Synthesised WebAudio sounds only — no audio files, no network. Every
// sound is a short oscillator or filtered-noise burst, so the game stays a
// handful of static files. Created lazily on the first user gesture, so the
// page never asks for audio before the player has touched it.
export class Sounds {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, seconds, type = 'sine', gain = 0.12, when = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + seconds + 0.05);
  }

  /** Short filtered-noise crackle: a letter burning down. */
  crackle(seconds = 0.25) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    const amp = ctx.createGain();
    amp.gain.value = 0.16;
    src.connect(filter).connect(amp).connect(ctx.destination);
    src.start();
  }

  key() {
    this.tone(660, 0.05, 'square', 0.04);
  }

  submitGood(burnedOut) {
    this.tone(523, 0.12, 'sine', 0.1);
    this.tone(784, 0.16, 'sine', 0.1, 0.08);
    if (burnedOut) this.crackle(0.3);
  }

  submitBad() {
    this.tone(160, 0.22, 'sawtooth', 0.09);
    this.tone(110, 0.28, 'sawtooth', 0.07, 0.05);
  }

  tick() {
    this.tone(980, 0.04, 'square', 0.03);
  }

  gameOver() {
    this.tone(392, 0.3, 'triangle', 0.12);
    this.tone(311, 0.4, 'triangle', 0.12, 0.22);
    this.tone(233, 0.6, 'triangle', 0.12, 0.44);
  }
}
