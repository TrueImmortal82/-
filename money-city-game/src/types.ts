export type CellType = "start" | "opportunity" | "expense" | "belief" | "investment" | "gift" | "market" | "dream" | "doodad" | "challenge";

export interface BoardCell {
  type: CellType;
  name: string;
  tier?: number;
}

export interface Choice {
  id: string;
  text: string;
  money: number;
  risk: number;
  pattern?: string;
  passiveDelta?: number;
  emergencyDelta?: number;
}

export interface Card {
  title?: string;
  art?: string;
  text?: string;
  phrase?: string;
  reflect?: string;
  money?: number;
  base?: number;
  tier?: number;
  choices?: Choice[];
}

export interface Dream {
  tier: number;
  art: string;
  title: string;
  text: string;
  price: number;
}

export interface DreamPurchase {
  title: string;
  price: number;
  art: string;
}

export interface LogEntry {
  seq?: number;
  player?: string;
  cell: string;
  /** Тип клетки в контексте текущего решения (совпадает с `cell` в игровом движке). */
  cellType?: string;
  cardText: string;
  choiceText?: string;
  choiceId?: string;
  pattern?: string;
  answer?: string;
  moneyDelta: number;
  riskDelta: number;
  passiveDelta?: number;
  emergencyDelta?: number;
  /** Служебные поля, добавляемые при отрисовке лога. */
  _pIdx?: number;
  _pName?: string;
}

export interface Player {
  id: string;
  name: string;
  avatar?: string;
  isExternal: boolean;
  money: number;
  risk: number;
  passiveIncome?: number;
  emergencyFund?: number;
  pos: number;
  turn: number;
  finished: boolean;
  bankrupt: boolean;
  dreams: DreamPurchase[];
  log: LogEntry[];
}

export interface GameState {
  players: Player[];
  current: number;
  maxTurns: number;
  seq: number;
  finished: boolean;
}

export interface PlayerResult {
  id: string;
  money: number;
  name: string;
}

export interface Decks {
  opportunity: Card[];
  expense: Card[];
  belief: Card[];
  investment: Card[];
  gift: Card[];
  market: Card[];
  dream: Card[];
  doodad: Card[];
  challenge: Card[];
  dreams: Dream[];
}

export interface GameData {
  board: BoardCell[];
  decks: Decks;
  quickAnswers: string[];
  customPlaceholder: string;
}

export interface PlayerProfile {
  id: string;
  name: string;
  avatar?: string;
  gamesPlayed: number;
  bestMoney: number;
  createdAt: number;
  isExternal?: boolean;
}

export interface CoachResponse {
  mode: "offline" | "online";
  text: string;
  patternTitle?: string;
  coreAnalysis?: string;
  capitalImpact?: string;
  lifeTakeaway?: string;
  html?: string;
}

export interface CardChoiceRes {
  choice: Choice;
  helpUsed?: boolean;
}

export interface DreamChoiceRes {
  bought: boolean;
  dream?: Dream;
}

export interface BeliefChoiceRes {
  answer: string;
}

export interface ChoiceRes {
  choice?: Choice;
  answer?: string;
  helpUsed?: boolean;
}

export interface PendingAction {
  type: "choice" | "dream" | "reflection" | "belief" | "roll";
  /** Колбэк, который внешний агент вызывает с результатом действия. */
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
  resolve?: (value: any) => void;
  [key: string]: unknown;
}
