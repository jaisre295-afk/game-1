/**
 * Procedural Web Audio synthesizer for Ceramic Aperture sound effects.
 * Requires no external audio assets and respects a mute/enabled toggle.
 */
export class SoundManager {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  _ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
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
}
