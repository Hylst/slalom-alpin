// Moteur Audio Web Audio API Synthétisé – Musique d'ambiance + SFX
// Créé par Hylst - Geoffroy avec l'aide d'une IA

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseNode: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private windNode: AudioBufferSourceNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  // Ambient music
  private musicOscs: OscillatorNode[] = [];
  private musicGains: GainNode[] = [];
  private musicMasterGain: GainNode | null = null;
  private musicPlaying = false;
  private musicIntervalId: ReturnType<typeof setInterval> | null = null;
  public enabled: boolean = true;
  public musicEnabled: boolean = true;

  private init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // === AMBIENT MUSIC – Generative alpine pad ===
  public startMusic() {
    if (!this.musicEnabled || this.musicPlaying) return;
    this.init();
    if (!this.ctx) return;
    this.musicPlaying = true;

    try {
      this.musicMasterGain = this.ctx.createGain();
      this.musicMasterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.musicMasterGain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 2);
      this.musicMasterGain.connect(this.ctx.destination);

      // Drone pad – layered sine waves in D minor (atmospheric mountain)
      const baseFreqs = [146.83, 174.61, 220.00, 293.66]; // D3, F3, A3, D4
      baseFreqs.forEach((freq, i) => {
        if (!this.ctx || !this.musicMasterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.25 - i * 0.04, this.ctx.currentTime);
        osc.connect(gain);
        gain.connect(this.musicMasterGain);
        osc.start();
        this.musicOscs.push(osc);
        this.musicGains.push(gain);
      });

      // Gentle LFO modulation for atmospheric movement
      const lfoOsc = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfoOsc.type = 'sine';
      lfoOsc.frequency.setValueAtTime(0.15, this.ctx.currentTime);
      lfoGain.gain.setValueAtTime(3, this.ctx.currentTime);
      lfoOsc.connect(lfoGain);
      if (this.musicOscs[0]) {
        lfoGain.connect(this.musicOscs[0].frequency);
      }
      lfoOsc.start();
      this.musicOscs.push(lfoOsc);

      // Periodic gentle bell chimes (mountain atmosphere)
      this.musicIntervalId = setInterval(() => {
        if (!this.ctx || !this.musicMasterGain || !this.musicEnabled) return;
        const chimeFreqs = [523.25, 659.25, 783.99, 880, 1046.5];
        const freq = chimeFreqs[Math.floor(Math.random() * chimeFreqs.length)];
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 3);
        osc.connect(gain);
        gain.connect(this.musicMasterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 3);
      }, 4000 + Math.random() * 3000);

    } catch (e) {
      console.error("Erreur musique:", e);
    }
  }

  public stopMusic() {
    this.musicPlaying = false;
    if (this.musicMasterGain && this.ctx) {
      this.musicMasterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.5);
    }
    setTimeout(() => {
      this.musicOscs.forEach(o => { try { o.stop(); o.disconnect(); } catch {} });
      this.musicOscs = [];
      this.musicGains = [];
      this.musicMasterGain = null;
    }, 1500);
    if (this.musicIntervalId) {
      clearInterval(this.musicIntervalId);
      this.musicIntervalId = null;
    }
  }

  public setMusicVolume(vol: number) {
    if (this.musicMasterGain && this.ctx) {
      this.musicMasterGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.1);
    }
  }

  // === WIND AMBIANCE ===
  public startWindAmbiance() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    if (this.windNode) return;

    try {
      const bufferSize = this.ctx.sampleRate * 4;
      const buf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.windNode = this.ctx.createBufferSource();
      this.windNode.buffer = buf;
      this.windNode.loop = true;

      this.windFilter = this.ctx.createBiquadFilter();
      this.windFilter.type = 'lowpass';
      this.windFilter.frequency.setValueAtTime(250, this.ctx.currentTime);
      this.windFilter.Q.setValueAtTime(0.8, this.ctx.currentTime);

      this.windGain = this.ctx.createGain();
      this.windGain.gain.setValueAtTime(0.04, this.ctx.currentTime);

      this.windNode.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(this.ctx.destination);
      this.windNode.start();
    } catch (e) {
      console.error("Erreur vent:", e);
    }
  }

  public updateWindAmbiance(speedRatio: number) {
    if (!this.windGain || !this.windFilter || !this.ctx) return;
    this.windGain.gain.setTargetAtTime(0.03 + speedRatio * 0.12, this.ctx.currentTime, 0.1);
    this.windFilter.frequency.setTargetAtTime(200 + speedRatio * 600, this.ctx.currentTime, 0.1);
  }

  public stopWindAmbiance() {
    if (this.windNode) {
      try { this.windNode.stop(); this.windNode.disconnect(); } catch {}
      this.windNode = null;
    }
  }

  // === CARVING SNOW SOUND ===
  public startCarvingSound() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    if (this.noiseNode) return;

    try {
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      this.noiseNode = this.ctx.createBufferSource();
      this.noiseNode.buffer = noiseBuffer;
      this.noiseNode.loop = true;

      this.noiseFilter = this.ctx.createBiquadFilter();
      this.noiseFilter.type = 'bandpass';
      this.noiseFilter.frequency.setValueAtTime(400, this.ctx.currentTime);
      this.noiseFilter.Q.setValueAtTime(1.5, this.ctx.currentTime);

      this.noiseGain = this.ctx.createGain();
      this.noiseGain.gain.setValueAtTime(0, this.ctx.currentTime);

      this.noiseNode.connect(this.noiseFilter);
      this.noiseFilter.connect(this.noiseGain);
      this.noiseGain.connect(this.ctx.destination);
      this.noiseNode.start();
    } catch (e) {
      console.error("Erreur audio:", e);
    }
  }

  public updateCarvingSound(isCarving: boolean, isBraking: boolean, speedRatio: number) {
    if (!this.enabled || !this.ctx || !this.noiseGain || !this.noiseFilter) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const targetGain = isBraking ? 0.4 * speedRatio : (isCarving ? 0.25 * speedRatio : 0.06 * speedRatio);
    const targetFreq = isBraking ? 1400 : (isCarving ? 800 + speedRatio * 500 : 400 + speedRatio * 300);

    this.noiseGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.05);
    this.noiseFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.05);
  }

  public stopCarvingSound() {
    if (this.noiseGain && this.ctx) {
      this.noiseGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
    if (this.noiseNode) {
      try { this.noiseNode.stop(); this.noiseNode.disconnect(); } catch {}
      this.noiseNode = null;
    }
  }

  // === SFX ===
  private playSynth(type: OscillatorType, freq: number, endFreq: number, dur: number, vol = 0.25, ramp: 'exp' | 'lin' = 'exp') {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      if (ramp === 'exp') osc.frequency.exponentialRampToValueAtTime(endFreq, this.ctx.currentTime + dur);
      else osc.frequency.linearRampToValueAtTime(endFreq, this.ctx.currentTime + dur);
      gain.gain.setValueAtTime(vol, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + dur);
    } catch {}
  }

  public playGateClear() {
    this.playSynth('triangle', 587.33, 1174.66, 0.25, 0.3);
    setTimeout(() => this.playSynth('sine', 880, 1318, 0.15, 0.15), 80);
  }

  public playGateMiss() {
    this.playSynth('sawtooth', 200, 100, 0.4, 0.35, 'lin');
    setTimeout(() => this.playSynth('square', 140, 80, 0.3, 0.2), 100);
  }

  public playPoleHit() {
    this.playSynth('square', 400, 60, 0.12, 0.3);
    this.playSynth('sawtooth', 200, 50, 0.08, 0.15);
  }

  public playBoost() {
    this.playSynth('sine', 200, 1200, 0.5, 0.35);
    setTimeout(() => this.playSynth('triangle', 400, 1600, 0.3, 0.15), 100);
  }

  public playJump() {
    this.playSynth('sine', 300, 900, 0.35, 0.3);
  }

  public playLand() {
    this.playSynth('sine', 200, 40, 0.2, 0.45);
    this.playSynth('sawtooth', 100, 30, 0.15, 0.1);
  }

  public playCrash() {
    this.playSynth('sawtooth', 120, 30, 0.7, 0.5, 'lin');
    this.playSynth('square', 80, 20, 0.5, 0.3, 'lin');
    // Scatter noise burst
    if (this.ctx) {
      try {
        const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.3, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.2, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
        src.connect(g);
        g.connect(this.ctx.destination);
        src.start();
      } catch {}
    }
  }

  public playCoin() {
    this.playSynth('sine', 987.77, 1318.51, 0.2, 0.2);
    setTimeout(() => this.playSynth('sine', 1318.51, 1567.98, 0.15, 0.12), 80);
  }

  public playFanfare() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playSynth('triangle', freq, freq * 1.01, 0.5, 0.25);
        this.playSynth('sine', freq * 2, freq * 2.01, 0.4, 0.08);
      }, i * 120);
    });
  }

  public playCountdown() {
    this.playSynth('sine', 440, 440, 0.15, 0.25);
  }

  public playCountdownGo() {
    this.playSynth('triangle', 880, 880, 0.3, 0.35);
    setTimeout(() => this.playSynth('sine', 1174.66, 1174.66, 0.25, 0.2), 100);
  }

  public playClick() {
    this.playSynth('sine', 900, 500, 0.04, 0.12);
  }
}

export const sound = new SoundEngine();
