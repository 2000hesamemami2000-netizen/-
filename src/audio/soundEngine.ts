/**
 * Modular Web Audio API Synthesizer for Jungle War.
 * Decoupled from gameplay logic so custom audio files (MP3/WAV) can easily replace synthesized tones.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled = true;
  private musicEnabled = false;
  private sfxVolume = 0.7;
  private musicVolume = 0.35;
  private musicTimer: number | null = null;
  private ambientStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public configure(opts: {
    soundEnabled: boolean;
    musicEnabled: boolean;
    sfxVolume: number;
    musicVolume: number;
  }) {
    this.soundEnabled = opts.soundEnabled;
    this.sfxVolume = opts.sfxVolume;
    this.musicVolume = opts.musicVolume;

    if (opts.musicEnabled !== this.musicEnabled) {
      this.musicEnabled = opts.musicEnabled;
      if (this.musicEnabled) {
        this.startAmbientMusic();
      } else {
        this.stopAmbientMusic();
      }
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainAmount = 0.2,
    delay = 0,
    slideToFreq?: number
  ) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
    }

    const finalGain = Math.max(0.001, gainAmount * this.sfxVolume);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(finalGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playCardSelect() {
    this.playTone(440, 0.09, 'triangle', 0.16, 0, 580);
  }

  public playCardDeselect() {
    this.playTone(380, 0.08, 'triangle', 0.12, 0, 290);
  }

  public playConfirmLock() {
    this.playTone(392, 0.12, 'triangle', 0.2, 0);
    this.playTone(587.33, 0.16, 'sine', 0.22, 0.07);
  }

  public playWheelTick() {
    this.playTone(860, 0.035, 'square', 0.07, 0, 620);
  }

  public playStatReveal() {
    this.playTone(523.25, 0.18, 'triangle', 0.22, 0);
    this.playTone(659.25, 0.18, 'triangle', 0.22, 0.08);
    this.playTone(783.99, 0.28, 'sine', 0.25, 0.16);
  }

  public playRoundWin() {
    this.playTone(523.25, 0.14, 'triangle', 0.22, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.22, 0.09);
    this.playTone(783.99, 0.18, 'triangle', 0.24, 0.18);
    this.playTone(1046.5, 0.35, 'sine', 0.25, 0.27);
  }

  public playRoundLose() {
    this.playTone(349.23, 0.18, 'sawtooth', 0.12, 0);
    this.playTone(293.66, 0.22, 'sawtooth', 0.12, 0.12);
    this.playTone(220, 0.34, 'triangle', 0.15, 0.24);
  }

  public playRoundDraw() {
    this.playTone(440, 0.16, 'sine', 0.18, 0);
    this.playTone(440, 0.2, 'sine', 0.16, 0.14);
  }

  public playMatchVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.38, 'triangle', 0.24, idx * 0.1);
    });
  }

  public playCoinChime() {
    this.playTone(987.77, 0.1, 'sine', 0.18, 0);
    this.playTone(1318.51, 0.24, 'sine', 0.2, 0.07);
  }

  public startAmbientMusic() {
    if (typeof window === 'undefined' || this.musicTimer !== null) return;
    // Soft mystical D-minor pentatonic pad loop
    const scale = [146.83, 174.61, 196.0, 220.0, 261.63, 293.66];
    const playStep = () => {
      if (!this.musicEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const freq = scale[this.ambientStep % scale.length];
      this.ambientStep = (this.ambientStep + 2) % scale.length;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const level = Math.max(0.001, 0.06 * this.musicVolume);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.9);
    };

    playStep();
    this.musicTimer = window.setInterval(playStep, 2200);
  }

  public stopAmbientMusic() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
