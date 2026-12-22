'use client';

export interface BeatSample {
  isPlaying: boolean;
  isBeat: boolean;
  isDrop: boolean;
  intensity: number;
  energy: number;
}

export const IDLE_BEAT_SAMPLE: BeatSample = {
  isPlaying: false,
  isBeat: false,
  isDrop: false,
  intensity: 0,
  energy: 0,
};

// Exact timestamps (seconds) in theme.mp3: opening impact boom (1.30s) & main beat drop (23.55s)
const DROP_TIMESTAMPS = [1.3, 23.55] as const;

export class AudioBeatDetector {
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private prevFreqData: Float32Array | null = null;
  private fluxHistory: number[] = [];
  private lastBeatTime = 0;
  private triggeredDrops = new Set<number>();
  private lastAudioTime = 0;

  public initBuffers(binCount: number) {
    this.freqData = new Uint8Array(new ArrayBuffer(binCount));
    this.prevFreqData = new Float32Array(binCount);
  }

  public reset(currentTime?: number) {
    this.fluxHistory = [];
    this.prevFreqData?.fill(0);

    if (currentTime === undefined) return;
    this.lastAudioTime = currentTime;
    DROP_TIMESTAMPS.forEach((cue, idx) => {
      if (currentTime < cue) {
        this.triggeredDrops.delete(idx);
      }
    });
  }

  public sample(analyser: AnalyserNode, currentTime: number, nowMs: number): BeatSample {
    if (!this.freqData || !this.prevFreqData) {
      return IDLE_BEAT_SAMPLE;
    }

    if (currentTime < this.lastAudioTime - 1.0) {
      this.triggeredDrops.clear();
    }
    this.lastAudioTime = currentTime;

    let isDrop = false;
    for (let i = 0; i < DROP_TIMESTAMPS.length; i++) {
      const cue = DROP_TIMESTAMPS[i];
      if (!this.triggeredDrops.has(i) && currentTime >= cue && currentTime <= cue + 0.45) {
        this.triggeredDrops.add(i);
        isDrop = true;
        break;
      }
    }

    analyser.getByteFrequencyData(this.freqData);

    // Half-wave rectified spectral flux across kick + punchy stab band (~85Hz - 4.2kHz)
    let flux = 0;
    let bandEnergy = 0;
    const binStart = 2;
    const binEnd = Math.min(52, this.freqData.length);
    const binCount = binEnd - binStart;

    for (let i = binStart; i < binEnd; i++) {
      const val = this.freqData[i];
      const diff = val - this.prevFreqData[i];
      if (diff > 0) {
        flux += diff * (i < 18 ? 1.45 : 1.0);
      }
      bandEnergy += val;
      this.prevFreqData[i] = val;
    }

    const avgFlux = flux / binCount;
    const avgEnergy = bandEnergy / binCount;
    const normalizedEnergy = Math.min(1, avgEnergy / 180);

    const historyLen = this.fluxHistory.length;
    const rollingFlux =
      historyLen > 0 ? this.fluxHistory.reduce((acc, v) => acc + v, 0) / historyLen : avgFlux;

    this.fluxHistory.push(avgFlux);
    if (this.fluxHistory.length > 24) {
      this.fluxHistory.shift();
    }

    if (isDrop) {
      this.lastBeatTime = nowMs;
      return {
        isPlaying: true,
        isBeat: true,
        isDrop: true,
        intensity: 1,
        energy: Math.max(0.85, normalizedEnergy),
      };
    }

    const isAudible = avgEnergy > 26;
    const isSharpTransient = avgFlux > Math.max(3.8, rollingFlux * 1.26);
    if (isAudible && isSharpTransient && nowMs - this.lastBeatTime >= 85) {
      this.lastBeatTime = nowMs;
      const intensity = Math.min(
        1,
        Math.max(0.4, (avgFlux - rollingFlux) / 18 + normalizedEnergy * 0.45),
      );
      return { isPlaying: true, isBeat: true, isDrop: false, intensity, energy: normalizedEnergy };
    }

    return {
      isPlaying: true,
      isBeat: false,
      isDrop: false,
      intensity: 0,
      energy: normalizedEnergy,
    };
  }
}
