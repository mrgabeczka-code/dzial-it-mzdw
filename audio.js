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

  play(name) {
    if (typeof this[name] === "function") this[name]();
  }
}

window.SFX = new SoundEngine();
window.AudioFX = window.SFX;
