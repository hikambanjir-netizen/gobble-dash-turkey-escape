// Gobble Dash — Turkey Escape
// audio.js — one job: every sound, synthesised live with WebAudio.
// No audio files, no network: oscillators and filtered noise only.

export class SoundBoard {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  // Browsers only allow audio after a user gesture; call from any click/key.
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.context.destination);
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone({ type = 'sine', from = 440, to = null, at = 0, dur = 0.15, vol = 0.25 }) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + at;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    if (to !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise({ at = 0, dur = 0.2, vol = 0.3, freq = 1200 }) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + at;
    const len = Math.max(1, Math.floor(this.context.sampleRate * dur));
    const buffer = this.context.createBuffer(1, len, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(t0);
  }

  // The turkey's signature: three quick descending gobbles.
  gobble(big = false) {
    const base = big ? 300 : 380;
    for (let i = 0; i < 3; i++) {
      this.tone({ type: 'square', from: base - i * 40, to: base - 140 - i * 30, at: i * 0.09, dur: 0.09, vol: 0.16 });
    }
  }

  jump() {
    this.tone({ type: 'sine', from: 280, to: 620, dur: 0.16, vol: 0.2 });
  }

  doubleJump() {
    this.tone({ type: 'sine', from: 420, to: 880, dur: 0.14, vol: 0.18 });
    this.tone({ type: 'triangle', from: 840, to: 1200, at: 0.05, dur: 0.1, vol: 0.1 });
  }

  peck() {
    this.tone({ type: 'triangle', from: 900, to: 1400, dur: 0.07, vol: 0.2 });
    this.tone({ type: 'triangle', from: 1200, to: 1800, at: 0.08, dur: 0.09, vol: 0.2 });
  }

  goldenPeck() {
    [523, 659, 784, 1047].forEach((f, i) => {
      this.tone({ type: 'triangle', from: f, at: i * 0.06, dur: 0.12, vol: 0.18 });
    });
  }

  thud() {
    this.noise({ dur: 0.18, vol: 0.35, freq: 300 });
    this.tone({ type: 'sine', from: 160, to: 60, dur: 0.2, vol: 0.3 });
  }

  knifeWhoosh() {
    this.noise({ dur: 0.25, vol: 0.16, freq: 2600 });
  }

  ovenSizzle() {
    this.noise({ dur: 0.5, vol: 0.22, freq: 4200 });
  }

  spotted() {
    this.tone({ type: 'sawtooth', from: 620, to: 620, dur: 0.09, vol: 0.16 });
    this.tone({ type: 'sawtooth', from: 830, to: 830, at: 0.1, dur: 0.12, vol: 0.16 });
  }

  sneak() {
    this.tone({ type: 'sine', from: 500, to: 760, dur: 0.1, vol: 0.14 });
    this.tone({ type: 'sine', from: 760, to: 990, at: 0.1, dur: 0.12, vol: 0.14 });
  }

  stageClear() {
    [392, 523, 659, 784].forEach((f, i) => {
      this.tone({ type: 'triangle', from: f, at: i * 0.09, dur: 0.16, vol: 0.2 });
    });
  }

  winJingle() {
    const notes = [523, 659, 784, 1047, 784, 1047, 1319];
    notes.forEach((f, i) => {
      this.tone({ type: 'triangle', from: f, at: i * 0.11, dur: 0.22, vol: 0.22 });
    });
    this.gobble(true);
  }

  loseSting() {
    [392, 370, 349, 311].forEach((f, i) => {
      this.tone({ type: 'sawtooth', from: f, at: i * 0.16, dur: 0.22, vol: 0.14 });
    });
    this.tone({ type: 'sine', from: 220, to: 55, at: 0.6, dur: 0.5, vol: 0.25 });
  }

  // A lazy two-bar banjo-ish pluck loop while running; started on play.
  startMusic() {
    if (!this.context || this.musicTimer) return;
    const riff = [262, 330, 392, 330, 294, 392, 440, 392];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.context) return;
      const note = riff[this.musicStep % riff.length];
      this.tone({ type: 'triangle', from: note, dur: 0.14, vol: 0.07 });
      if (this.musicStep % 4 === 2) {
        this.tone({ type: 'triangle', from: note / 2, dur: 0.16, vol: 0.06 });
      }
      this.musicStep++;
    }, 190);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
