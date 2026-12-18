/**
 * Procedural Web Audio synthesizer for Ceramic Aperture sound effects.
 * Requires no external audio assets and respects a mute/enabled toggle.
 */
export class SoundManager {
  constructor() {
    this.enabled = true;
    this.musicVolume = 0.45;
    this.ctx = null;
    this.musicGain = null;
    this.currentTheme = null;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    this._syncMusicGain();
  }

  setMusicVolume(volume) {
    this.musicVolume = Math.max(0, Math.min(1, Number(volume)));
    this._syncMusicGain();
  }

  _syncMusicGain() {
    if (!this.musicGain || !this.ctx) return;
    const target = this.enabled ? this.musicVolume * 0.22 : 0;
    this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
  }

  _ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.enabled ? this.musicVolume * 0.22 : 0;
      this.musicGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _playTone({ freq, endFreq, duration, type = 'sine', volume = 0.08, delay = 0 }) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  playJump() {
    this._playTone({ freq: 240, endFreq: 460, duration: 0.14, type: 'triangle', volume: 0.06 });
  }

  playLand() {
    this._playTone({ freq: 140, endFreq: 75, duration: 0.09, type: 'sine', volume: 0.05 });
  }

  playCoin() {
    this._playTone({ freq: 784, endFreq: 1046.5, duration: 0.12, type: 'sine', volume: 0.07 });
    this._playTone({ freq: 1174.6, duration: 0.16, type: 'sine', volume: 0.05, delay: 0.05 });
  }

  playShard() {
    this._playTone({ freq: 523.25, duration: 0.24, type: 'triangle', volume: 0.06 });
    this._playTone({ freq: 659.25, duration: 0.26, type: 'triangle', volume: 0.05, delay: 0.06 });
  }

  playCheckpoint() {
    this._playTone({ freq: 392, duration: 0.35, type: 'sine', volume: 0.08 });
    this._playTone({ freq: 587.33, duration: 0.42, type: 'triangle', volume: 0.06, delay: 0.08 });
  }

  playPuzzleSolved() {
    this._playTone({ freq: 440, duration: 0.28, type: 'triangle', volume: 0.07 });
    this._playTone({ freq: 554.37, duration: 0.32, type: 'triangle', volume: 0.06, delay: 0.07 });
    this._playTone({ freq: 659.25, duration: 0.4, type: 'sine', volume: 0.07, delay: 0.14 });
  }

  playRespawn() {
    this._playTone({ freq: 190, endFreq: 85, duration: 0.24, type: 'sawtooth', volume: 0.05 });
  }

  playLevelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this._playTone({ freq, duration: 0.3, type: 'triangle', volume: 0.07, delay: idx * 0.08 });
    });
  }

  /**
   * Start or switch atmospheric background music ('menu' | 'gameplay').
   * @param {'menu'|'gameplay'} theme
   */
  playMusic(theme) {
    if (this.currentTheme === theme && this.musicTimer !== null) return;
    this.stopMusic();
    this.currentTheme = theme;
    this.musicStep = 0;

    const intervalMs = theme === 'menu' ? 950 : 1200;
    this._tickMusic();
    this.musicTimer = window.setInterval(() => this._tickMusic(), intervalMs);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.currentTheme = null;
  }

  _tickMusic() {
    if (!this.enabled || this.musicVolume <= 0) return;
    const ctx = this._ensureContext();
    if (!ctx || ctx.state !== 'running' || !this.musicGain) return;

    if (this.currentTheme === 'menu') {
      // Short mysterious temple menu motif (D minor / Dorian)
      const motif = [293.66, 349.23, 440.0, 523.25, 440.0, 329.63];
      const freq = motif[this.musicStep % motif.length];
      this._playMusicNote(freq, 1.3, 'sine', 0.38);
      if (this.musicStep % 3 === 0) {
        this._playMusicNote(146.83, 2.6, 'triangle', 0.25); // D3 drone
      }
    } else if (this.currentTheme === 'gameplay') {
      // Calm ancient temple ambient progression
      const melody = [293.66, 329.63, 440.0, 392.0, 349.23, 440.0, 523.25, 440.0];
      const freq = melody[this.musicStep % melody.length];
      this._playMusicNote(freq, 1.7, 'sine', 0.3);
      if (this.musicStep % 4 === 0) {
        const bass = this.musicStep % 8 === 0 ? 146.83 : 164.81; // D3 / E3 pad
        this._playMusicNote(bass, 4.2, 'triangle', 0.28);
      }
    }

    this.musicStep += 1;
  }

  _playMusicNote(freq, duration, type, volume) {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }
}
