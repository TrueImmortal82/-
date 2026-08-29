import React, { useState } from 'react';
import { TarotCardData, MACCardData } from '../types/tarot';
import { TAROT_DECK } from '../data/tarotDeck';
import { MAC_DECK } from '../data/macDeck';
import { TarotCard } from './TarotCard';
import { CardModal } from './CardModal';
import { soundEngine } from '../utils/audioSynth';
import { Search, Filter, Sparkles, BookOpen, Layers, Flame, Droplets, Wind, Shield } from 'lucide-react';

export const DeckGallery: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | 'major' | 'wands' | 'cups' | 'swords' | 'pentacles' | 'mac'>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [inspectedCard, setInspectedCard] = useState<TarotCardData | MACCardData | null>(null);

  // Combine decks
  const allCards: Array<TarotCardData | MACCardData> = [...TAROT_DECK, ...MAC_DECK];

  // Filtering logic
  const filteredCards = allCards.filter(card => {
    // 1. Search Query
    const searchLower = searchQuery.toLowerCase();
    const isTarot = 'suit' in card;
    const cardTitle = 'name' in card ? card.name : card.title;
    const nameMatch = cardTitle.toLowerCase().includes(searchLower);
    const archetypeMatch = isTarot && (card as TarotCardData).archetype.toLowerCase().includes(searchLower);
    const keywordsMatch = isTarot && (card as TarotCardData).keywords.some(k => k.toLowerCase().includes(searchLower));
    const meaningMatch = (isTarot ? (card as TarotCardData).psychologicalMeaning : (card as MACCardData).metaphor).toLowerCase().includes(searchLower);

    const matchesSearch = !searchQuery || nameMatch || archetypeMatch || keywordsMatch || meaningMatch;
    if (!matchesSearch) return false;

    // 2. Category Filter
    if (filterCategory === 'major') return isTarot && (card as TarotCardData).type === 'major';
    if (filterCategory === 'wands') return isTarot && (card as TarotCardData).suit === 'wands';
    if (filterCategory === 'cups') return isTarot && (card as TarotCardData).suit === 'cups';
    if (filterCategory === 'swords') return isTarot && (card as TarotCardData).suit === 'swords';
    if (filterCategory === 'pentacles') return isTarot && (card as TarotCardData).suit === 'pentacles';
    if (filterCategory === 'mac') return !isTarot;

    // 3. Topic Quick Filter
    if (topicFilter === 'anxiety') {
      return isTarot && ['swords_9', 'swords_8', 'swords_3', 'major_18', 'pentacles_5'].includes(card.id);
    }
    if (topicFilter === 'love') {
      return isTarot && ['major_6', 'cups_1', 'cups_2', 'cups_3', 'cups_10', 'major_3'].includes(card.id);
    }
    if (topicFilter === 'money') {
      return isTarot && ['pentacles_1', 'pentacles_4', 'pentacles_8', 'pentacles_9', 'pentacles_10', 'pentacles_king'].includes(card.id);
    }
    if (topicFilter === 'shadow') {
      return isTarot && ['major_15', 'major_16', 'major_18', 'swords_5', 'swords_7'].includes(card.id);
    }
    if (topicFilter === 'purpose') {
      return isTarot && ['major_0', 'major_1', 'major_9', 'major_17', 'major_20', 'major_21'].includes(card.id);
    }

    return true;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Search Bar */}
      <div className="glass-panel p-6 rounded-3xl border border-tarot-gold/20 shadow-xl flex flex-col gap-5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-amber-200">
              Галерея Карт & Психо-Энциклопедия
            </h1>
            <p className="text-xs text-purple-300/80 font-serif italic mt-0.5">
              Полная база 78 карт Таро и МАК с юнгианскими архетипами, теневыми аспектами и коучинговыми вопросами
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Поиск карты, архетипа или темы..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900/90 border border-tarot-gold/30 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-tarot-gold shadow-inner"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
          <button
            onClick={() => { soundEngine.playClick(); setFilterCategory('all'); setTopicFilter('all'); }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filterCategory === 'all' && topicFilter === 'all'
                ? 'bg-tarot-gold/20 text-tarot-gold border border-tarot-gold/40 shadow-glow-gold'
                : 'text-slate-400 hover:text-white bg-slate-900/60'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Все ({allCards.length})
          </button>

          <button
            onClick={() => { soundEngine.playClick(); setFilterCategory('major'); setTopicFilter('all'); }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filterCategory === 'major'
                ? 'bg-tarot-gold/20 text-tarot-gold border border-tarot-gold/40 shadow-glow-gold'
                : 'text-slate-400 hover:text-white bg-slate-900/60'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Старшие Арканы (22)
          </button>

          <button
            onClick={() => { soundEngine.playClick(); setFilterCategory('wands'); setTopicFilter('all'); }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filterCategory === 'wands'
                ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-slate-900/60'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Жезлы • Огонь
          </button>

          <button
            onClick={() => { soundEngine.playClick(); setFilterCategory('cups'); setTopicFilter('all'); }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filterCategory === 'cups'
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-slate-900/60'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            Кубки • Вода
          </button>

          <button
            onClick={() => { soundEngine.playClick(); setFilterCategory('swords'); setTopicFilter('all'); }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filterCategory === 'swords'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-slate-900/60'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            Мечи • Воздух
          </button>

          <button
            onClick={() => { soundEngine.playClick(); setFilterCategory('pentacles'); setTopicFilter('all'); }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filterCategory === 'pentacles'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-slate-900/60'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            Пентакли • Земля
          </button>

          <button
            onClick={() => { soundEngine.playClick(); setFilterCategory('mac'); setTopicFilter('all'); }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filterCategory === 'mac'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-slate-900/60'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            МАК Колода ({MAC_DECK.length})
          </button>
        </div>

        {/* Psychological Themes Quick Bar */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
          <span className="flex items-center gap-1 text-tarot-gold font-medium mr-1">
            <Filter className="w-3 h-3" /> Темы:
          </span>
          {[
            { id: 'anxiety', label: 'Тревога & Страхи' },
            { id: 'love', label: 'Любовь & Отношения' },
            { id: 'money', label: 'Деньги & Материя' },
            { id: 'shadow', label: 'Тень (Shadow Work)' },
            { id: 'purpose', label: 'Предназначение & Самореализация' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => {
                soundEngine.playClick();
                setTopicFilter(topicFilter === t.id ? 'all' : t.id);
              }}
              className={`px-2.5 py-1 rounded-full border transition-all ${
                topicFilter === t.id
                  ? 'bg-amber-500/20 text-amber-200 border-amber-500/50'
                  : 'bg-black/40 text-slate-400 border-white/5 hover:border-white/20'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5 justify-items-center">
        {filteredCards.map(card => (
          <div
            key={card.id}
            onClick={() => {
              soundEngine.playClick();
              setInspectedCard(card);
            }}
            className="flex flex-col items-center gap-2 group transform hover:-translate-y-2 transition-transform duration-300"
          >
            <TarotCard
              card={card}
              isFlipped={true}
              isReversed={false}
              size="md"
              interactive={true}
            />

            <div className="text-center px-1">
              <h4 className="font-serif font-semibold text-xs text-slate-200 group-hover:text-amber-200 transition-colors line-clamp-1">
                {'name' in card ? card.name : card.title}
              </h4>
              <p className="text-[10px] text-slate-400 italic line-clamp-1">
                {'archetype' in card ? card.archetype : (card as MACCardData).categoryLabel}
              </p>
            </div>
          </div>
        ))}
      </div>

      {filteredCards.length === 0 && (
        <div className="p-12 text-center text-slate-400 font-serif">
          По вашему запросу карт не найдено. Попробуйте изменить фильтры.
        </div>
      )}

      {/* Card Inspection Modal */}
      <CardModal
        card={inspectedCard}
        isOpen={!!inspectedCard}
        onClose={() => setInspectedCard(null)}
      />
    </div>
  );
};
