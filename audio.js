// ============================================================================
// DZIAŁ IT: ZMIANA W CENTRALI - Web Audio API Synthesizer (Zero zewnętrznych plików)
// ============================================================================

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _playTone(freq, type, duration, gainVal = 0.12, delay = 0, freqEnd = null) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this._playTone(580, "sine", 0.05, 0.08, 0, 420);
  }

  ticket() {
    this._playTone(660, "triangle", 0.09, 0.10, 0);
    this._playTone(880, "triangle", 0.12, 0.10, 0.08);
  }

  phoneRing() {
    // Klasyczny biurowy dzwonek dwutonowy
    for (let i = 0; i < 4; i++) {
      this._playTone(1100, "square", 0.05, 0.05, i * 0.11);
      this._playTone(1400, "square", 0.05, 0.05, i * 0.11 + 0.05);
    }
  }

  alarm() {
    this._playTone(440, "sawtooth", 0.18, 0.10, 0, 320);
    this._playTone(440, "sawtooth", 0.18, 0.10, 0.22, 320);
  }

  success() {
    this._playTone(523.25, "sine", 0.10, 0.12, 0);      // C5
    this._playTone(659.25, "sine", 0.10, 0.12, 0.08);   // E5
    this._playTone(783.99, "sine", 0.18, 0.14, 0.16);   // G5
  }

  stamp() {
    // Pieczątka pisma: krótki basowy "thump" + trzask
    this._playTone(150, "triangle", 0.11, 0.22, 0, 55);
    this._playTone(260, "square", 0.03, 0.07, 0.02, 120);
  }

  error() {
    this._playTone(220, "sawtooth", 0.14, 0.12, 0, 140);
    this._playTone(165, "sawtooth", 0.18, 0.12, 0.12, 110);
  }

  kingaGossip() {
    this._playTone(740, "sine", 0.07, 0.08, 0);
    this._playTone(920, "sine", 0.09, 0.08, 0.07);
    this._playTone(1100, "sine", 0.11, 0.07, 0.15);
  }

  elevatorDing() {
    this._playTone(880, "sine", 0.18, 0.11, 0);
    this._playTone(1318.5, "sine", 0.32, 0.12, 0.14);
  }

  cardBeep(ok = true) {
    if (ok) {
      this._playTone(1200, "sine", 0.07, 0.09, 0);
      this._playTone(1600, "sine", 0.09, 0.09, 0.07);
    } else {
      this._playTone(190, "sawtooth", 0.16, 0.10, 0);
      this._playTone(150, "sawtooth", 0.20, 0.10, 0.16);
    }
  }

  swagBeat() {
    // Funky Thriller / Swag Life bassline
    const notes = [110, 110, 130.8, 146.8, 164.8, 146.8, 130.8, 98];
    notes.forEach((f, i) => {
      this._playTone(f, "sawtooth", 0.14, 0.06, i * 0.18, f * 0.96);
    });
  }

  mumble(volume = 0.05, pitchMul = 1.0) {
    // Cichy, humorystyczny odgłos rozmowy w tle ("mimimi mimimi") — bez wymuszania autoplay!
    if (this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const syllables = 4 + Math.floor(Math.random() * 3);
    const baseFreq = (210 + Math.random() * 55) * pitchMul;
    for (let i = 0; i < syllables; i++) {
      const t = now + i * (0.095 + Math.random() * 0.035);
      const dur = 0.065 + Math.random() * 0.03;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = i % 2 === 0 ? "triangle" : "sawtooth";
      const f0 = baseFreq * (0.88 + Math.random() * 0.34);
      const f1 = f0 * (i === syllables - 1 ? 0.8 : 1.08);
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.linearRampToValueAtTime(f1, t + dur);
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(850 * Math.min(1.4, pitchMul), t);
      filter.Q.setValueAtTime(3.2, t);
      gain.gain.setValueAtTime(0.0005, t);
      gain.gain.linearRampToValueAtTime(volume, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.015);
    }
  }

  voiceBlip(pitchMul = 1.0) {
    if (this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    const f = (240 + Math.random() * 55) * pitchMul;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(80, f * 0.9), now + 0.032);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  play(name) {
    if (typeof this[name] === "function") this[name]();
  }
}

window.SFX = new SoundEngine();
window.AudioFX = window.SFX;
