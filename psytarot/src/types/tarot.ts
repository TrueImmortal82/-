export type CardType = 'major' | 'minor' | 'mac';
export type SuitType = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles' | 'mac';
export type ElementType = 'fire' | 'water' | 'air' | 'earth' | 'spirit';

export interface CardVisual {
  symbol: string;
  gradient: string;
  accentColor: string;
  glowColor: string;
  iconName: string;
  badge: string;
  artDetail: string;
  bgAtmosphere: string;
}

export interface TarotCardData {
  id: string;
  number: number;
  name: string;
  englishName: string;
  type: CardType;
  suit: SuitType;
  element: ElementType;
  archetype: string;
  keywords: string[];
  psychologicalMeaning: string;
  shadowAspect: string;
  reflectionQuestions: string[];
  affirmation: string;
  psychologicalPractice: string;
  visual: CardVisual;
}

export interface MACCardData {
  id: string;
  category: 'subpersonality' | 'situation' | 'resource' | 'question';
  categoryLabel: string;
  title: string;
  metaphor: string;
  associationPrompts: string[];
  therapeuticGoal: string;
  coachingQuestion: string;
  visual: CardVisual;
}

export interface SpreadPosition {
  id: number;
  title: string;
  description: string;
  x: number; // percentage (0-100) or layout pos
  y: number; // percentage (0-100) or layout pos
  psychologicalFocus: string;
}

export interface SpreadDefinition {
  id: string;
  title: string;
  subtitle: string;
  category: 'daily' | 'shadow' | 'decision' | 'relationship' | 'transformation' | 'mac';
  description: string;
  icon: string;
  cardCount: number;
  positions: SpreadPosition[];
  guidanceTips: string[];
  deckType: 'tarot' | 'mac' | 'both';
}

export interface DrawnCardState {
  positionId: number;
  card: TarotCardData | MACCardData;
  isReversed: boolean;
  isFlipped: boolean;
  userNotes: string;
}

export interface ReadingRecord {
  id: string;
  date: string;
  timestamp: number;
  spreadId: string;
  spreadTitle: string;
  userQuery: string;
  drawnCards: Array<{
    positionId: number;
    positionTitle: string;
    cardId: string;
    cardName: string;
    isReversed: boolean;
    userNotes: string;
    card: TarotCardData | MACCardData;
  }>;
  overallSynthesis: string;
  moodTag?: string;
}

export interface SandboxCardItem {
  id: string;
  type: 'tarot' | 'mac' | 'sticky_note';
  cardData?: TarotCardData | MACCardData;
  noteText?: string;
  noteColor?: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  isFlipped: boolean;
  isReversed: boolean;
  zIndex: number;
}
