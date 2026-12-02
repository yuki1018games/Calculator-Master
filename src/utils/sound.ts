class SoundEffects {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, startOffset: number, duration: number, type: OscillatorType, volume: number): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playCorrect(): void {
    this.playTone(587.33, 0, 0.14, 'sine', 0.12); // D5
    this.playTone(880.0, 0.09, 0.22, 'sine', 0.14); // A5
  }

  public playWrong(): void {
    this.playTone(220.0, 0, 0.16, 'triangle', 0.12); // A3
    this.playTone(174.61, 0.12, 0.24, 'triangle', 0.1); // F3
  }

  public playComplete(): void {
    this.playTone(523.25, 0, 0.14, 'sine', 0.11); // C5
    this.playTone(659.25, 0.1, 0.14, 'sine', 0.11); // E5
    this.playTone(783.99, 0.2, 0.16, 'sine', 0.12); // G5
    this.playTone(1046.5, 0.32, 0.3, 'sine', 0.13); // C6
  }
}

export const soundFX = new SoundEffects();
