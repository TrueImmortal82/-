import { DrawnCardState, SpreadDefinition, TarotCardData, MACCardData } from '../types/tarot';

export interface DetailedSynthesisResult {
  title: string;
  fieldOverview: string;
  cardDynamics: Array<{
    stepNumber: number;
    positionTitle: string;
    cardName: string;
    isReversed: boolean;
    archetype: string;
    narrative: string;
    coachingQuestion: string;
  }>;
  shadowAudit: string;
  actionRoadmap: Array<{
    phase: string;
    action: string;
    practice: string;
  }>;
  finalAffirmation: string;
}

/**
 * Generates an in-depth, multi-paragraph, cohesive psychological synthesis
 * connecting all drawn cards in a spread.
 */
export function generateDeepPsychologicalSynthesis(
  spread: SpreadDefinition,
  drawnCards: DrawnCardState[],
  userQuery: string
): DetailedSynthesisResult {
  const queryFocus = userQuery ? `«${userQuery}»` : 'исследование текущего жизненного этапа и скрытых ресурсов';
  const totalCards = drawnCards.length;
  const reversedCards = drawnCards.filter(d => d.isReversed);
  const tarotCards = drawnCards.filter(d => 'suit' in d.card) as Array<DrawnCardState & { card: TarotCardData }>;

  // Calculate dominant element
  const elementCounts: Record<string, number> = { fire: 0, water: 0, air: 0, earth: 0, spirit: 0 };
  tarotCards.forEach(t => {
    elementCounts[t.card.element] = (elementCounts[t.card.element] || 0) + 1;
  });
  const dominantElementKey = Object.entries(elementCounts).reduce((a, b) => (b[1] > a[1] ? b : a), ['spirit', 0])[0];
  const elementDescriptions: Record<string, string> = {
    fire: 'Огня 🔥 (активная воля, драйв, творческая страсть, готовность к риску и смелым решениям)',
    water: 'Воды 💧 (глубинная чувствительность, интуиция, проживание эмоций и эмпатия)',
    air: 'Воздуха 🌬️ (ясность ума, пересмотр убеждений, логика, стратегическое видение и осознанность)',
    earth: 'Земли 🌍 (тело, опора, материальные ресурсы, дисциплина и реализация на физическом плане)',
    spirit: 'Духа ✨ (глубинные архетипы трансформации, духовный рост и смысловая интеграция)',
  };

  // Field Overview
  const fieldOverview = `Данный расклад «${spread.title}» формирует целостное терапевтическое поле вокруг вашего запроса на ${queryFocus}. В раскладе задействовано ${totalCards} ключевых точек сознания и бессознательного. Доминирующая стихия поля — энергия ${elementDescriptions[dominantElementKey] || 'баланса стихий'}.`;

  // Step-by-Step Card Dynamics
  const cardDynamics = drawnCards.map((d, idx) => {
    const pos = spread.positions.find(p => p.id === d.positionId);
    const card = d.card;
    const isTarot = 'suit' in card;
    const tarot = isTarot ? (card as TarotCardData) : null;
    const mac = !isTarot ? (card as MACCardData) : null;

    const cardName = isTarot ? tarot!.name : mac!.title;
    const archetype = isTarot ? tarot!.archetype : mac!.categoryLabel;
    const isReversed = d.isReversed;

    let narrative = '';
    let question = '';

    if (tarot) {
      const meaning = isReversed ? tarot.shadowAspect : tarot.psychologicalMeaning;
      narrative = `В позиции «${pos?.title || `Позиция ${d.positionId}`}» проявляется энергия Аркана ${cardName}. ${
        isReversed
          ? `Карта выпала в теневом положении: здесь психика сталкивается со скрытым блоком — ${meaning}. Это не тупик, а зона вытесненной силы, готовой к осознанию.`
          : `Карта находится в прямом ресурсном потоке: ${meaning}. Это ваш естественный проводник и психологическая опора.`
      }`;
      question = tarot.reflectionQuestions[0] || 'Чему меня учит эта ситуация?';
    } else if (mac) {
      narrative = `В позиции «${pos?.title || `Позиция ${d.positionId}`}» МАК-образ раскрывает метафору: ${mac.metaphor}. Терапевтический вектор: ${mac.therapeuticGoal}.`;
      question = mac.coachingQuestion;
    }

    return {
      stepNumber: idx + 1,
      positionTitle: pos?.title || `Позиция ${d.positionId}`,
      cardName,
      isReversed,
      archetype,
      narrative,
      coachingQuestion: question,
    };
  });

  // Shadow Audit
  let shadowAudit = '';
  if (reversedCards.length === 0) {
    shadowAudit = '✦ Теневой аудит: Все энергии расклада раскрыты в прямом положении. Ваша внутренняя система открыта к изменениям без жесткого сопротивления эго-защит. Главная задача — смело следовать намеченному вектору.';
  } else {
    shadowAudit = `✦ Теневой аудит: Выявлено ${reversedCards.length} теневых аспекта (${reversedCards
      .map(r => ('name' in r.card ? r.card.name : r.card.title))
      .join(', ')}). Обратите внимание на возможный самосаботаж, страх потерять контроль или привычные защитные реакции. Принятие этих чувств снимет внутреннее напряжение.`;
  }

  // Action Roadmap
  const actionRoadmap = [
    {
      phase: 'Шаг 1: Осознание исходной точки (Mindset)',
      action: 'Признайте реальное положение дел без иллюзий и самоосуждения.',
      practice: tarotCards[0]?.card.psychologicalPractice || 'Практика честного наблюдения за мыслями.',
    },
    {
      phase: 'Шаг 2: Трансформация препятствия (Emotional Shift)',
      action: 'Снимите избыточную важность и позвольте старым паттернам уйти.',
      practice: 'Сделайте глубокий выдох, отпуская напряжение в теле.',
    },
    {
      phase: 'Шаг 3: Активация глубинного ресурса (Action & Body)',
      action: 'Опирайтесь на выявленные сильные стороны и позитивные архетипы расклада.',
      practice: tarotCards[2]?.card.psychologicalPractice || 'Сделайте одно конкретное физическое действие.',
    },
    {
      phase: 'Шаг 4: Закрепление целостности (Integration)',
      action: 'Соедините полученные инсайты в единый образ обновленного «Я».',
      practice: 'Произнесите закрепляющую аффирмацию вслух.',
    },
  ];

  // Final Affirmation
  const finalAffirmation =
    tarotCards[tarotCards.length - 1]?.card.affirmation ||
    'Я нахожусь в гармонии с собой, доверяю своему жизненному пути и смело проявляю свою силу.';

  return {
    title: `Психологический Синтез Расклада «${spread.title}»`,
    fieldOverview,
    cardDynamics,
    shadowAudit,
    actionRoadmap,
    finalAffirmation,
  };
}
