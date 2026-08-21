export {};

declare global {
  interface Window {
    /** Внешний API для подключения ИИ-агента (см. game-api.ts). */
    GameAPI: unknown;
  }
}
