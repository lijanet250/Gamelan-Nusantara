// Realistic Web Audio API Gamelan Synthesizer
// Models metallic inharmonic overtones, wooden/padded mallet strike transients,
// paired-tuning acoustic beating (ombak), and double-headed kendang drum physics.

export type LarasType = 'slendro' | 'pelog';

export type GamelanVoice =
  | 'demung'
  | 'saron'
  | 'peking'
  | 'bonang'
  | 'kenong'
  | 'kempul'
  | 'gongAgeng';

export type KendangStroke = 'dhung' | 'tak' | 'ket' | 'tong';

export interface ScaleDegree {
  cipher: string;
  name: string;
  javaneseName: string;
  freq: number;
  centsFromRoot: number;
}

export const SLENDRO_DEGREES: ScaleDegree[] = [
  { cipher: '1', name: 'Barang', javaneseName: 'Ji (Siji)', freq: 264.0, centsFromRoot: 0 },
  { cipher: '2', name: 'Gulu', javaneseName: 'Ro (Loro)', freq: 302.5, centsFromRoot: 236 },
  { cipher: '3', name: 'Dada', javaneseName: 'Lu (Telu)', freq: 348.2, centsFromRoot: 479 },
  { cipher: '5', name: 'Lima', javaneseName: 'Ma (Lima)', freq: 400.4, centsFromRoot: 721 },
  { cipher: '6', name: 'Nem', javaneseName: 'Nem (Enem)', freq: 459.2, centsFromRoot: 958 },
  { cipher: "1'", name: 'Barang Tinggi', javaneseName: 'Ji Dhuwur', freq: 528.0, centsFromRoot: 1200 },
  { cipher: "2'", name: 'Gulu Tinggi', javaneseName: 'Ro Dhuwur', freq: 605.0, centsFromRoot: 1436 },
];

export const PELOG_DEGREES: ScaleDegree[] = [
  { cipher: '1', name: 'Panunggul', javaneseName: 'Ji (Bem)', freq: 277.2, centsFromRoot: 0 },
  { cipher: '2', name: 'Gulu', javaneseName: 'Ro', freq: 298.8, centsFromRoot: 130 },
  { cipher: '3', name: 'Dada', javaneseName: 'Lu', freq: 326.5, centsFromRoot: 283 },
  { cipher: '4', name: 'Pélog', javaneseName: 'Pat', freq: 384.0, centsFromRoot: 564 },
  { cipher: '5', name: 'Lima', javaneseName: 'Ma', freq: 416.2, centsFromRoot: 704 },
  { cipher: '6', name: 'Nem', javaneseName: 'Nem', freq: 449.5, centsFromRoot: 837 },
  { cipher: '7', name: 'Barang', javaneseName: 'Pi (Pitu)', freq: 493.8, centsFromRoot: 1000 },
];

export function getScaleDegrees(laras: LarasType): ScaleDegree[] {
  return laras === 'slendro' ? SLENDRO_DEGREES : PELOG_DEGREES;
}

class GamelanAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private activeNodes: Map<string, { stop: (fadeSec?: number) => void }> = new Map();
  private ombakEnabled = true;
  private masterVolume = 0.82;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(16, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.25, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.masterVolume, this.ctx.currentTime);

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Pre-compute short white-noise buffer for mallet & drum skin transients
      const sampleRate = this.ctx.sampleRate;
      const len = Math.floor(sampleRate * 0.25);
      this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setOmbak(enabled: boolean): void {
    this.ombakEnabled = enabled;
  }

  public setMasterVolume(vol: number): void {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.02);
    }
  }

  public dampAll(): void {
    this.activeNodes.forEach((handle) => handle.stop(0.08));
    this.activeNodes.clear();
  }

  public dampInstrument(keyId: string): void {
    const existing = this.activeNodes.get(keyId);
    if (existing) {
      existing.stop(0.06);
      this.activeNodes.delete(keyId);
    }
  }

  public strikeBronze(
    voice: GamelanVoice,
    baseFreq: number,
    options?: { keyId?: string; autoDampPrevious?: boolean; velocity?: number }
  ): void {
    const ctx = this.ensureContext();
    if (!this.compressor) return;

    const now = ctx.currentTime;
    const velocity = options?.velocity ?? 0.9;
    const keyId = options?.keyId;

    if (options?.autoDampPrevious && keyId) {
      this.dampInstrument(keyId);
    }

    // Determine acoustic profile per gamelan instrument
    let freq = baseFreq;
    let partials: Array<{ ratio: number; amp: number; decay: number }> = [];
    let attackNoiseFreq = 1800;
    let attackNoiseGain = 0.09;
    let attackNoiseDur = 0.018;
    let bodyGain = 0.34;
    let ombakDetuneHz = this.ombakEnabled ? 4.2 : 0;

    switch (voice) {
      case 'demung':
        freq = baseFreq * 0.5;
        partials = [
          { ratio: 1.0, amp: 1.0, decay: 2.9 },
          { ratio: 2.0, amp: 0.28, decay: 1.9 },
          { ratio: 2.756, amp: 0.36, decay: 1.1 },
          { ratio: 4.12, amp: 0.14, decay: 0.55 },
        ];
        attackNoiseFreq = 950;
        attackNoiseGain = 0.12;
        bodyGain = 0.36;
        ombakDetuneHz = this.ombakEnabled ? 3.2 : 0;
        break;

      case 'saron':
        freq = baseFreq;
        partials = [
          { ratio: 1.0, amp: 1.0, decay: 2.3 },
          { ratio: 2.01, amp: 0.34, decay: 1.4 },
          { ratio: 2.79, amp: 0.44, decay: 0.85 },
          { ratio: 5.18, amp: 0.16, decay: 0.35 },
        ];
        attackNoiseFreq = 2100;
        attackNoiseGain = 0.14;
        bodyGain = 0.32;
        ombakDetuneHz = this.ombakEnabled ? 4.8 : 0;
        break;

      case 'peking':
        freq = baseFreq * 2.0;
        partials = [
          { ratio: 1.0, amp: 1.0, decay: 1.45 },
          { ratio: 2.02, amp: 0.35, decay: 0.85 },
          { ratio: 2.86, amp: 0.42, decay: 0.45 },
        ];
        attackNoiseFreq = 3400;
        attackNoiseGain = 0.16;
        attackNoiseDur = 0.012;
        bodyGain = 0.24;
        ombakDetuneHz = this.ombakEnabled ? 5.8 : 0;
        break;

      case 'bonang':
        freq = baseFreq;
        partials = [
          { ratio: 1.0, amp: 1.0, decay: 2.5 },
          { ratio: 1.995, amp: 0.48, decay: 1.85 },
          { ratio: 2.94, amp: 0.26, decay: 1.1 },
          { ratio: 3.98, amp: 0.11, decay: 0.65 },
        ];
        attackNoiseFreq = 1250;
        attackNoiseGain = 0.07; // Padded beater
        attackNoiseDur = 0.025;
        bodyGain = 0.32;
        ombakDetuneHz = this.ombakEnabled ? 3.8 : 0;
        break;

      case 'kenong':
        freq = baseFreq * 0.5;
        partials = [
          { ratio: 1.0, amp: 1.0, decay: 3.8 },
          { ratio: 2.0, amp: 0.52, decay: 2.6 },
          { ratio: 2.97, amp: 0.2, decay: 1.4 },
        ];
        attackNoiseFreq = 720;
        attackNoiseGain = 0.08;
        attackNoiseDur = 0.03;
        bodyGain = 0.38;
        ombakDetuneHz = this.ombakEnabled ? 2.8 : 0;
        break;

      case 'kempul':
        freq = baseFreq * 0.25;
        partials = [
          { ratio: 1.0, amp: 1.0, decay: 4.5 },
          { ratio: 1.5, amp: 0.22, decay: 3.1 },
          { ratio: 2.0, amp: 0.45, decay: 2.7 },
          { ratio: 3.01, amp: 0.18, decay: 1.5 },
        ];
        attackNoiseFreq = 450;
        attackNoiseGain = 0.06;
        attackNoiseDur = 0.04;
        bodyGain = 0.42;
        ombakDetuneHz = this.ombakEnabled ? 2.2 : 0;
        break;

      case 'gongAgeng':
        freq = 58.0; // Deep majestic gong center
        partials = [
          { ratio: 1.0, amp: 1.0, decay: 6.8 },
          { ratio: 1.48, amp: 0.34, decay: 5.1 },
          { ratio: 2.0, amp: 0.58, decay: 4.8 },
          { ratio: 2.98, amp: 0.24, decay: 3.2 },
          { ratio: 4.02, amp: 0.12, decay: 2.0 },
        ];
        attackNoiseFreq = 260;
        attackNoiseGain = 0.08;
        attackNoiseDur = 0.07;
        bodyGain = 0.56;
        ombakDetuneHz = 1.6; // Signature slow gong wave!
        break;
    }

    const voiceBus = ctx.createGain();
    voiceBus.gain.setValueAtTime(bodyGain * velocity, now);
    voiceBus.connect(this.compressor);

    const oscs: OscillatorNode[] = [];
    const gains: GainNode[] = [];

    partials.forEach((partial, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * partial.ratio, now);

      const attackTime = voice === 'gongAgeng' ? 0.035 : voice === 'kempul' ? 0.015 : 0.004;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(partial.amp, now + attackTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + partial.decay);

      osc.connect(gain);
      gain.connect(voiceBus);
      osc.start(now);
      osc.stop(now + partial.decay + 0.05);
      oscs.push(osc);
      gains.push(gain);

      // Paired pengisep shimmer oscillator on fundamental & 2nd partial
      if (ombakDetuneHz > 0 && idx < 2) {
        const pairOsc = ctx.createOscillator();
        const pairGain = ctx.createGain();
        pairOsc.type = 'sine';
        pairOsc.frequency.setValueAtTime(freq * partial.ratio + ombakDetuneHz, now);

        pairGain.gain.setValueAtTime(0.0001, now);
        pairGain.gain.linearRampToValueAtTime(partial.amp * 0.55, now + attackTime + 0.01);
        pairGain.gain.exponentialRampToValueAtTime(0.0001, now + partial.decay);

        pairOsc.connect(pairGain);
        pairGain.connect(voiceBus);
        pairOsc.start(now);
        pairOsc.stop(now + partial.decay + 0.05);
        oscs.push(pairOsc);
        gains.push(pairGain);
      }
    });

    // Mallet strike transient
    if (this.noiseBuffer) {
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(attackNoiseFreq, now);
      filter.Q.setValueAtTime(2.5, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(attackNoiseGain * velocity, now);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + attackNoiseDur);

      noiseSrc.connect(filter);
      filter.connect(nGain);
      nGain.connect(voiceBus);
      noiseSrc.start(now);
      noiseSrc.stop(now + attackNoiseDur + 0.02);
    }

    if (keyId) {
      const stopFn = (fadeSec = 0.08) => {
        const t = ctx.currentTime;
        voiceBus.gain.cancelScheduledValues(t);
        voiceBus.gain.setValueAtTime(voiceBus.gain.value, t);
        voiceBus.gain.exponentialRampToValueAtTime(0.0001, t + fadeSec);
        setTimeout(() => {
          oscs.forEach((o) => {
            try {
              o.stop();
            } catch {
              // already stopped
            }
          });
        }, fadeSec * 1000 + 30);
      };
      this.activeNodes.set(keyId, { stop: stopFn });
    }
  }

  public strikeKendang(stroke: KendangStroke): void {
    const ctx = this.ensureContext();
    if (!this.compressor) return;

    const now = ctx.currentTime;
    const bus = ctx.createGain();
    bus.connect(this.compressor);

    if (stroke === 'dhung') {
      // Deep resonant double-headed skin bass ("Dhung")
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(66, now + 0.14);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.65, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.48);
    } else if (stroke === 'tong') {
      // Open warm mid-register drum tone ("Tong")
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(235, now);
      osc.frequency.exponentialRampToValueAtTime(142, now + 0.09);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.45, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (stroke === 'tak') {
      // Crisp high rim slap ("Tak")
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.setValueAtTime(1950, now);
        hp.Q.setValueAtTime(1.8, now);

        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.48, now);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

        src.connect(hp);
        hp.connect(nGain);
        nGain.connect(bus);
        src.start(now);
        src.stop(now + 0.09);
      }

      const osc = ctx.createOscillator();
      const oGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
      oGain.gain.setValueAtTime(0.28, now);
      oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      osc.connect(oGain);
      oGain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.07);
    } else {
      // Muted dry palm stroke ("Ket")
      const osc = ctx.createOscillator();
      const oGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(310, now);
      osc.frequency.exponentialRampToValueAtTime(175, now + 0.04);
      oGain.gain.setValueAtTime(0.32, now);
      oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      osc.connect(oGain);
      oGain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.08);
    }
  }
}

export const gamelanSynth = new GamelanAudioEngine();
