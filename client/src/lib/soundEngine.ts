class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = true; // Sounds disabled — TODO: replace with quality sounds
  private ambientNodes: { sources: AudioBufferSourceNode[]; oscillators: OscillatorNode[]; gain: GainNode } | null = null;
  private currentAmbientStep: number = -1;

  init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  playHover() {
    if (this.isMuted || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.05, this.ctx.currentTime + 0.02);
      gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    } catch (e) { }
  }

  playClick() {
    if (this.isMuted || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(300, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.1, this.ctx.currentTime + 0.01);
      gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    } catch (e) { }
  }

  playWhoosh() {
    if (this.isMuted || !this.ctx) return;
    try {
      const bufferSize = this.ctx.sampleRate * 1.5; // 1.5 seconds
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(100, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(2000, this.ctx.currentTime + 0.5);
      filter.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 1.5);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 0.5);
      gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1.5);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start();
    } catch (e) { }
  }
  private createNoiseBuffer(duration: number): AudioBuffer {
    if (!this.ctx) throw new Error('No audio context');
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  stopAmbient() {
    if (!this.ctx || !this.ambientNodes) return;
    try {
      const { gain, sources, oscillators } = this.ambientNodes;
      const now = this.ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.8);
      const cleanup = () => {
        sources.forEach(s => { try { s.stop(); } catch (_) { } });
        oscillators.forEach(o => { try { o.stop(); } catch (_) { } });
      };
      setTimeout(cleanup, 1000);
      this.ambientNodes = null;
      this.currentAmbientStep = -1;
    } catch (_) { }
  }

  playAmbient(stepIndex: number) {
    if (!this.ctx) return;
    if (this.currentAmbientStep === stepIndex) return;
    this.stopAmbient();
    if (this.isMuted) return;

    try {
      const ctx = this.ctx;
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 1.2);
      masterGain.connect(ctx.destination);

      const sources: AudioBufferSourceNode[] = [];
      const oscillators: OscillatorNode[] = [];

      const addNoise = (filterType: BiquadFilterType, freq: number, q: number, vol: number) => {
        const noise = ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(8);
        noise.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.value = freq;
        filter.Q.value = q;
        const g = ctx.createGain();
        g.gain.value = vol;
        noise.connect(filter);
        filter.connect(g);
        g.connect(masterGain);
        noise.start();
        sources.push(noise);
      };

      const addOsc = (type: OscillatorType, freq: number, vol: number, detune?: number) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.value = freq;
        if (detune) osc.detune.value = detune;
        const g = ctx.createGain();
        g.gain.value = vol;
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
        oscillators.push(osc);
      };

      const addModulatedOsc = (type: OscillatorType, freq: number, vol: number, lfoFreq: number, lfoDepth: number) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.value = freq;
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = lfoFreq;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = lfoDepth;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start();
        const g = ctx.createGain();
        g.gain.value = vol;
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
        oscillators.push(osc, lfo);
      };

      switch (stepIndex) {
        case 0:
          addNoise('bandpass', 200, 0.5, 0.8);
          addOsc('sine', 55, 0.3);
          addModulatedOsc('sine', 80, 0.2, 0.1, 15);
          break;
        case 1:
        case 2:
          addNoise('bandpass', 800, 1, 0.5);
          addNoise('highpass', 2000, 0.5, 0.3);
          addModulatedOsc('sine', 220, 0.15, 2, 30);
          addModulatedOsc('sine', 330, 0.1, 3, 20);
          break;
        case 3:
          addNoise('lowpass', 300, 0.8, 0.6);
          addOsc('sine', 65, 0.25);
          addOsc('sine', 98, 0.15, 5);
          break;
        case 4:
          addNoise('bandpass', 1200, 2, 0.6);
          addNoise('highpass', 3000, 1, 0.3);
          addModulatedOsc('sawtooth', 40, 0.1, 0.5, 5);
          break;
        case 5:
        case 6:
          addNoise('lowpass', 400, 0.3, 0.7);
          addModulatedOsc('sine', 120, 0.15, 0.3, 20);
          addOsc('sine', 180, 0.1, -3);
          break;
        case 7:
          addNoise('bandpass', 600, 0.5, 0.4);
          addModulatedOsc('sine', 200, 0.15, 1.5, 25);
          addOsc('triangle', 150, 0.1);
          break;
        case 8:
          addNoise('bandpass', 1500, 1.5, 0.4);
          addNoise('highpass', 3000, 0.8, 0.2);
          addModulatedOsc('sine', 400, 0.1, 4, 40);
          addModulatedOsc('sine', 600, 0.08, 5.5, 50);
          break;
        case 9:
          addNoise('lowpass', 500, 0.3, 0.5);
          addModulatedOsc('sine', 250, 0.12, 1, 15);
          addOsc('sine', 180, 0.1);
          addOsc('triangle', 300, 0.08, 2);
          break;
        default:
          addNoise('lowpass', 300, 0.5, 0.5);
          addOsc('sine', 60, 0.2);
          break;
      }

      this.ambientNodes = { sources, oscillators, gain: masterGain };
      this.currentAmbientStep = stepIndex;
    } catch (_) { }
  }

  playTimeWarp() {
    if (this.isMuted || !this.ctx) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const duration = 1.2;

      const noiseBuffer = this.createNoiseBuffer(duration);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(200, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(4000, now + 0.3);
      noiseFilter.frequency.exponentialRampToValueAtTime(800, now + 0.8);
      noiseFilter.frequency.exponentialRampToValueAtTime(200, now + duration);
      noiseFilter.Q.value = 2;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0, now);
      noiseGain.gain.linearRampToValueAtTime(0.15, now + 0.15);
      noiseGain.gain.linearRampToValueAtTime(0.08, now + 0.6);
      noiseGain.gain.linearRampToValueAtTime(0, now + duration);

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);

      const shimmer1 = ctx.createOscillator();
      shimmer1.type = 'sine';
      shimmer1.frequency.setValueAtTime(600, now);
      shimmer1.frequency.exponentialRampToValueAtTime(2400, now + 0.4);
      shimmer1.frequency.exponentialRampToValueAtTime(1200, now + duration);

      const shimmer2 = ctx.createOscillator();
      shimmer2.type = 'sine';
      shimmer2.frequency.setValueAtTime(900, now);
      shimmer2.frequency.exponentialRampToValueAtTime(3600, now + 0.4);
      shimmer2.frequency.exponentialRampToValueAtTime(1800, now + duration);

      const shimmerGain = ctx.createGain();
      shimmerGain.gain.setValueAtTime(0, now);
      shimmerGain.gain.linearRampToValueAtTime(0.06, now + 0.2);
      shimmerGain.gain.linearRampToValueAtTime(0.03, now + 0.6);
      shimmerGain.gain.linearRampToValueAtTime(0, now + duration);

      shimmer1.connect(shimmerGain);
      shimmer2.connect(shimmerGain);
      shimmerGain.connect(ctx.destination);
      shimmer1.start(now);
      shimmer2.start(now);
      shimmer1.stop(now + duration);
      shimmer2.stop(now + duration);

      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(40, now);
      sub.frequency.exponentialRampToValueAtTime(80, now + 0.3);
      sub.frequency.exponentialRampToValueAtTime(30, now + duration);
      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0, now);
      subGain.gain.linearRampToValueAtTime(0.12, now + 0.15);
      subGain.gain.linearRampToValueAtTime(0, now + duration);
      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + duration);
    } catch (_) { }
  }
}

export const soundEngine = new SoundEngine();