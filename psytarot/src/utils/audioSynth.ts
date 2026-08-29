// High-Quality Studio Music & SFX Engine for PsyTarot Studio

export type TrackId = 'meditation' | 'celestial' | 'harp_synth' | 'theta_synth' | 'none';

export interface AudioTrack {
  id: TrackId;
  title: string;
  subtitle: string;
  src?: string;
  icon: string;
  tag: string;
  type: 'file' | 'synth';
}

export const AUDIO_TRACKS: AudioTrack[] = [
  {
    id: 'meditation',
    title: 'Глубокая Дзен-Медитация',
    subtitle: 'Акустические струнные & Эфирный пад (432 Гц)',
    src: '/audio/meditation_432hz.mp3',
    icon: '✨',
    tag: 'Студийный MP3',
    type: 'file',
  },
  {
    id: 'celestial',
    title: 'Космический Астрал',
    subtitle: 'Глубокий кинематографичный саундскейп и покой',
    src: '/audio/celestial_space.mp3',
    icon: '🌌',
    tag: 'Студийный MP3',
    type: 'file',
  },
  {
    id: 'harp_synth',
    title: 'Хрустальная Арфа 432 Гц',
    subtitle: 'Медитативные гармонические аккорды',
    icon: '🎶',
    tag: 'Живой 432 Гц',
    type: 'synth',
  },
  {
    id: 'theta_synth',
    title: 'Тета-Поток 528 Гц',
    subtitle: 'Частота трансформации и глубокого транса',
    icon: '🧘',
    tag: 'Сольфеджио',
    type: 'synth',
  },
];

class AudioController {
  private audioElement: HTMLAudioElement | null = null;
  private currentTrackId: TrackId = 'none';
  private isPlaying: boolean = false;
  private isMuted: boolean = false;
  private volume: number = 0.6;
  private ctx: AudioContext | null = null;
  private listeners: Array<() => void> = [];

  // Synth nodes
  private synthNodes: Array<{ stop?: (time?: number) => void; disconnect: () => void }> = [];
  private synthInterval: number | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioElement = new Audio();
      this.audioElement.loop = true;
      this.audioElement.volume = this.volume;

      this.audioElement.addEventListener('playing', () => {
        this.isPlaying = true;
        this.notify();
      });

      this.audioElement.addEventListener('pause', () => {
        if (this.currentTrackId === 'meditation' || this.currentTrackId === 'celestial') {
          this.isPlaying = false;
          this.notify();
        }
      });
    }
  }

  public subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Stop procedural synth
  private stopSynth() {
    if (this.synthInterval) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
    this.synthNodes.forEach(node => {
      try {
        if (node.stop) node.stop();
        node.disconnect();
      } catch {
        // ignore
      }
    });
    this.synthNodes = [];
  }

  // ==========================================
  // PLAYBACK DISPATCHER
  // ==========================================

  public async playTrack(trackId: TrackId) {
    if (trackId === 'none') {
      this.stopMusic();
      return;
    }

    if (this.currentTrackId === trackId && this.isPlaying) {
      this.stopMusic();
      return;
    }

    const track = AUDIO_TRACKS.find(t => t.id === trackId);
    if (!track) return;

    this.stopMusic();
    this.currentTrackId = trackId;

    if (track.type === 'file' && track.src && this.audioElement) {
      this.audioElement.src = track.src;
      this.audioElement.volume = this.isMuted ? 0 : this.volume;
      try {
        await this.audioElement.play();
        this.isPlaying = true;
      } catch (err) {
        console.warn('Playback error:', err);
        this.isPlaying = false;
      }
    } else if (track.type === 'synth') {
      this.initCtx();
      this.isPlaying = true;
      if (trackId === 'harp_synth') {
        this.startCrystalHarpSynth();
      } else if (trackId === 'theta_synth') {
        this.startThetaSynth();
      }
    }
    this.notify();
  }

  public togglePlay() {
    if (this.isPlaying) {
      this.stopMusic();
    } else {
      if (this.currentTrackId === 'none') {
        this.playTrack('meditation');
      } else {
        this.playTrack(this.currentTrackId);
      }
    }
  }

  public stopMusic() {
    if (this.audioElement) {
      this.audioElement.pause();
    }
    this.stopSynth();
    this.isPlaying = false;
    this.currentTrackId = 'none';
    this.notify();
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.audioElement) {
      this.audioElement.volume = this.isMuted ? 0 : this.volume;
    }
    this.notify();
  }

  public getVolume() {
    return this.volume;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.audioElement) {
      this.audioElement.volume = muted ? 0 : this.volume;
    }
    this.notify();
  }

  public getIsMuted() {
    return this.isMuted;
  }

  public getIsPlaying() {
    return this.isPlaying;
  }

  public getCurrentTrackId() {
    return this.currentTrackId;
  }

  public getCurrentAmbient() {
    return this.currentTrackId;
  }

  // ==========================================
  // PROCEDURAL SYNTHS
  // ==========================================

  private startCrystalHarpSynth() {
    if (!this.ctx) return;
    const chords = [
      [216, 256.8, 324, 432],
      [171.4, 216, 256.8, 342.8],
      [128.4, 162, 192.6, 256.8],
      [192.6, 243, 288, 385.2],
    ];
    let idx = 0;

    const playArp = () => {
      if (!this.ctx || this.currentTrackId !== 'harp_synth') return;
      const cur = chords[idx % chords.length];
      idx++;

      cur.forEach((freq, nIdx) => {
        if (!this.ctx) return;
        const now = this.ctx.currentTime + nIdx * 0.45;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = nIdx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime((this.isMuted ? 0 : this.volume) * 0.15, now + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 4.5);
      });
    };

    playArp();
    this.synthInterval = window.setInterval(playArp, 4200);
  }

  private startThetaSynth() {
    if (!this.ctx) return;
    const baseFreq = 528; // Solfeggio Love frequency
    const beat = 5.0; // 5 Hz Theta

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq, this.ctx.currentTime);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(baseFreq + beat, this.ctx.currentTime);

    gain.gain.setValueAtTime((this.isMuted ? 0 : this.volume) * 0.12, this.ctx.currentTime);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start();
    osc2.start();

    this.synthNodes.push(osc1, osc2, gain);
  }

  // ==========================================
  // SOFT SFX
  // ==========================================

  public playCardFlip() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(500, this.ctx.currentTime + 0.05);
    osc.frequency.exponentialRampToValueAtTime(140, this.ctx.currentTime + 0.14);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.22, this.ctx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.16);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.18);
  }

  public playCardShuffle() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    for (let i = 0; i < 7; i++) {
      setTimeout(() => {
        if (!this.ctx || this.isMuted) return;
        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.035;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let j = 0; j < bufferSize; j++) {
          data[j] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1800 + Math.random() * 800, now);
        filter.Q.setValueAtTime(3.5, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
      }, i * 38);
    }
  }

  public playInsightChime() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const notes = [528, 660, 792, 1056];
    const now = this.ctx.currentTime;

    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);

      gain.gain.setValueAtTime(0.001, now + idx * 0.05);
      gain.gain.linearRampToValueAtTime(0.18 / (idx + 1), now + idx * 0.05 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 2.5);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 2.6);
    });
  }

  public playClick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(250, this.ctx.currentTime + 0.025);

    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.025);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.03);
  }
}

export const soundEngine = new AudioController();
