import { beforeEach, describe, expect, it } from "vitest";
import { Sound } from "../src/audio";

describe("Sound Engine", () => {
  beforeEach(() => {
    localStorage.clear();
    Sound.setMuted(false);
  });

  it("должен корректно переключать mute состояние", () => {
    expect(Sound.isMuted()).toBe(false);

    const mutedState = Sound.toggleMute();
    expect(mutedState).toBe(true);
    expect(Sound.isMuted()).toBe(true);
    expect(localStorage.getItem("aris_sound_muted")).toBe("true");

    const unmutedState = Sound.toggleMute();
    expect(unmutedState).toBe(false);
    expect(Sound.isMuted()).toBe(false);
    expect(localStorage.getItem("aris_sound_muted")).toBe("false");
  });

  it("должен безопасно вызывать методы воспроизведения звука без ошибок", () => {
    expect(() => {
      Sound.playClick();
      Sound.playDiceRoll();
      Sound.playCardDeal();
      Sound.playCoin();
      Sound.playExpense();
      Sound.playDreamFanfare();
      Sound.playBankrupt();
    }).not.toThrow();
  });

  it("в состоянии muted не должен выбрасывать ошибок", () => {
    Sound.setMuted(true);
    expect(() => {
      Sound.playCoin();
      Sound.playExpense();
      Sound.playDiceRoll();
    }).not.toThrow();
  });

  it("должен корректно управлять фоновой музыкой (BGM)", () => {
    expect(Sound.isBgmEnabled()).toBe(true);

    Sound.setBgmEnabled(false);
    expect(Sound.isBgmEnabled()).toBe(false);
    expect(localStorage.getItem("aris_bgm_enabled")).toBe("false");

    const toggled = Sound.toggleBgm();
    expect(toggled).toBe(true);
    expect(Sound.isBgmEnabled()).toBe(true);

    expect(() => {
      Sound.unlockAudio();
      Sound.startBgm();
      Sound.stopBgm();
    }).not.toThrow();
  });
});

