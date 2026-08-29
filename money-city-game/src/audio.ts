/**
 * Процедурный звуковой движок на базе Web Audio API.
 * Работает полностью офлайн, не требует внешних MP3-файлов и устойчив к ограничениям браузера.
 */

const AUDIO_STORAGE_KEY = "aris_sound_muted";
const BGM_STORAGE_KEY = "aris_bgm_enabled";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private bgmEnabled: boolean = true;
  private bgmPlaying: boolean = false;
  private bgmTimer: number | null = null;
  private bgmMasterGain: GainNode | null = null;
  private bgmChordIdx: number = 0;
  private nextBarTime: number = 0;

  constructor() {
    try {
      this.muted = localStorage.getItem(AUDIO_STORAGE_KEY) === "true";
      this.bgmEnabled = localStorage.getItem(BGM_STORAGE_KEY) !== "false";
    } catch {
      this.muted = false;
      this.bgmEnabled = true;
    }
  }

  public initContext(): AudioContext | null {
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      return this.ctx;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      return this.ctx;
    } catch {
      return null;
    }
  }

  public unlockAudio(): void {
    const ctx = this.initContext();
    if (ctx) {
      if (ctx.state === "suspended") {
        void ctx.resume().then(() => {
          if (this.bgmEnabled && !this.muted && !this.bgmPlaying) {
            this.startBgm();
          }
        });
      } else if (this.bgmEnabled && !this.muted && !this.bgmPlaying) {
        this.startBgm();
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    try {
      localStorage.setItem(AUDIO_STORAGE_KEY, String(muted));
    } catch {
      // игнорируем ошибку localStorage
    }
    if (muted && this.bgmPlaying) {
      this.stopBgm();
    } else if (!muted && this.bgmEnabled && !this.bgmPlaying) {
      this.startBgm();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  public setBgmEnabled(enabled: boolean): void {
    this.bgmEnabled = enabled;
    try {
      localStorage.setItem(BGM_STORAGE_KEY, String(enabled));
    } catch {
      // игнорируем ошибку localStorage
    }
    if (enabled && !this.muted) {
      this.startBgm();
    } else {
      this.stopBgm();
    }
  }

  public toggleBgm(): boolean {
    this.setBgmEnabled(!this.bgmEnabled);
    return this.bgmEnabled;
  }

  /**
   * Звук лёгкого клика по интерфейсу
   */
  public playClick(): void {
    if (this.muted) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.04);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch {
      // Безопасный перехват
    }
  }

  /**
   * Звук броска кубика (дробь коротких щелчков)
   */
  public playDiceRoll(): void {
    if (this.muted) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      for (let i = 0; i < 5; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const time = now + i * 0.07;
        const freq = 200 + Math.random() * 300;

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, time);
        osc.frequency.exponentialRampToValueAtTime(100, time + 0.05);

        gain.gain.setValueAtTime(0.18, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + 0.05);
      }
    } catch {
      // Безопасный перехват
    }
  }

  /**
   * Звук сдачи/раскрытия карты (шелест)
   */
  public playCardDeal(): void {
    if (this.muted) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(650, now + 0.12);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      // Безопасный перехват
    }
  }

  /**
   * Звук звона монет при получении дохода (💰 +)
   */
  public playCoin(): void {
    if (this.muted) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [987.77, 1318.51]; // B5 -> E6
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const time = now + i * 0.08;

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.2, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + 0.25);
      });
    } catch {
      // Безопасный перехват
    }
  }

  /**
   * Звук расхода или штрафа (💰 -)
   */
  public playExpense(): void {
    if (this.muted) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(130, now + 0.2);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.2);
    } catch {
      // Безопасный перехват
    }
  }

  /**
   * Торжественный фанфар при покупке мечты или победе (🌟)
   */
  public playDreamFanfare(): void {
    if (this.muted) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const chords = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      chords.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const time = now + idx * 0.09;

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.25, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + (idx === chords.length - 1 ? 0.6 : 0.25));

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + (idx === chords.length - 1 ? 0.6 : 0.25));
      });
    } catch {
      // Безопасный перехват
    }
  }

  /**
   * Звук банкротства
   */
  public playBankrupt(): void {
    if (this.muted) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const freqs = [300, 240, 190, 140];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const time = now + idx * 0.12;

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.2, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + 0.18);
      });
    } catch {
      // Безопасный перехват
    }
  }

  /**
   * Запуск фоновой процедурной музыки (мягкий лаунж/эмбиент)
   */
  public startBgm(): void {
    if (this.muted || !this.bgmEnabled) return;
    const ctx = this.initContext();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      void ctx.resume().then(() => {
        if (this.bgmEnabled && !this.muted && !this.bgmPlaying) {
          this.startBgm();
        }
      });
      return;
    }

    if (this.bgmPlaying) return;
    this.bgmPlaying = true;

    this.bgmMasterGain = ctx.createGain();
    this.bgmMasterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    this.bgmMasterGain.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 1.2);
    this.bgmMasterGain.connect(ctx.destination);

    this.nextBarTime = ctx.currentTime + 0.05;

    const schedule = () => {
      if (!this.bgmPlaying || this.muted || !this.ctx) return;
      while (this.nextBarTime < this.ctx.currentTime + 1.2) {
        this.scheduleBgmBar(this.nextBarTime);
        this.nextBarTime += 3.4;
      }
    };

    schedule();
    if (this.bgmTimer) clearInterval(this.bgmTimer);
    this.bgmTimer = window.setInterval(schedule, 120);
  }

  public stopBgm(): void {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.bgmMasterGain && this.ctx) {
      try {
        this.bgmMasterGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.4);
      } catch {
        // перехват
      }
      setTimeout(() => {
        if (!this.bgmPlaying && this.bgmMasterGain) {
          try {
            this.bgmMasterGain.disconnect();
          } catch {
            // перехват
          }
          this.bgmMasterGain = null;
        }
      }, 500);
    }
  }

  public isBgmPlaying(): boolean {
    return this.bgmPlaying;
  }

  private scheduleBgmBar(startTime: number): void {
    if (!this.ctx || !this.bgmMasterGain || this.muted || !this.bgmPlaying) return;

    try {
      const ctx = this.ctx;
      const duration = 3.4;

      const chords = [
        [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
        [110.0, 164.81, 196.0, 246.94, 261.63],  // Am9
        [87.31, 130.81, 164.81, 196.0, 220.0],   // Fmaj9
        [98.0, 146.83, 174.61, 220.0, 261.63],   // G9sus4
      ];

      const currentChord = chords[this.bgmChordIdx % chords.length];
      this.bgmChordIdx++;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(750, startTime);
      filter.frequency.linearRampToValueAtTime(900, startTime + duration * 0.5);
      filter.frequency.linearRampToValueAtTime(750, startTime + duration);
      filter.connect(this.bgmMasterGain);

      currentChord.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(0.14, startTime + 0.5);
        gain.gain.linearRampToValueAtTime(0.10, startTime + duration * 0.7);
        gain.gain.linearRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(filter);

        osc.start(startTime);
        osc.stop(startTime + duration + 0.1);
      });

      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = "triangle";
      bassOsc.frequency.setValueAtTime(currentChord[0] * 0.5, startTime);
      bassGain.gain.setValueAtTime(0.0001, startTime);
      bassGain.gain.linearRampToValueAtTime(0.12, startTime + 0.4);
      bassGain.gain.linearRampToValueAtTime(0.0001, startTime + duration);
      bassOsc.connect(bassGain);
      bassGain.connect(filter);
      bassOsc.start(startTime);
      bassOsc.stop(startTime + duration + 0.1);

      const chimeNotes = [523.25, 659.25, 783.99, 880.0, 1046.5];
      const note1 = chimeNotes[Math.floor(Math.random() * chimeNotes.length)];
      const note2 = chimeNotes[Math.floor(Math.random() * chimeNotes.length)];

      [
        { freq: note1, delay: 0.8 },
        { freq: note2, delay: 2.0 },
      ].forEach((n) => {
        const chimeOsc = ctx.createOscillator();
        const chimeGain = ctx.createGain();

        chimeOsc.type = "triangle";
        chimeOsc.frequency.setValueAtTime(n.freq, startTime + n.delay);

        chimeGain.gain.setValueAtTime(0.0001, startTime + n.delay);
        chimeGain.gain.linearRampToValueAtTime(0.08, startTime + n.delay + 0.04);
        chimeGain.gain.exponentialRampToValueAtTime(0.0001, startTime + n.delay + 0.8);

        chimeOsc.connect(chimeGain);
        chimeGain.connect(filter);

        chimeOsc.start(startTime + n.delay);
        chimeOsc.stop(startTime + n.delay + 0.85);
      });
    } catch {
      // Безопасный перехват
    }
  }
}

export const Sound = new SoundEngine();

