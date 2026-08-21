/**
 * Haptic feedback wrapper for mobile devices (Vibration API).
 * Gracefully ignores non-supported devices or desktop browsers.
 */
export const Haptics = {
  vibrate(pattern: number | number[]): void {
    try {
      if (typeof navigator !== "undefined" && "vibrate" in navigator && typeof navigator.vibrate === "function") {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore vibration errors on unsupported platforms
    }
  },

  diceRoll(): void {
    this.vibrate([20, 20, 20]);
  },

  coin(): void {
    this.vibrate(25);
  },

  expense(): void {
    this.vibrate([40, 30, 40]);
  },

  fanfare(): void {
    this.vibrate([40, 30, 40, 30, 100]);
  },

  bankrupt(): void {
    this.vibrate([100, 50, 100, 50, 200]);
  },
};
