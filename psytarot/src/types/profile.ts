// User Profile and Psychological Archetype Types

export interface UserProfile {
  id: string;
  name: string;
  avatarIcon: string;
  archetypeRole: string;
  personalGoal: string;
  bio: string;
  createdAt: string;
  favoriteSpreadId: string;
  settings: {
    autoSaveReadings: boolean;
    defaultDeck: 'tarot_full' | 'tarot_majors' | 'mac';
    soundVolume: number;
    tableBackground: 'dark' | 'emerald' | 'velvet' | 'space';
  };
}

export interface ProfileStats {
  totalReadings: number;
  frequentCards: Array<{ name: string; count: number; symbol: string }>;
  dominantElement: string;
  shadowRatio: number; // percentage of reversed shadow cards
  streakDays: number;
}
