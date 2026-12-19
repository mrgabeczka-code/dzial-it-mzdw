// ============================================================================
// DZIAŁ IT: ZMIANA W CENTRALI - Adaptive Web Audio Music & SFX Engine
// Oryginalna, proceduralna muzyka w klimacie biurowej komedii ("The Office" vibe)
// z dynamicznymi warstwami nastroju (chill / busy / tense / swag / victory)
// i filtrem dolnoprzepustowym dla menu/dialogów — zero zewnętrznych plików MP3!
// ============================================================================

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicMuted = false;
    this.musicRunning = false;
    this.musicMood = "menu";
    this._targetMood = "menu";
    this._lastMoodChangeAt = 0;
    this._muffled = false;
    this._stepIdx = 0;
    this._nextNoteTime = 0;
    this._schedTimer = null;
    this.musicMaster = null;
    this.musicFilter = null;
    this.noiseBuf = null;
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
    if (this.ctx && !this.musicMaster) {
      this.musicFilter = this.ctx.createBiquadFilter();
      this.musicFilter.type = "lowpass";
      this.musicFilter.frequency.value = this._muffled ? 920 : 18000;
      this.musicFilter.Q.value = 0.7;

      this.musicMaster = this.ctx.createGain();
      this.musicMaster.gain.value = (this.muted || this.musicMuted) ? 0.0001 : 0.34;

      this.musicFilter.connect(this.musicMaster);
      this.musicMaster.connect(this.ctx.destination);

      // Krótki bufor białego szumu do brushed snare / shakera / przewracania stron książki
      const sr = this.ctx.sampleRate || 44100;
      const len = Math.floor(sr * 0.25);
      this.noiseBuf = this.ctx.createBuffer(1, len, sr);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    this._syncMusicGain();
    return this.muted;
  }

  toggleMusicMute() {
    this.musicMuted = !this.musicMuted;
    this._syncMusicGain();
    return this.musicMuted;
  }

  _syncMusicGain() {
    if (!this.ctx || !this.musicMaster) return;
    const now = this.ctx.currentTime;
    const target = (this.muted || this.musicMuted) ? 0.0001 : 0.34;
    try {
      this.musicMaster.gain.cancelScheduledValues(now);
      this.musicMaster.gain.setTargetAtTime(target, now, 0.08);
    } catch (e) {}
  }

  setMusicMuffled(muffled) {
    this._muffled = !!muffled;
    if (!this.ctx || !this.musicFilter) return;
    const now = this.ctx.currentTime;
    try {
      this.musicFilter.frequency.cancelScheduledValues(now);
      this.musicFilter.frequency.setTargetAtTime(this._muffled ? 920 : 18000, now, 0.14);
    } catch (e) {}
  }

  setMusicMood(mood, force = false) {
    const valid = ["menu", "chill", "busy", "tense", "swag", "elevator", "victory"];
    if (!valid.includes(mood)) return;
    if (this.musicMood === mood) return;
    const nowMs = performance.now();
    const prev = this.musicMood;
    // Histereza: zapobiega miganiu nastroju na progu stresu (alarm/swag/winda/victory przechodzą od razu)
    if (!force && mood !== "tense" && mood !== "swag" && mood !== "elevator" && prev !== "elevator" && mood !== "victory" && nowMs - this._lastMoodChangeAt < 1600) {
      this._targetMood = mood;
      return;
    }
    this.musicMood = mood;
    this._targetMood = mood;
    this._lastMoodChangeAt = nowMs;
    if (mood === "tense" && prev !== "tense") this.tensionSting();
    if (mood === "victory" && prev !== "victory") this.fanfare();
  }

  startMusic(initialMood = "chill") {
    this.init();
    if (initialMood) this.musicMood = initialMood;
    if (this.musicRunning || !this.ctx) return;
    this.musicRunning = true;
    this._stepIdx = 0;
    this._nextNoteTime = this.ctx.currentTime + 0.08;
    this._syncMusicGain();
    this._schedTimer = setInterval(() => this._schedulerTick(), 30);
  }

  stopMusic() {
    this.musicRunning = false;
    if (this._schedTimer) {
      clearInterval(this._schedTimer);
      this._schedTimer = null;
    }
  }

  _midi(n) {
    return 440 * Math.pow(2, (n - 69) / 12);
  }

  _bpmForMood(m) {
    if (m === "tense") return 128;
    if (m === "busy") return 118;
    if (m === "elevator") return 116; // ciepła bossa nova w windzie (styl DOORS)
    if (m === "swag") return 96;
    if (m === "menu") return 94;
    if (m === "victory") return 114;
    return 108; // chill office comedy bounce
  }

  _schedulerTick() {
    if (!this.musicRunning || !this.ctx || !this.musicFilter) return;
    if (this.ctx.state !== "running") return;
    const lookahead = 0.14;
    while (this._nextNoteTime < this.ctx.currentTime + lookahead) {
      this._scheduleStep(this._stepIdx, this._nextNoteTime, this.musicMood);
      const bpm = this._bpmForMood(this.musicMood);
      const stepDur = 60 / bpm / 2; // ósemki
      this._nextNoteTime += stepDur;
      this._stepIdx = (this._stepIdx + 1) % 32; // 4 takty × 8 ósemek
    }
  }

  _mNote(midi, time, dur, type, vol, cutoff = null) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(this._midi(midi), time);

    g.gain.setValueAtTime(0.0005, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0005, time + dur);

    if (cutoff) {
      const f = this.ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.setValueAtTime(cutoff, time);
      osc.connect(f);
      f.connect(g);
    } else {
      osc.connect(g);
    }
    g.connect(this.musicFilter);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  _mNoise(time, dur, vol, hpFreq = 4500, bpQ = 1.4) {
    if (!this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(hpFreq, time);
    f.Q.setValueAtTime(bpQ, time);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0005, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0005, time + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.musicFilter);
    src.start(time);
    src.stop(time + dur + 0.02);
  }

  _mKick(time, vol = 0.24, startHz = 135) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(startHz, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.0005, time + 0.14);
    osc.connect(g);
    g.connect(this.musicFilter);
    osc.start(time);
    osc.stop(time + 0.16);
  }

  _scheduleStep(s, t, mood) {
    if (this.muted || this.musicMuted) return;
    const bar = Math.floor(s / 8); // 0..3
    const b = s % 8;               // 0..7

    if (mood === "tense") {
      // Groźne G-moll: Gm -> Eb -> Cm -> D7 (pulsujący bas, tykanie zegara, napięte akordy)
      const roots = [43, 39, 36, 38];
      const chords = [
        [55, 58, 62], [51, 55, 58], [48, 51, 55], [50, 54, 57]
      ];
      const root = roots[bar];
      const ch = chords[bar];
      // Pulsujący ósemkowy bas
      this._mNote(root + (b % 2 === 1 ? 12 : 0), t, 0.18, "sawtooth", b % 2 === 0 ? 0.16 : 0.08, 420);
      // Bicie serca (kick)
      if (b === 0 || b === 3 || b === 6) this._mKick(t, b === 0 ? 0.26 : 0.18, 120);
      // Tykanie zegara kryzysu
      this._mNoise(t, 0.025, b % 2 === 0 ? 0.08 : 0.045, 5200, 3.0);
      // Napięte staccato smyczkowo-pianinowe
      if (b === 0 || b === 4) {
        ch.forEach((n) => this._mNote(n + 12, t, 0.22, "triangle", 0.06, 1600));
      }
      // Suspensowy motyw melodyczny (wysokie minorowe pingi)
      const motif = [74, null, 75, null, 74, null, 70, null, 72, null, null, 70, 69, null, 66, null];
      const mn = motif[s % 16];
      if (mn) this._mNote(mn, t, 0.16, "square", 0.032, 1300);
      return;
    }

    if (mood === "elevator") {
      // Klasyczna muzyczka windowa bossa nova (lekka, kojąca, inspirowana stylem DOORS!)
      // Fmaj7 -> Gm7 -> Em7 -> C9 (100% autorska melodia!)
      const roots = [41, 43, 40, 48];
      const fifths = [48, 50, 47, 43];
      const chords = [
        [53, 57, 60, 64], // Fmaj7
        [55, 58, 62, 65], // Gm7
        [52, 55, 59, 62], // Em7
        [52, 58, 62, 67]  // C9
      ];
      const melody = [
        72, null, 74, null, 76, 72, null, 69,
        70, null, 72, null, 74, null, 70, null,
        71, null, 72, 74, 76, null, 74, 71,
        72, null, 70, null, 69, null, 67, null
      ];
      const root = roots[bar];
      const fifth = fifths[bar];
      const ch = chords[bar];
      // Miękki bas bossa nova (root - root/fifth - fifth)
      if (b === 0) this._mNote(root, t, 0.38, "triangle", 0.16, 480);
      if (b === 3) this._mNote(root, t, 0.16, "triangle", 0.09, 460);
      if (b === 4) this._mNote(fifth, t, 0.34, "triangle", 0.14, 480);
      if (b === 7) this._mNote(fifth, t, 0.14, "triangle", 0.08, 440);
      // Ciepłe synkopowane akordy e-piano (klawisz Rhode-sowy)
      const compHit = (bar % 2 === 0) ? (b === 0 || b === 3 || b === 6) : (b === 2 || b === 5);
      if (compHit) {
        ch.forEach((n, idx) => {
          this._mNote(n, t + idx * 0.012, 0.28, "sine", 0.048, 1750);
        });
      }
      // Delikatny wibrafon / melodyka windowa
      const mn = melody[s];
      if (mn) {
        this._mNote(mn, t, 0.34, "sine", 0.072, 2600);
        this._mNote(mn + 12, t, 0.18, "triangle", 0.018, 3200);
      }
      // Lekka perkusja brush/shaker + drewniane clave (bossa clave!)
      this._mNoise(t, 0.032, b % 2 === 0 ? 0.034 : 0.022, 5800, 1.8);
      const claveHit = (bar % 2 === 0) ? (b === 0 || b === 3 || b === 6) : (b === 2 || b === 5);
      if (claveHit) this._mNoise(t, 0.022, 0.042, 1950, 5.5);
      if (b === 0) this._mKick(t, 0.07, 105);
      return;
    }

    if (mood === "swag") {
      // Chillowy funkowy G-moll groove dla Mirka w Palarni!
      const bass = [43, null, 46, 48, 50, null, 48, 46, 43, null, 41, null, 39, null, 42, null];
      const bn = bass[s % 16];
      if (bn) this._mNote(bn, t, 0.24, "sawtooth", 0.14, 540);
      if (b === 0 || b === 5) this._mKick(t, 0.22, 118);
      if (b === 2 || b === 6) this._mNoise(t, 0.08, 0.11, 2400, 1.1);
      if (b % 2 === 1) this._mNoise(t, 0.035, 0.05, 6200, 2.0);
      if (b === 0 || b === 3 || b === 6) {
        const ch = bar % 2 === 0 ? [55, 58, 62, 65] : [51, 55, 58, 62];
        ch.forEach((n) => this._mNote(n, t, 0.18, "triangle", 0.045, 1900));
      }
      return;
    }

    // Oryginalny motyw komedii biurowej (w klimacie "The Office"): G major bounce!
    // G -> Em -> C -> D7
    const roots = [43, 40, 36, 38]; // G2, E2, C2, D2
    const chords = [
      [55, 59, 62], // G
      [52, 55, 59], // Em
      [48, 52, 55], // C
      [50, 54, 57]  // D
    ];
    // Lekka, chwytliwa melodia w stylu pianina / melodyki biurowej (100% autorska!)
    const melodyChill = [
      74, null, 71, 74, 79, null, 74, null,
      76, null, 74, 71, 67, null, 71, null,
      72, null, 69, 72, 76, null, 72, null,
      74, null, 71, 69, 67, null, null, null
    ];
    const root = roots[bar];
    const ch = chords[bar];
    const isBusy = mood === "busy";
    const isMenu = mood === "menu";
    const isVic = mood === "victory";

    // Podskakujący bas (root -> fifth)
    if (b === 0 || b === 4 || (isBusy && b === 6)) {
      this._mNote(b === 4 ? root + 7 : root, t, isMenu ? 0.34 : 0.24, "triangle", isMenu ? 0.12 : 0.18, 680);
    }

    // Ciepłe akordy Rhodes / pianina biurowego
    if (b === 0 || b === 2 || b === 4 || b === 6 || (isBusy && (b === 3 || b === 7))) {
      const vol = isMenu ? 0.032 : (b % 4 === 0 ? 0.052 : 0.036);
      ch.forEach((n, idx) => {
        const strum = isVic ? idx * 0.025 : 0;
        this._mNote(n + (isVic ? 12 : 0), t + strum, isMenu ? 0.28 : 0.18, "triangle", vol, 2100);
      });
    }

    // Wesoła melodia prowadząca (pianino/melodyka)
    const mel = melodyChill[s];
    if (mel && (!isMenu || b % 2 === 0)) {
      const leadVol = isVic ? 0.095 : isBusy ? 0.075 : 0.068;
      this._mNote(mel + (isVic ? 12 : 0), t, isVic ? 0.32 : 0.22, isBusy ? "sine" : "triangle", leadVol, 2800);
      if (isVic && b === 0) this._mNote(mel + 16, t, 0.36, "sine", 0.05, 3200);
    }

    // Lekka perkusja biurowa (kick + shaker/rimshot)
    if (!isMenu) {
      if (b === 0 || b === 4) this._mKick(t, isBusy ? 0.18 : 0.12, 130);
      if (b === 2 || b === 6) this._mNoise(t, 0.045, isBusy ? 0.08 : 0.045, 3400, 1.8);
      if (isBusy) this._mNoise(t, 0.028, 0.038, 6500, 2.5);
    }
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

  _playNoiseBurst(duration = 0.09, freq = 2200, gainVal = 0.08, q = 1.2) {
    if (this.muted || !this.ctx || !this.noiseBuf || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(freq, now);
    f.Q.setValueAtTime(q, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(f);
    f.connect(g);
    g.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  handDryer() {
    this.init();
    if (this.muted || !this.ctx || !this.noiseBuf || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const fan = this.ctx.createBufferSource(), filter = this.ctx.createBiquadFilter(), gain = this.ctx.createGain();
    fan.buffer = this.noiseBuf;
    fan.loop = true;
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.18);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.10, now + 0.18);
    gain.gain.setValueAtTime(0.10, now + 1.32);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
    fan.connect(filter).connect(gain).connect(this.ctx.destination);
    fan.start(now); fan.stop(now + 1.6);
  }

  click() {
    this._playTone(580, "sine", 0.05, 0.08, 0, 420);
  }

  pageFlip() {
    this.init();
    this._playNoiseBurst(0.11, 2600, 0.09, 0.9);
    this._playTone(320, "triangle", 0.05, 0.04, 0.02, 460);
  }

  wheelWhoosh() {
    this.init();
    this._playNoiseBurst(0.12, 900, 0.07, 1.5);
    this._playTone(220, "sine", 0.09, 0.05, 0, 390);
  }

  tickPulse(urgent = false) {
    this._playTone(urgent ? 1050 : 760, "triangle", 0.035, urgent ? 0.075 : 0.045, 0, urgent ? 880 : 620);
  }

  tensionSting() {
    this._playTone(196, "sawtooth", 0.35, 0.07, 0, 147);
    this._playTone(233.1, "triangle", 0.42, 0.08, 0.06, 185);
  }

  fanfare() {
    [392, 493.9, 587.3, 784].forEach((f, i) => {
      this._playTone(f, "triangle", 0.28, 0.11, i * 0.09);
    });
  }

  partyPop() {
    this.init();
    this._playNoiseBurst(0.08, 3200, 0.12, 0.9);
    this._playTone(260, "sine", 0.14, 0.11, 0, 740);
    this._playTone(523.25, "triangle", 0.12, 0.08, 0.06, 659.25);
  }

  laugh() {
    this.init();
    // Zabawne "ha-ha-ha!" biurowe
    const bursts = [
      { f: 420, t: 0.0, d: 0.08 },
      { f: 480, t: 0.11, d: 0.08 },
      { f: 520, t: 0.22, d: 0.09 },
      { f: 460, t: 0.34, d: 0.11 },
      { f: 390, t: 0.47, d: 0.13 }
    ];
    bursts.forEach((b) => {
      this._playTone(b.f, "triangle", b.d, 0.09, b.t, b.f * 1.18);
      this._playTone(b.f * 1.5, "sine", b.d * 0.8, 0.04, b.t + 0.01, b.f * 1.35);
    });
  }

  chuckle() {
    this.init();
    this._playTone(300, "triangle", 0.07, 0.07, 0, 360);
    this._playTone(330, "triangle", 0.08, 0.07, 0.09, 280);
  }

  ticket() {
    this._playTone(660, "triangle", 0.09, 0.10, 0);
    this._playTone(880, "triangle", 0.12, 0.10, 0.08);
  }

  phoneRing() {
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
    this._playTone(523.25, "sine", 0.10, 0.12, 0);
    this._playTone(659.25, "sine", 0.10, 0.12, 0.08);
    this._playTone(783.99, "sine", 0.18, 0.14, 0.16);
  }

  stamp() {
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
    const notes = [110, 110, 130.8, 146.8, 164.8, 146.8, 130.8, 98];
    notes.forEach((f, i) => {
      this._playTone(f, "sawtooth", 0.14, 0.06, i * 0.18, f * 0.96);
    });
  }

  mumble(volume = 0.05, pitchMul = 1.0) {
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
