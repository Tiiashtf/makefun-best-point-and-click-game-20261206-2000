// audio.js — every sound the game makes is synthesized with WebAudio: no audio
// files ship with the game. One SoundEngine owns the context, the effects and
// the little music-box loop.
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.musicTimer = null;
    this.muted = false;
    // A slow music-box arpeggio in A minor, one note at a time.
    this.melody = [220.0, 261.63, 329.63, 392.0, 329.63, 261.63, 196.0, 246.94, 293.66, 329.63, 392.0, 440.0];
    this.note = 0;
  }

  ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.05;
    this.musicGain.connect(this.ctx.destination);
  }

  unlock() {
    this.ensure();
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
    if (this.ctx && !this.musicTimer) this.startMusic();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.musicGain) this.musicGain.gain.value = muted ? 0 : 0.05;
  }

  tone(freq, seconds, type, volume, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  click() { this.tone(660, 0.06, 'triangle', 0.12); }
  step() { this.tone(180 + Math.random() * 40, 0.05, 'sine', 0.05); }
  pickup() { this.tone(523.25, 0.12, 'sine', 0.14); this.tone(783.99, 0.22, 'sine', 0.12, 0.09); }
  talk() { this.tone(392, 0.07, 'triangle', 0.06); this.tone(330, 0.07, 'triangle', 0.05, 0.07); }
  creak() { this.tone(140, 0.5, 'sawtooth', 0.05); this.tone(95, 0.6, 'sawtooth', 0.05, 0.12); }
  wrong() { this.tone(220, 0.15, 'square', 0.05); this.tone(185, 0.2, 'square', 0.05, 0.1); }
  strike() { this.tone(1200, 0.08, 'sawtooth', 0.06); this.tone(880, 0.3, 'sine', 0.1, 0.05); }
  pour() { this.tone(300, 0.25, 'sine', 0.06); this.tone(240, 0.3, 'sine', 0.06, 0.15); }
  win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.12, i * 0.12));
  }

  startMusic() {
    if (!this.ctx) return;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.ctx) return;
      const freq = this.melody[this.note % this.melody.length];
      this.note += 1;
      const t0 = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(0.5, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
      osc.connect(gain).connect(this.musicGain);
      osc.start(t0);
      osc.stop(t0 + 1.7);
    }, 620);
  }
}
