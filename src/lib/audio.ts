"use client";

/**
 * Asset-free cinematic audio engine built on the Web Audio API.
 * Synthesizes rain ambiance (filtered noise) and thunder claps (noise burst +
 * low rumble) procedurally — no audio files to ship, always builds.
 *
 * Browsers block autoplay, so nothing sounds until enable() is called from a
 * user gesture (the nav sound toggle).
 */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private targetRain = 0;
  private enabled = false;

  private ensure(): boolean {
    if (typeof window === "undefined") return false;
    if (this.ctx) return true;
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return false;
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);
    this.startRain();
    return true;
  }

  private noiseBuffer(seconds = 2): AudioBuffer {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  private startRain(): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(2);
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1400;
    bp.Q.value = 0.6;

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 500;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    src.connect(bp);
    bp.connect(hp);
    hp.connect(gain);
    gain.connect(this.master!);
    src.start();

    this.rainSource = src;
    this.rainGain = gain;
  }

  enable(): void {
    if (!this.ensure()) return;
    this.enabled = true;
    void this.ctx!.resume();
    this.master!.gain.cancelScheduledValues(this.ctx!.currentTime);
    this.master!.gain.linearRampToValueAtTime(0.9, this.ctx!.currentTime + 0.6);
    this.applyRain();
  }

  disable(): void {
    if (!this.ctx || !this.master) return;
    this.enabled = false;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.4);
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  /** 0..1 rain intensity. */
  setRain(level: number): void {
    this.targetRain = Math.max(0, Math.min(1, level));
    this.applyRain();
  }

  private applyRain(): void {
    if (!this.ctx || !this.rainGain) return;
    const v = this.enabled ? this.targetRain * 0.5 : 0;
    this.rainGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.rainGain.gain.linearRampToValueAtTime(v, this.ctx.currentTime + 0.5);
  }

  /** A thunder clap: bright crack + long low rumble. */
  thunder(intensity = 1): void {
    if (!this.ctx || !this.master || !this.enabled) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const crack = ctx.createBufferSource();
    crack.buffer = this.noiseBuffer(1.5);
    const crackFilter = ctx.createBiquadFilter();
    crackFilter.type = "lowpass";
    crackFilter.frequency.setValueAtTime(3500, now);
    crackFilter.frequency.exponentialRampToValueAtTime(300, now + 1.2);
    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.0001, now);
    crackGain.gain.exponentialRampToValueAtTime(0.7 * intensity, now + 0.02);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    crack.connect(crackFilter);
    crackFilter.connect(crackGain);
    crackGain.connect(this.master);
    crack.start(now);
    crack.stop(now + 1.8);

    const rumble = ctx.createOscillator();
    rumble.type = "sine";
    rumble.frequency.setValueAtTime(80, now);
    rumble.frequency.exponentialRampToValueAtTime(35, now + 1.8);
    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.0001, now);
    rumbleGain.gain.exponentialRampToValueAtTime(0.5 * intensity, now + 0.1);
    rumbleGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    rumble.connect(rumbleGain);
    rumbleGain.connect(this.master);
    rumble.start(now);
    rumble.stop(now + 2.4);
  }
}

export const soundEngine = new AudioEngine();
