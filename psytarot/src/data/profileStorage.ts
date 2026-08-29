import { UserProfile, ProfileStats } from '../types/profile';
import { ReadingRecord } from '../types/tarot';

const ALL_PROFILES_KEY = 'psytarot_all_profiles';
const ACTIVE_PROFILE_ID_KEY = 'psytarot_active_profile_id';

export const DEFAULT_PROFILES: UserProfile[] = [
  {
    id: 'profile_self',
    name: 'Искатель Истины (Я)',
    avatarIcon: '🔮',
    archetypeRole: 'Маг / Творец Своей Реальности',
    personalGoal: 'Глубинная интеграция Тени, раскрытие творческого потенциала и ясность в принятии решений.',
    bio: 'Личные сессии саморефлексии, контакт с бессознательным и поиск внутренних ресурсов.',
    createdAt: 'Август 2026',
    favoriteSpreadId: 'decision_square',
    settings: {
      autoSaveReadings: true,
      defaultDeck: 'tarot_full',
      soundVolume: 0.6,
      tableBackground: 'dark',
    },
  },
  {
    id: 'profile_client_1',
    name: 'Клиент: Анна',
    avatarIcon: '🌸',
    archetypeRole: 'Верховная Жрица / Гармония Отношений',
    personalGoal: 'Проработка эмоциональных блоков, страха отвержения и поиск баланса в партнерстве.',
    bio: 'Сессии психологического Таро по запросам отношений, личных границ и самооценки.',
    createdAt: 'Август 2026',
    favoriteSpreadId: 'relationship_mirror',
    settings: {
      autoSaveReadings: true,
      defaultDeck: 'tarot_full',
      soundVolume: 0.6,
      tableBackground: 'emerald',
    },
  },
];

export function loadAllProfiles(): UserProfile[] {
  try {
    const saved = localStorage.getItem(ALL_PROFILES_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Failed to load all profiles:', err);
  }
  return DEFAULT_PROFILES;
}

export function saveAllProfiles(profiles: UserProfile[]): void {
  try {
    localStorage.setItem(ALL_PROFILES_KEY, JSON.stringify(profiles));
  } catch (err) {
    console.warn('Failed to save all profiles:', err);
  }
}

export function loadActiveProfileId(): string {
  try {
    const activeId = localStorage.getItem(ACTIVE_PROFILE_ID_KEY);
    if (activeId) return activeId;
  } catch (err) {
    console.warn('Failed to load active profile ID:', err);
  }
  return DEFAULT_PROFILES[0].id;
}

export function saveActiveProfileId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_PROFILE_ID_KEY, id);
  } catch (err) {
    console.warn('Failed to save active profile ID:', err);
  }
}

export function createNewProfile(
  name: string,
  archetypeRole: string = 'Искатель / Практик',
  avatarIcon: string = '🌟'
): UserProfile {
  const newProfile: UserProfile = {
    id: 'profile_' + Date.now(),
    name: name.trim() || 'Новый Профиль',
    avatarIcon,
    archetypeRole,
    personalGoal: 'Исследование актуальных вопросов, самопознание и психологическая опора.',
    bio: 'Индивидуальные сессии и расклады.',
    createdAt: new Date().toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }),
    favoriteSpreadId: 'decision_square',
    settings: {
      autoSaveReadings: true,
      defaultDeck: 'tarot_full',
      soundVolume: 0.6,
      tableBackground: 'dark',
    },
  };

  const all = loadAllProfiles();
  const updated = [...all, newProfile];
  saveAllProfiles(updated);
  saveActiveProfileId(newProfile.id);
  return newProfile;
}

export function deleteExistingProfile(id: string): { remaining: UserProfile[]; newActive: UserProfile } {
  const all = loadAllProfiles();
  const remaining = all.filter(p => p.id !== id);

  // If deleted profile was the only one, recreate default
  const finalRemaining = remaining.length > 0 ? remaining : DEFAULT_PROFILES;
  const newActive = finalRemaining[0];

  saveAllProfiles(finalRemaining);
  saveActiveProfileId(newActive.id);

  return { remaining: finalRemaining, newActive };
}

export function computeProfileStats(records: ReadingRecord[], profileId?: string): ProfileStats {
  const targetRecords = profileId
    ? records.filter(r => (r as any).profileId === profileId || !(r as any).profileId)
    : records;

  const cardCounts: Record<string, { count: number; symbol: string }> = {};
  const elementCounts: Record<string, number> = { fire: 0, water: 0, air: 0, earth: 0, spirit: 0 };
  let reversedCount = 0;
  let totalCards = 0;

  targetRecords.forEach(r => {
    r.drawnCards.forEach(d => {
      totalCards++;
      if (d.isReversed) reversedCount++;

      const name = d.cardName;
      const symbol = d.card?.visual.symbol || '🔮';
      if (!cardCounts[name]) {
        cardCounts[name] = { count: 0, symbol };
      }
      cardCounts[name].count++;

      if (d.card && 'element' in d.card) {
        elementCounts[d.card.element] = (elementCounts[d.card.element] || 0) + 1;
      }
    });
  });

  const frequentCards = Object.entries(cardCounts)
    .map(([name, val]) => ({ name, count: val.count, symbol: val.symbol }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const dominantElemKey = Object.entries(elementCounts).reduce((a, b) => (b[1] > a[1] ? b : a), ['spirit', 0])[0];
  const dominantElement =
    dominantElemKey === 'fire'
      ? 'Огонь 🔥 (Воля & Драйв)'
      : dominantElemKey === 'water'
      ? 'Вода 💧 (Чувства & Интуиция)'
      : dominantElemKey === 'air'
      ? 'Воздух 🌬️ (Ясность & Мышление)'
      : dominantElemKey === 'earth'
      ? 'Земля 🌍 (Тело & Опора)'
      : 'Дух ✨ (Трансформация)';

  const shadowRatio = totalCards > 0 ? Math.round((reversedCount / totalCards) * 100) : 0;

  return {
    totalReadings: targetRecords.length,
    frequentCards,
    dominantElement,
    shadowRatio,
    streakDays: Math.min(targetRecords.length, 7) || 1,
  };
}
