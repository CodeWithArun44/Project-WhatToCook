export type SoundName = 'pop' | 'buzz' | 'whoosh' | 'tick' | 'chime' | 'timerDone';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private volume = 0.25;
  private lastPlayedAt = new Map<SoundName, number>();

  configure(muted: boolean, volume: number): void {
    this.muted = muted;
    this.volume = Math.min(1, Math.max(0, volume));
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || this.volume <= 0 || typeof window === 'undefined') {
      return null;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private canPlay(name: SoundName, cooldownMs = 55): boolean {
    const now = performance.now();
    const prev = this.lastPlayedAt.get(name) ?? 0;
    if (now - prev < cooldownMs) return false;
    this.lastPlayedAt.set(name, now);
    return true;
  }

  play(name: SoundName): void {
    if (this.muted || this.volume <= 0 || !this.canPlay(name)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const gainLevel = this.volume * 0.25;

    switch (name) {
      case 'pop':
        this.tone(ctx, now, 'sine', 420, 680, 0.08, gainLevel);
        break;
      case 'buzz':
        this.tone(ctx, now, 'sawtooth', 150, 110, 0.16, gainLevel * 0.65);
        break;
      case 'tick':
        this.tone(ctx, now, 'triangle', 760, 520, 0.04, gainLevel * 0.6);
        break;
      case 'whoosh':
        this.tone(ctx, now, 'sine', 260, 540, 0.18, gainLevel * 0.45);
        break;
      case 'chime':
        this.tone(ctx, now, 'sine', 523.25, 523.25, 0.12, gainLevel * 0.75);
        this.tone(ctx, now + 0.09, 'sine', 659.25, 783.99, 0.18, gainLevel * 0.75);
        break;
      case 'timerDone':
        this.tone(ctx, now, 'sine', 587.33, 587.33, 0.12, gainLevel * 0.8);
        this.tone(ctx, now + 0.12, 'sine', 783.99, 783.99, 0.14, gainLevel * 0.8);
        this.tone(ctx, now + 0.24, 'sine', 1046.5, 1046.5, 0.22, gainLevel * 0.8);
        break;
    }
  }

  private tone(
    ctx: AudioContext,
    startTime: number,
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    durationSec: number,
    peakGain: number,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + durationSec);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain), startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.01);
  }
}

export const soundEngine = new SoundEngine();
