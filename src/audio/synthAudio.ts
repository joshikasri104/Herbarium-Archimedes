import type { SimEvent } from '../sim/types.ts';

/**
 * Procedural Web Audio sound manager for Herbarium Archimedes:
 *  - Calm ambient glass-harp & warm pad conservatory background music loop
 *  - Distinct gameplay foley SFX (stone cracks, water parcels, Archimedes helices, spores)
 *  - Separate Master, Music, and SFX gain buses with working Mute & localStorage persistence
 */
export class SynthAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;

  public muted = false;
  public musicEnabled = true;
  public volume = 0.75;
  public musicVolume = 0.42;
  public sfxVolume = 0.85;

  private readonly chords: number[][] = [
    [261.63, 329.63, 392.0, 493.88, 587.33], // Cmaj9
    [220.0, 261.63, 329.63, 392.0, 493.88], // Am9
    [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
    [196.0, 246.94, 293.66, 392.0, 440.0], // G6
  ];

  constructor() {
    try {
      const loadNum = (key: string, fallback: number): number => {
        const raw = localStorage.getItem(key);
        if (raw === null) return fallback;
        const parsed = Number(raw);
        return Number.isNaN(parsed) ? fallback : Math.max(0, Math.min(1, parsed));
      };
      this.volume = loadNum('herbarium_volume', 0.75);
      this.musicVolume = loadNum('herbarium_music_volume', 0.42);
      this.sfxVolume = loadNum('herbarium_sfx_volume', 0.85);
      const savedMute = localStorage.getItem('herbarium_muted');
      if (savedMute !== null) this.muted = savedMute === '1';
      const savedMusic = localStorage.getItem('herbarium_music_enabled');
      if (savedMusic !== null) this.musicEnabled = savedMusic === '1';
    } catch {
      // Ignore storage access errors in restricted browsers.
    }
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
      this.startAmbientLoop();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.applyGains();
  }

  public setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.volume > 0 && this.muted) this.muted = false;
    this.applyGains();
    this.persist();
  }

  public setMusicVolume(value: number): void {
    this.musicVolume = Math.max(0, Math.min(1, value));
    this.applyGains();
    this.persist();
  }

  public setSfxVolume(value: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, value));
    this.applyGains();
    this.persist();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyGains();
    this.persist();
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public toggleMusic(): boolean {
    this.musicEnabled = !this.musicEnabled;
    this.applyGains();
    this.persist();
    return this.musicEnabled;
  }

  public playPreview(): void {
    this.unlock();
    if (this.muted || !this.ctx) return;
    this.playArpeggio([392, 493.88, 587.33, 783.99], 0.08, 0.14);
  }

  public dispose(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private applyGains(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain?.gain.setTargetAtTime(this.muted ? 0 : this.volume, now, 0.04);
    this.musicGain?.gain.setTargetAtTime(this.musicEnabled ? this.musicVolume : 0, now, 0.08);
    this.sfxGain?.gain.setTargetAtTime(this.sfxVolume, now, 0.03);
  }

  private persist(): void {
    try {
      localStorage.setItem('herbarium_volume', String(this.volume));
      localStorage.setItem('herbarium_music_volume', String(this.musicVolume));
      localStorage.setItem('herbarium_sfx_volume', String(this.sfxVolume));
      localStorage.setItem('herbarium_muted', this.muted ? '1' : '0');
      localStorage.setItem('herbarium_music_enabled', this.musicEnabled ? '1' : '0');
    } catch {
      // Ignore storage access errors in restricted browsers.
    }
  }

  /**
   * Gentle looping botanical glass-harp ambient conservatory music generator.
   */
  private startAmbientLoop(): void {
    if (this.musicTimer !== null) return;
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted || !this.musicEnabled) return;
      const chordIdx = Math.floor(this.musicStep / 8) % this.chords.length;
      const noteIdx = this.musicStep % 8;
      const chord = this.chords[chordIdx];

      // Warm sustained low pad on beat 0 of every chord bar.
      if (noteIdx === 0) {
        this.playMusicNote(chord[0] * 0.5, 4.6, 'sine', 0.055);
        this.playMusicNote(chord[2] * 0.5, 4.4, 'sine', 0.032);
      }

      // Delicate sunlit glass-harp pluck drifting upward & back across the chord.
      const arpMap = [0, 1, 2, 4, 3, 2, 1, 3];
      const freq = chord[arpMap[noteIdx]] * (noteIdx === 3 ? 2 : 1);
      this.playMusicNote(freq, 1.85, 'triangle', 0.038);
      this.musicStep += 1;
    }, 640);
  }

  private playMusicNote(freq: number, duration: number, type: OscillatorType, volume: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public handleEvents(events: SimEvent[]): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    for (const ev of events) {
      switch (ev.type) {
        case 'tile_trigger':
          this.playTone(210, 120, 0.09, 'triangle', 0.12);
          break;
        case 'tile_tick': {
          const freq = ev.stage === 'critical' ? 680 : ev.stage === 'fracturing' ? 470 : 320;
          const vol = ev.stage === 'critical' ? 0.09 : 0.055;
          this.playTone(freq, freq * 0.72, 0.045, 'sine', vol);
          break;
        }
        case 'tile_collapse':
          this.playNoise(0.28, 360, 0.22);
          this.playTone(130, 48, 0.26, 'sawtooth', 0.09);
          break;
        case 'tile_regen':
          this.playTone(340, 520, 0.16, 'sine', 0.05);
          break;
        case 'parcel_pickup':
          this.playTone(360 - ev.volume * 40, 560, 0.12, 'sine', 0.11);
          break;
        case 'parcel_toss':
          this.playTone(280, 460, 0.14, 'triangle', 0.08);
          break;
        case 'parcel_splash_lost':
          this.playNoise(0.2, 950, 0.12);
          this.playTone(260, 110, 0.18, 'sine', 0.08);
          break;
        case 'parcel_delivered':
          this.playTone(523.25, 659.25, 0.16, 'sine', 0.12);
          if (ev.pressComplete) {
            this.playChord([523.25, 659.25, 783.99, 1046.5], 0.45, 0.09);
          }
          break;
        case 'parcel_rejected':
          this.playTone(190, 145, 0.22, 'sawtooth', 0.08);
          break;
        case 'parcel_purified':
          this.playChord([587.33, 880, 1174.66], 0.28, 0.07);
          break;
        case 'basin_raised':
          this.playNoise(0.18, 1200, 0.08);
          this.playTone(290 + ev.height * 220, 390 + ev.height * 260, 0.24, 'sine', 0.11);
          if (ev.aligned) {
            this.playChord([440, 554.37, 659.25, 880], 0.55, 0.08);
          }
          break;
        case 'screw_rotate':
          this.playTone(240 + ev.step * 55, 190 + ev.step * 45, 0.09, 'triangle', 0.11);
          break;
        case 'screw_aligned':
          this.playChord([392, 493.88, 587.33, 783.99], 0.52, 0.1);
          break;
        case 'screw_misaligned':
          this.playTone(220, 150, 0.16, 'triangle', 0.07);
          break;
        case 'screw_lift_parcel':
          this.playTone(460, 680, 0.11, 'sine', 0.06);
          break;
        case 'valve_flush':
          this.playNoise(0.55, 1600, 0.13);
          this.playTone(420, 620, 0.25, 'sine', 0.08);
          break;
        case 'spore_puff':
          this.playNoise(0.18, 420, 0.055);
          break;
        case 'spore_warning':
          this.playTone(340, 260, 0.22, 'triangle', 0.08);
          break;
        case 'spore_surge_start':
          this.playNoise(0.45, 520, 0.09);
          break;
        case 'spore_surge_clear':
          this.playTone(420, 560, 0.24, 'sine', 0.06);
          break;
        case 'player_jump':
          this.playTone(230, 420, 0.11, 'sine', 0.08);
          break;
        case 'player_land':
          this.playTone(155, 85, 0.075, 'triangle', 0.07);
          break;
        case 'player_interact':
          this.playTone(390, 510, 0.08, 'sine', 0.05);
          break;
        case 'player_fall':
          this.playTone(320, 90, 0.34, 'triangle', 0.13);
          this.playNoise(0.24, 600, 0.1);
          break;
        case 'player_wilt':
          this.playTone(210, 115, 0.3, 'sawtooth', 0.09);
          break;
        case 'arch_unsealed':
          this.playChord([392, 493.88, 587.33, 783.99], 0.75, 0.09);
          break;
        case 'chamber_complete':
          this.playArpeggio([523.25, 659.25, 783.99, 1046.5], 0.09, 0.1);
          break;
        case 'game_complete':
          this.playArpeggio([392, 493.88, 587.33, 783.99, 987.77, 1174.66], 0.1, 0.11);
          break;
      }
    }
  }

  private playTone(
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain ?? this.masterGain ?? ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playChord(freqs: number[], duration: number, volume: number): void {
    freqs.forEach((f, idx) => {
      const ctx = this.ctx;
      if (!ctx) return;
      const now = ctx.currentTime + idx * 0.02;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.sfxGain ?? this.masterGain ?? ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.04);
    });
  }

  private playArpeggio(freqs: number[], stepSec: number, volume: number): void {
    freqs.forEach((f, idx) => {
      const ctx = this.ctx;
      if (!ctx) return;
      const now = ctx.currentTime + idx * stepSec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(gain);
      gain.connect(this.sfxGain ?? this.masterGain ?? ctx.destination);
      osc.start(now);
      osc.stop(now + 0.6);
    });
  }

  private playNoise(duration: number, filterFreq: number, volume: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.4, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain ?? this.masterGain ?? ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const len = ctx.sampleRate * 0.8;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }
}
