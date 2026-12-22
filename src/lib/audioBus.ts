'use client';

import { AudioBeatDetector, IDLE_BEAT_SAMPLE, type BeatSample } from './audioBeatDetector';

export type { BeatSample };

const BACKGROUND_AUDIO_SRC = '/assets/common/audio/theme.mp3';
const TARGET_GAIN = 0.65;
const FADE_IN_SECONDS = 0.85;
const FADE_OUT_SECONDS = 0.55;

function rampGain(
  ctx: AudioContext,
  gainNode: GainNode,
  startGain: number,
  endGain: number,
  durationSeconds: number,
) {
  const now = ctx.currentTime;
  gainNode.gain.cancelScheduledValues(now);
  gainNode.gain.setValueAtTime(startGain, now);
  gainNode.gain.linearRampToValueAtTime(endGain, now + durationSeconds);
}

class PortfolioAudioBus {
  private audio: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private outputGain: GainNode | null = null;
  private isMuted = true;
  private fadeOutTimer: ReturnType<typeof setTimeout> | null = null;
  private detector = new AudioBeatDetector();

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;

    if (!this.audio) {
      const audio = new Audio(BACKGROUND_AUDIO_SRC);
      audio.loop = true;
      audio.preload = 'auto';
      // Keep element at full volume so AnalyserNode gets full signal; GainNode controls loudness
      audio.volume = 1.0;
      audio.muted = true;
      this.audio = audio;
    }

    return this.audio;
  }

  private ensureAnalyser() {
    if (typeof window === 'undefined') return;
    const audio = this.ensureAudio();
    if (!audio || this.analyser) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const source = ctx.createMediaElementSource(audio);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.18;

    const outputGain = ctx.createGain();
    outputGain.gain.value = 0;

    source.connect(analyser);
    analyser.connect(outputGain);
    outputGain.connect(ctx.destination);

    this.audioCtx = ctx;
    this.analyser = analyser;
    this.outputGain = outputGain;
    this.detector.initBuffers(analyser.frequencyBinCount);
  }

  private clearFadeOutTimer() {
    if (this.fadeOutTimer !== null) {
      clearTimeout(this.fadeOutTimer);
      this.fadeOutTimer = null;
    }
  }

  public async setMuted(muted: boolean): Promise<boolean> {
    const audio = this.ensureAudio();
    if (!audio) return true;
    this.clearFadeOutTimer();

    if (!muted) {
      this.ensureAnalyser();
      if (this.audioCtx?.state === 'suspended') {
        await this.audioCtx.resume();
      }

      const wasPaused = audio.paused;
      audio.muted = false;

      if (this.audioCtx && this.outputGain) {
        const startGain = wasPaused ? 0 : this.outputGain.gain.value;
        rampGain(this.audioCtx, this.outputGain, startGain, TARGET_GAIN, FADE_IN_SECONDS);
      }

      try {
        await audio.play();
        this.isMuted = false;
        this.detector.reset(audio.currentTime);
        return false;
      } catch {
        audio.muted = true;
        this.isMuted = true;
        return true;
      }
    }

    this.isMuted = true;
    this.detector.reset();

    if (this.audioCtx && this.outputGain && !audio.paused) {
      rampGain(this.audioCtx, this.outputGain, this.outputGain.gain.value, 0, FADE_OUT_SECONDS);
      this.fadeOutTimer = setTimeout(
        () => {
          this.fadeOutTimer = null;
          if (this.isMuted) {
            audio.pause();
            audio.muted = true;
          }
        },
        FADE_OUT_SECONDS * 1000 + 40,
      );
    } else {
      audio.pause();
      audio.muted = true;
    }

    return true;
  }

  public sampleBeat(nowMs: number): BeatSample {
    if (this.isMuted || !this.audio || this.audio.paused || !this.analyser) {
      return IDLE_BEAT_SAMPLE;
    }
    return this.detector.sample(this.analyser, this.audio.currentTime, nowMs);
  }
}

export const portfolioAudioBus = new PortfolioAudioBus();
