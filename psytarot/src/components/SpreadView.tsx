import React, { useState, useEffect, useRef } from 'react';
import { SpreadDefinition, TarotCardData, MACCardData, DrawnCardState, ReadingRecord } from '../types/tarot';
import { SPREADS_CATALOG } from '../data/spreadsData';
import { TAROT_DECK } from '../data/tarotDeck';
import { MAC_DECK } from '../data/macDeck';
import { TarotCard } from './TarotCard';
import { CardModal } from './CardModal';
import { soundEngine } from '../utils/audioSynth';
import { exportReadingToPDF } from '../utils/pdfExport';
import { generateDeepPsychologicalSynthesis } from '../utils/synthesisEngine';
import {
  Sparkles, Shuffle, Eye, BookMarked, Download, RefreshCw, Layers,
  Compass, HelpCircle, HeartHandshake, GitBranch, Target, ChevronRight,
  CheckCircle2, FileText, Check
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { toPng } from 'html-to-image';

interface SpreadViewProps {
  onSaveToJournal: (record: ReadingRecord) => void;
  userName?: string;
  autoSaveEnabled?: boolean;
}

export const SpreadView: React.FC<SpreadViewProps> = ({
  onSaveToJournal,
  userName = 'Практик',
  autoSaveEnabled = true,
}) => {
  // Default to 4-card decision square
  const [selectedSpread, setSelectedSpread] = useState<SpreadDefinition>(SPREADS_CATALOG[0]);
  const [deckMode, setDeckMode] = useState<'tarot_full' | 'tarot_majors' | 'mac'>('tarot_full');
  const [userQuery, setUserQuery] = useState('');
  const [isFanMode, setIsFanMode] = useState(false);
  const [drawnCards, setDrawnCards] = useState<DrawnCardState[]>([]);
  const [currentSlotIndex, setCurrentSlotIndex] = useState(0);
  const [inspectedCard, setInspectedCard] = useState<TarotCardData | MACCardData | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [tableBackground, setTableBackground] = useState<'dark' | 'emerald' | 'velvet' | 'space'>('dark');

  const spreadMatRef = useRef<HTMLDivElement>(null);

  // Filter pool based on selected deck
  const getDeckPool = (mode = deckMode) => {
    if (mode === 'tarot_full') return [...TAROT_DECK];
    if (mode === 'tarot_majors') return TAROT_DECK.filter(c => c.type === 'major');
    return [...MAC_DECK];
  };

  // Build reading record object
  const buildCurrentReadingRecord = (cards = drawnCards, forceReveal = false): ReadingRecord => {
    return {
      id: 'reading_' + Date.now(),
      date: new Date().toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      timestamp: Date.now(),
      spreadId: selectedSpread.id,
      spreadTitle: selectedSpread.title,
      userQuery: userQuery || 'Общий психологический фокус и поиск ориентиров',
      drawnCards: cards.map(d => {
        const pos = selectedSpread.positions.find(p => p.id === d.positionId);
        return {
          positionId: d.positionId,
          positionTitle: pos?.title || `Позиция ${d.positionId}`,
          cardId: d.card.id,
          cardName: 'name' in d.card ? d.card.name : d.card.title,
          isReversed: d.isReversed,
          userNotes: d.userNotes,
          card: d.card,
        };
      }),
      overallSynthesis: generateSpreadSynthesisText(cards),
      moodTag: selectedSpread.category,
    };
  };

  // Helper to deal cards for a given spread
  const dealCardsForSpread = (spread: SpreadDefinition, mode = deckMode) => {
    soundEngine.playCardShuffle();
    const pool = getDeckPool(mode);
    // Shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const newDrawn: DrawnCardState[] = spread.positions.map((pos, idx) => {
      const card = pool[idx % pool.length];
      const isReversed = mode !== 'mac' && Math.random() < 0.25;
      return {
        positionId: pos.id,
        card,
        isReversed,
        isFlipped: false,
        userNotes: '',
      };
    });

    setDrawnCards(newDrawn);
    setIsFanMode(false);
    setIsSaved(false);

    // Auto-save initial deal if enabled
    if (autoSaveEnabled) {
      setTimeout(() => {
        const rec = buildCurrentReadingRecord(newDrawn, true);
        onSaveToJournal(rec);
        setIsSaved(true);
      }, 500);
    }
  };

  // Auto-deal on initial component load
  useEffect(() => {
    dealCardsForSpread(SPREADS_CATALOG[0], 'tarot_full');
  }, []);

  const scrollToTable = () => {
    setTimeout(() => {
      if (spreadMatRef.current) {
        spreadMatRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
  };

  // When user clicks ANY spread from the visual selector
  const handleSelectSpread = (spread: SpreadDefinition) => {
    soundEngine.playClick();
    setSelectedSpread(spread);
    dealCardsForSpread(spread, deckMode);
    scrollToTable();
    setTimeout(() => {
      soundEngine.playInsightChime();
    }, 250);
  };

  // Switch deck mode and re-deal
  const handleDeckModeChange = (mode: 'tarot_full' | 'tarot_majors' | 'mac') => {
    soundEngine.playClick();
    setDeckMode(mode);
    dealCardsForSpread(selectedSpread, mode);
    scrollToTable();
  };

  // Start manual fan drawing mode
  const handleStartFanMode = () => {
    soundEngine.playCardShuffle();
    setIsFanMode(true);
    setDrawnCards([]);
    setCurrentSlotIndex(0);
    setIsSaved(false);
    scrollToTable();
  };

  // Pick card from fan for current position
  const handlePickFromFan = (index: number) => {
    soundEngine.playCardFlip();
    const pool = getDeckPool();
    const available = pool.filter(c => !drawnCards.some(d => d.card.id === c.id));
    const card = available[index % available.length] || pool[0];
    const isReversed = deckMode !== 'mac' && Math.random() < 0.25;

    const newDrawn = [
      ...drawnCards,
      {
        positionId: selectedSpread.positions[currentSlotIndex].id,
        card,
        isReversed,
        isFlipped: false,
        userNotes: '',
      },
    ];

    setDrawnCards(newDrawn);

    if (currentSlotIndex + 1 < selectedSpread.positions.length) {
      setCurrentSlotIndex(currentSlotIndex + 1);
    } else {
      setIsFanMode(false);
      soundEngine.playInsightChime();
      confetti({ particleCount: 60, spread: 65, origin: { y: 0.6 } });

      if (autoSaveEnabled) {
        const rec = buildCurrentReadingRecord(newDrawn, true);
        onSaveToJournal(rec);
        setIsSaved(true);
      }
    }
  };

  // Flip individual card
  const handleFlipCard = (index: number) => {
    soundEngine.playCardFlip();
    const updated = [...drawnCards];
    updated[index].isFlipped = !updated[index].isFlipped;
    setDrawnCards(updated);
  };

  // Reveal all cards
  const handleRevealAll = () => {
    soundEngine.playInsightChime();
    const updated = drawnCards.map(d => ({ ...d, isFlipped: true }));
    setDrawnCards(updated);
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });

    if (autoSaveEnabled) {
      const rec = buildCurrentReadingRecord(updated, true);
      onSaveToJournal(rec);
      setIsSaved(true);
    }
  };

  // Update notes for specific position
  const handleUpdateNotes = (index: number, notes: string) => {
    const updated = [...drawnCards];
    updated[index].userNotes = notes;
    setDrawnCards(updated);
  };

  // Save to Journal (Ensures all cards are revealed)
  const handleSaveJournal = () => {
    soundEngine.playClick();
    // Open all cards for full journal view
    const revealed = drawnCards.map(d => ({ ...d, isFlipped: true }));
    setDrawnCards(revealed);

    const record = buildCurrentReadingRecord(revealed, true);
    onSaveToJournal(record);
    setIsSaved(true);
  };

  // Export as high-res PDF (Ensures all cards are revealed)
  const handleExportPDF = async () => {
    soundEngine.playClick();
    // Open all cards on table for export
    const revealed = drawnCards.map(d => ({ ...d, isFlipped: true }));
    setDrawnCards(revealed);

    const record = buildCurrentReadingRecord(revealed, true);
    await exportReadingToPDF(record, userName);
  };

  // Export table screenshot as PNG (Ensures all cards are revealed)
  const handleExportPNG = async () => {
    if (!spreadMatRef.current) return;
    soundEngine.playClick();
    // Open all cards
    setDrawnCards(drawnCards.map(d => ({ ...d, isFlipped: true })));

    try {
      const dataUrl = await toPng(spreadMatRef.current, { quality: 0.95, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `psytarot-spread-${selectedSpread.id}-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export error', err);
    }
  };

  // Generate plain text synthesis for export / journal
  const generateSpreadSynthesisText = (cards = drawnCards) => {
    if (cards.length === 0) return '';
    let text = `Психологический разбор расклада «${selectedSpread.title}» (${selectedSpread.cardCount} карт)\n`;
    if (userQuery) text += `Запрос: «${userQuery}»\n\n`;

    cards.forEach(d => {
      const pos = selectedSpread.positions.find(p => p.id === d.positionId);
      const cardName = 'name' in d.card ? d.card.name : d.card.title;
      const status = d.isReversed ? ' [Теневой аспект]' : ' [Прямой ресурс]';
      text += `✦ ${pos?.title || `Позиция ${d.positionId}`}: ${cardName}${status}\n`;
      if ('psychologicalMeaning' in d.card) {
        text += `  Смысл: ${d.isReversed ? d.card.shadowAspect : d.card.psychologicalMeaning}\n`;
      }
    });

    return text;
  };

  const getSpreadIcon = (iconName: string) => {
    switch (iconName) {
      case 'Compass': return <Compass className="w-4 h-4" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4" />;
      case 'Target': return <Target className="w-4 h-4" />;
      case 'GitBranch': return <GitBranch className="w-4 h-4" />;
      case 'HeartHandshake': return <HeartHandshake className="w-4 h-4" />;
      case 'Layers': return <Layers className="w-4 h-4" />;
      default: return <HelpCircle className="w-4 h-4" />;
    }
  };

  const bgClasses = {
    dark: 'table-felt-dark',
    emerald: 'table-felt-emerald',
    velvet: 'table-felt-velvet',
    space: 'table-space',
  }[tableBackground];

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* 1. VISUAL SPREAD SELECTOR (CAROUSEL OF CARDS) */}
      <div className="glass-panel p-4 sm:p-6 rounded-3xl border border-tarot-gold/30 shadow-xl flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h2 className="font-sans text-lg sm:text-xl font-bold text-amber-200 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-tarot-gold" />
              Выберите Расклад (Карты сразу появятся на столе!)
            </h2>
            <p className="text-xs text-purple-200 font-sans font-medium">
              Кликните на любой расклад: карты автоматически перетасуются и разложатся на столе
            </p>
          </div>

          {/* Deck Type Filter */}
          <div className="flex bg-slate-900/90 p-1 rounded-2xl border border-tarot-gold/30 text-xs">
            <button
              onClick={() => handleDeckModeChange('tarot_full')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                deckMode === 'tarot_full' ? 'bg-tarot-gold/20 text-amber-200 border border-tarot-gold/40 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Таро (78)
            </button>
            <button
              onClick={() => handleDeckModeChange('tarot_majors')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                deckMode === 'tarot_majors' ? 'bg-tarot-gold/20 text-amber-200 border border-tarot-gold/40 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              22 Аркана
            </button>
            <button
              onClick={() => handleDeckModeChange('mac')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                deckMode === 'mac' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              МАК Карты
            </button>
          </div>
        </div>

        {/* Visual Cards Grid for Spreads */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {SPREADS_CATALOG.map((spread) => {
            const isSelected = selectedSpread.id === spread.id;

            return (
              <div
                key={spread.id}
                onClick={() => handleSelectSpread(spread)}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all duration-200 flex flex-col justify-between group ${
                  isSelected
                    ? 'bg-gradient-to-b from-amber-500/25 via-purple-950/60 to-black border-tarot-gold shadow-glow-gold scale-[1.02]'
                    : 'bg-slate-900/70 hover:bg-slate-900/95 border-white/10 hover:border-tarot-gold/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      isSelected
                        ? 'bg-tarot-gold text-slate-950 border-tarot-gold'
                        : 'bg-black/60 text-amber-200 border-tarot-gold/40'
                    }`}>
                      {spread.cardCount} {spread.cardCount === 1 ? 'карта' : spread.cardCount < 5 ? 'карты' : 'карт'}
                    </span>
                    <div className={isSelected ? 'text-tarot-gold' : 'text-slate-400 group-hover:text-amber-200'}>
                      {getSpreadIcon(spread.icon)}
                    </div>
                  </div>

                  <h3 className={`font-sans text-sm font-bold transition-colors line-clamp-1 ${
                    isSelected ? 'text-amber-200' : 'text-slate-100 group-hover:text-amber-200'
                  }`}>
                    {spread.title}
                  </h3>

                  <p className="text-[11px] text-slate-300 mt-1 line-clamp-2 leading-relaxed font-normal">
                    {spread.description}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
                  <span className="text-purple-200 font-medium">
                    {spread.positions.length} поз.
                  </span>
                  <span className={`flex items-center gap-0.5 font-bold ${
                    isSelected ? 'text-tarot-gold' : 'text-slate-400 group-hover:text-slate-200'
                  }`}>
                    {isSelected ? 'Выбран ✓' : 'Разложить →'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Query Input & Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="flex-1 w-full">
            <input
              type="text"
              placeholder="Сформулируйте ваш запрос, тему или вопрос к картам..."
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              className="w-full bg-slate-900/90 border border-tarot-gold/30 rounded-2xl px-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-tarot-gold shadow-inner font-sans"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => {
                dealCardsForSpread(selectedSpread, deckMode);
                scrollToTable();
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-glow-gold transition-all cursor-pointer font-sans"
              title="Перетасовать и разложить карты заново"
            >
              <RefreshCw className="w-4 h-4" />
              Перетасовать заново
            </button>

            <button
              onClick={handleRevealAll}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-purple-900/60 hover:bg-purple-800 text-purple-200 border border-purple-400/40 text-xs font-bold shadow-sm transition-all cursor-pointer font-sans"
            >
              <Eye className="w-4 h-4" />
              Открыть Все
            </button>

            {/* Direct PDF Export Button */}
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-tarot-gold/50 text-xs font-bold shadow-sm transition-all cursor-pointer font-sans"
              title="Скачать полный психологический отчёт в PDF"
            >
              <FileText className="w-4 h-4 text-tarot-gold" />
              Скачать PDF
            </button>

            <button
              onClick={handleStartFanMode}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-white/10 text-xs font-semibold transition-all cursor-pointer font-sans"
              title="Тянуть каждую карту вручную из веера"
            >
              <Shuffle className="w-4 h-4" />
              Веер
            </button>

            <button
              onClick={handleSaveJournal}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer font-sans ${
                isSaved
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                  : 'bg-slate-900/80 hover:bg-slate-800 text-amber-200 border border-tarot-gold/30'
              }`}
            >
              <BookMarked className="w-4 h-4" />
              {isSaved ? 'Сохранено в дневник ✓' : 'В Дневник'}
            </button>

            <button
              onClick={handleExportPNG}
              className="p-2.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-white/10 transition-all cursor-pointer"
              title="Скачать снимок расклада в PNG"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. MAIN SPREAD FELT MAT & 3D CARDS DISPLAY */}
      <div
        ref={spreadMatRef}
        className={`relative min-h-[640px] rounded-3xl p-6 sm:p-10 border border-tarot-gold/30 shadow-2xl transition-all overflow-hidden flex flex-col justify-between ${bgClasses}`}
      >
        {/* Table Background Switcher */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-black/70 p-1 rounded-xl border border-white/15 text-[11px] font-sans">
          <span className="text-slate-300 px-1 font-medium">Сукно:</span>
          <button
            onClick={() => setTableBackground('dark')}
            className={`px-2 py-0.5 rounded-lg font-medium cursor-pointer ${tableBackground === 'dark' ? 'bg-tarot-gold/30 text-amber-200' : 'text-slate-400'}`}
          >
            Тёмный
          </button>
          <button
            onClick={() => setTableBackground('emerald')}
            className={`px-2 py-0.5 rounded-lg font-medium cursor-pointer ${tableBackground === 'emerald' ? 'bg-emerald-500/30 text-emerald-200' : 'text-slate-400'}`}
          >
            Изумруд
          </button>
          <button
            onClick={() => setTableBackground('velvet')}
            className={`px-2 py-0.5 rounded-lg font-medium cursor-pointer ${tableBackground === 'velvet' ? 'bg-pink-500/30 text-pink-200' : 'text-slate-400'}`}
          >
            Бархат
          </button>
          <button
            onClick={() => setTableBackground('space')}
            className={`px-2 py-0.5 rounded-lg font-medium cursor-pointer ${tableBackground === 'space' ? 'bg-purple-500/30 text-purple-200' : 'text-slate-400'}`}
          >
            Космос
          </button>
        </div>

        {/* Spread Title & Context */}
        <div className="relative z-10 flex flex-col items-center text-center mb-6">
          <div className="flex items-center gap-2 text-tarot-gold mb-1">
            {getSpreadIcon(selectedSpread.icon)}
            <span className="font-sans uppercase tracking-widest text-xs font-bold text-amber-300">
              {selectedSpread.subtitle}
            </span>
          </div>
          <h1 className="font-sans text-2xl sm:text-3xl font-bold text-amber-200 drop-shadow-md">
            {selectedSpread.title}
          </h1>
          {userQuery && (
            <p className="mt-1 text-sm text-purple-200 font-sans font-medium max-w-xl">
              Фокус запроса: «{userQuery}»
            </p>
          )}
        </div>

        {/* FAN SELECTION MODE */}
        {isFanMode && (
          <div className="relative z-10 my-auto flex flex-col items-center justify-center py-6">
            <div className="text-center mb-6">
              <span className="px-3.5 py-1 rounded-full bg-tarot-gold/20 border border-tarot-gold/40 text-amber-200 text-xs font-bold">
                Выбор для позиции {currentSlotIndex + 1} из {selectedSpread.positions.length}
              </span>
              <h3 className="font-sans text-xl font-bold text-amber-200 mt-2">
                {selectedSpread.positions[currentSlotIndex]?.title}
              </h3>
              <p className="text-xs text-slate-200 mt-0.5 font-medium">
                {selectedSpread.positions[currentSlotIndex]?.description}
              </p>
            </div>

            {/* Arc Fan of Cards */}
            <div className="relative w-full max-w-3xl h-64 flex items-end justify-center overflow-visible pb-4">
              {[...Array(15)].map((_, i) => {
                const total = 15;
                const angle = ((i - total / 2) / total) * 60;
                const translateY = Math.abs(i - total / 2) * 5;

                return (
                  <div
                    key={i}
                    onClick={() => handlePickFromFan(i)}
                    className="absolute w-24 h-40 sm:w-28 sm:h-44 rounded-2xl border border-tarot-gold/40 bg-gradient-to-br from-[#1c173c] to-[#090714] shadow-card-3d cursor-pointer hover:border-tarot-gold hover:-translate-y-6 hover:shadow-card-hover hover:scale-110 transition-all duration-200 origin-bottom"
                    style={{
                      transform: `rotate(${angle}deg) translateY(${translateY}px)`,
                      left: `calc(50% - 56px + ${(i - total / 2) * 36}px)`,
                    }}
                  >
                    <div className="w-full h-full p-2 flex items-center justify-center rounded-xl border border-white/5">
                      <Sparkles className="w-5 h-5 text-tarot-gold/40" />
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-slate-300 mt-4 font-medium">
              ✦ Кликните по карте из веера, к которой тянется интуиция ✦
            </p>
          </div>
        )}

        {/* CARDS DISPLAYED DIRECTLY ON TABLE */}
        {!isFanMode && (
          <div className="relative z-10 flex flex-col gap-8 my-auto animate-fadeIn">
            {/* Dynamic Grid Layout for Cards */}
            <div className={`grid gap-6 justify-items-center ${
              selectedSpread.cardCount === 1
                ? 'grid-cols-1 max-w-xs mx-auto'
                : selectedSpread.cardCount === 3
                ? 'grid-cols-1 sm:grid-cols-3 max-w-4xl mx-auto'
                : selectedSpread.cardCount === 4
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-5xl mx-auto'
                : selectedSpread.cardCount === 5
                ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 max-w-6xl mx-auto'
                : selectedSpread.cardCount === 7
                ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 max-w-7xl mx-auto'
                : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 max-w-7xl mx-auto'
            }`}>
              {drawnCards.map((drawn, idx) => {
                const position = selectedSpread.positions.find(p => p.id === drawn.positionId);

                return (
                  <div
                    key={drawn.positionId}
                    className="flex flex-col items-center gap-2 group w-full max-w-[240px]"
                  >
                    {/* Position Title Badge */}
                    <div className="flex items-center gap-1.5 text-center bg-black/80 px-3 py-1.5 rounded-xl border border-tarot-gold/40 w-full justify-center shadow-lg">
                      <span className="font-sans font-bold text-amber-400 text-xs">
                        0{position?.id}.
                      </span>
                      <span className="font-sans font-bold text-slate-100 text-xs truncate">
                        {position?.title}
                      </span>
                    </div>

                    {/* 3D Card Component with Flip Animation */}
                    <div className="relative">
                      <TarotCard
                        card={drawn.card}
                        isFlipped={drawn.isFlipped}
                        isReversed={drawn.isReversed}
                        size="md"
                        onClick={() => handleFlipCard(idx)}
                        onDoubleClick={() => setInspectedCard(drawn.card)}
                      />

                      {/* Inspect Magnifier Badge */}
                      {drawn.isFlipped && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            soundEngine.playClick();
                            setInspectedCard(drawn.card);
                          }}
                          className="absolute -bottom-2 -right-2 p-2 rounded-full bg-slate-900 border border-tarot-gold/50 text-amber-300 hover:scale-110 shadow-lg transition-transform cursor-pointer"
                          title="Подробный психологический разбор"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Quick helper tag if face down */}
                    {!drawn.isFlipped && (
                      <button
                        onClick={() => handleFlipCard(idx)}
                        className="text-[11px] text-amber-300 hover:text-amber-200 font-sans font-semibold cursor-pointer underline"
                      >
                        Нажмите, чтобы открыть
                      </button>
                    )}

                    {/* Note Input for Position */}
                    <div className="w-full mt-1">
                      <input
                        type="text"
                        placeholder="Ваша ассоциация..."
                        value={drawn.userNotes}
                        onChange={(e) => handleUpdateNotes(idx, e.target.value)}
                        className="w-full bg-black/70 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-tarot-gold shadow-inner font-sans"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ========================================== */}
            {/* DETAILED CARD-BY-CARD PSYCHOLOGICAL SYNTHESIS */}
            {/* ========================================== */}
            <div className="mt-6 p-6 rounded-3xl glass-panel border border-tarot-gold/40 shadow-2xl space-y-6 font-sans">
              {/* Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-tarot-gold/30 pb-3 gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">🔮</span>
                  <div>
                    <h3 className="font-sans text-lg sm:text-xl font-bold text-amber-200">
                      Психологический Разбор Расклада: «{selectedSpread.title}»
                    </h3>
                    <p className="text-xs text-slate-300 font-medium">
                      Позиционный анализ каждой выпавшей карты и целостный интегративный синтез
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportPDF}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-tarot-gold/20 hover:bg-tarot-gold/30 text-amber-200 border border-tarot-gold/40 text-xs font-bold cursor-pointer transition-all"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Экспорт в PDF
                  </button>

                  <span className="px-3 py-1 rounded-full bg-tarot-gold/15 text-amber-300 border border-tarot-gold/30 text-xs font-bold">
                    {drawnCards.filter(d => d.isFlipped).length} из {drawnCards.length} карт открыто
                  </span>
                </div>
              </div>

              {/* Card-by-Card Position Breakdown List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  Выпавшие карты по позициям:
                </h4>

                <div className="grid grid-cols-1 gap-3">
                  {drawnCards.map((d, i) => {
                    const pos = selectedSpread.positions.find(p => p.id === d.positionId);
                    const cardName = 'name' in d.card ? d.card.name : d.card.title;
                    const isTarot = 'suit' in d.card;
                    const tarotCard = isTarot ? (d.card as TarotCardData) : null;
                    const macCard = !isTarot ? (d.card as MACCardData) : null;

                    return (
                      <div
                        key={d.positionId}
                        onClick={() => setInspectedCard(d.card)}
                        className="p-4 rounded-2xl bg-black/60 border border-white/10 hover:border-tarot-gold/40 transition-all cursor-pointer flex flex-col md:flex-row items-start md:items-center justify-between gap-3 group"
                      >
                        {/* Position & Card Title */}
                        <div className="flex items-start gap-3 flex-1">
                          <span className="p-2 rounded-xl bg-tarot-gold/20 text-amber-300 font-bold text-sm font-mono shrink-0">
                            0{pos?.id}
                          </span>

                          <div className="space-y-1 w-full">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs text-slate-400 font-medium">
                                {pos?.title}:
                              </span>
                              <span className="text-sm font-bold text-amber-200 group-hover:text-amber-300 transition-colors">
                                {d.isFlipped ? cardName : '✦ Карта скрыта (кликните, чтобы открыть) ✦'}
                              </span>

                              {d.isFlipped && d.isReversed && (
                                <span className="px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-500/40 text-[10px] font-bold">
                                  ⚡ Теневой аспект
                                </span>
                              )}
                              {d.isFlipped && !d.isReversed && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold">
                                  ✨ Прямой ресурс
                                </span>
                              )}
                            </div>

                            {/* Deep Psychological Meaning Snippet */}
                            {d.isFlipped && tarotCard && (
                              <div className="space-y-2 mt-2 pt-2 border-t border-white/10 text-xs">
                                <p className="text-slate-200 leading-relaxed">
                                  <strong className="text-amber-300 font-semibold">Психологический срез: </strong>
                                  {d.isReversed ? tarotCard.shadowAspect : tarotCard.psychologicalMeaning}
                                </p>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                  <div className="p-2 rounded-xl bg-purple-950/40 border border-purple-500/20">
                                    <span className="text-[11px] font-bold text-sky-300 flex items-center gap-1">
                                      <span>❓</span> Вопрос для рефлексии:
                                    </span>
                                    <p className="text-[11px] text-slate-300 mt-0.5">
                                      «{tarotCard.reflectionQuestions[0]}»
                                    </p>
                                  </div>

                                  <div className="p-2 rounded-xl bg-emerald-950/40 border border-emerald-500/20">
                                    <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1">
                                      <span>✨</span> Аффирмация & Ресурс:
                                    </span>
                                    <p className="text-[11px] text-slate-300 mt-0.5">
                                      «{tarotCard.affirmation}»
                                    </p>
                                  </div>
                                </div>

                                <div className="p-2 rounded-xl bg-black/40 border border-white/5 text-[11px] text-slate-300">
                                  <strong className="text-amber-200/90 font-semibold">🌿 Телесная практика: </strong>
                                  {tarotCard.psychologicalPractice}
                                </div>
                              </div>
                            )}

                            {d.isFlipped && macCard && (
                              <div className="space-y-2 mt-2 pt-2 border-t border-white/10 text-xs">
                                <p className="text-slate-200 leading-relaxed">
                                  <strong className="text-emerald-300 font-semibold">Метафорический образ: </strong>
                                  {macCard.metaphor}
                                </p>
                                <p className="text-slate-200 leading-relaxed">
                                  <strong className="text-sky-300 font-semibold">Терапевтическая цель: </strong>
                                  {macCard.therapeuticGoal}
                                </p>
                                <div className="p-2 rounded-xl bg-purple-950/40 border border-purple-500/20 text-[11px]">
                                  <strong className="text-amber-300 font-semibold">Коучинговый вопрос: </strong>
                                  «{macCard.coachingQuestion}»
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Open Inspector Button */}
                        {d.isFlipped && (
                          <div className="flex items-center gap-1 text-xs text-tarot-gold font-bold shrink-0 self-end md:self-center bg-tarot-gold/10 hover:bg-tarot-gold/20 px-3 py-1.5 rounded-xl border border-tarot-gold/30 transition-colors">
                            <span>Открыть всю карту</span>
                            <ChevronRight className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Holistic Integration Section */}
              {(() => {
                const deepSynthesis = generateDeepPsychologicalSynthesis(selectedSpread, drawnCards, userQuery);

                return (
                  <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-950/60 via-slate-900 to-black border border-tarot-gold/40 shadow-2xl space-y-4 font-sans">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-tarot-gold/30 pb-3 gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">🌟</span>
                        <h4 className="text-sm font-bold text-amber-200 uppercase tracking-wider">
                          Целостный Интегративный Психологический Синтез
                        </h4>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-tarot-gold/15 text-amber-300 border border-tarot-gold/30 text-xs font-bold">
                        Индивидуация & Вектор Решения
                      </span>
                    </div>

                    {/* 1. Field Overview */}
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {deepSynthesis.fieldOverview}
                    </p>

                    {/* 2. Shadow Audit */}
                    <div className="p-3.5 rounded-xl bg-black/50 border border-white/10 text-xs text-purple-200 leading-relaxed">
                      {deepSynthesis.shadowAudit}
                    </div>

                    {/* 3. Action Roadmap 4 Steps */}
                    <div className="space-y-2 pt-1">
                      <h5 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                        🧭 Пошаговый Психологический Маршрут Действий:
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {deepSynthesis.actionRoadmap.map((step, idx) => (
                          <div key={idx} className="p-3 rounded-xl bg-slate-900/90 border border-white/10 flex flex-col justify-between">
                            <div>
                              <span className="text-[11px] font-bold text-sky-300 block mb-1">
                                {step.phase}
                              </span>
                              <p className="text-xs text-slate-200 mb-1.5 leading-snug">
                                {step.action}
                              </p>
                            </div>
                            <span className="text-[10px] text-amber-300/80 italic border-t border-white/5 pt-1 mt-1 block">
                              Практика: {step.practice}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 4. Final Affirmation Resource */}
                    <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-200 flex items-start gap-2">
                      <span className="text-base">✨</span>
                      <div>
                        <strong className="text-emerald-300 font-semibold block mb-0.5">
                          Интеграционный ресурсный якорь:
                        </strong>
                        <span>«{deepSynthesis.finalAffirmation}»</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Footer Guidance */}
        <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between text-xs text-slate-300 font-medium gap-2 font-sans">
          <span>✦ Кликните по карте, чтобы перевернуть • Двойной клик — глубокий анализ ✦</span>
          <span>PsyTarot Studio • 2026</span>
        </div>
      </div>

      {/* Detailed Card Modal */}
      <CardModal
        card={inspectedCard}
        isOpen={!!inspectedCard}
        onClose={() => setInspectedCard(null)}
      />
    </div>
  );
};
