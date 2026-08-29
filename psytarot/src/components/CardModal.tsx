import React, { useState } from 'react';
import { TarotCardData, MACCardData } from '../types/tarot';
import { TarotCard } from './TarotCard';
import { X, Sparkles, AlertCircle, HelpCircle, Heart, Copy, Check, RotateCw } from 'lucide-react';
import { soundEngine } from '../utils/audioSynth';

interface CardModalProps {
  card: TarotCardData | MACCardData | null;
  isOpen: boolean;
  onClose: () => void;
  initialReversed?: boolean;
}

export const CardModal: React.FC<CardModalProps> = ({
  card,
  isOpen,
  onClose,
  initialReversed = false,
}) => {
  const [activeTab, setActiveTab] = useState<'psycho' | 'shadow' | 'questions' | 'practice'>('psycho');
  const [isReversed, setIsReversed] = useState(initialReversed);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !card) return null;

  const isTarot = 'suit' in card;
  const isMAC = 'category' in card;

  const tarotCard = isTarot ? (card as TarotCardData) : null;
  const macCard = isMAC ? (card as MACCardData) : null;

  const handleCopyText = () => {
    soundEngine.playClick();
    const textToCopy = isTarot
      ? `🔮 ${tarotCard?.name} (${tarotCard?.archetype})\n\n💡 Психологическое значение: ${tarotCard?.psychologicalMeaning}\n\n⚠️ Тень: ${tarotCard?.shadowAspect}\n\n❓ Вопросы для рефлексии:\n${tarotCard?.reflectionQuestions.map(q => `• ${q}`).join('\n')}\n\n✨ Аффирмация: ${tarotCard?.affirmation}`
      : `🎴 МАК: ${macCard?.title} (${macCard?.categoryLabel})\n\n🖼️ Метафора: ${macCard?.metaphor}\n\n🎯 Цель: ${macCard?.therapeuticGoal}\n\n❓ Вопрос: ${macCard?.coachingQuestion}`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleReverse = () => {
    soundEngine.playCardFlip();
    setIsReversed(!isReversed);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn">
      {/* Modal Container */}
      <div className="relative w-full max-w-4xl max-h-[90vh] glass-modal rounded-3xl overflow-hidden flex flex-col md:flex-row border border-tarot-gold/30 shadow-2xl">
        {/* Close Button */}
        <button
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 transition-colors"
          title="Закрыть"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Side: 3D Interactive Card & Actions */}
        <div className="md:w-5/12 p-6 flex flex-col items-center justify-center bg-gradient-to-b from-purple-950/30 to-black/60 border-b md:border-b-0 md:border-r border-tarot-gold/20">
          <TarotCard
            card={card}
            isFlipped={true}
            isReversed={isReversed}
            size="lg"
            interactive={true}
          />

          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={toggleReverse}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-amber-200 text-xs border border-tarot-gold/30 transition-all shadow-sm"
            >
              <RotateCw className="w-3.5 h-3.5" />
              {isReversed ? 'Прямое положение' : 'Теневой аспект'}
            </button>

            <button
              onClick={handleCopyText}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 text-xs border border-white/10 transition-all shadow-sm"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Скопировано!' : 'Копировать'}
            </button>
          </div>
        </div>

        {/* Right Side: Deep Psychological Tabs & Content */}
        <div className="md:w-7/12 p-6 flex flex-col overflow-y-auto max-h-[85vh]">
          {/* Header */}
          <div className="border-b border-tarot-gold/20 pb-4 mb-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">{card.visual.symbol}</span>
              <span className="px-2 py-0.5 rounded-full bg-tarot-gold/10 border border-tarot-gold/30 text-tarot-gold text-xs font-semibold">
                {isTarot ? tarotCard?.visual.badge : macCard?.categoryLabel}
              </span>
              {isTarot && (
                <span className="text-xs text-slate-400">
                  Стихия: {tarotCard?.element === 'fire' ? 'Огонь 🔥' : tarotCard?.element === 'water' ? 'Вода 💧' : tarotCard?.element === 'air' ? 'Воздух 🌬️' : tarotCard?.element === 'earth' ? 'Земля 🌍' : 'Дух ✨'}
                </span>
              )}
            </div>
            <h2 className="font-serif text-2xl font-bold text-amber-200">
              {isTarot ? tarotCard?.name : macCard?.title}
            </h2>
            <p className="text-sm text-purple-300/80 font-serif italic mt-0.5">
              Архетип: {isTarot ? tarotCard?.archetype : macCard?.title}
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-4 border-b border-white/10">
            <button
              onClick={() => { soundEngine.playClick(); setActiveTab('psycho'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'psycho'
                  ? 'bg-tarot-gold/20 text-tarot-gold border border-tarot-gold/40 shadow-glow-gold'
                  : 'text-slate-400 hover:text-white bg-slate-900/40'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Психология
            </button>

            {isTarot && (
              <button
                onClick={() => { soundEngine.playClick(); setActiveTab('shadow'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  activeTab === 'shadow'
                    ? 'bg-rose-900/40 text-rose-300 border border-rose-500/40 shadow-glow-shadow'
                    : 'text-slate-400 hover:text-white bg-slate-900/40'
                }`}
              >
                <AlertCircle className="w-3.5 h-3.5" />
                Тень (Shadow)
              </button>
            )}

            <button
              onClick={() => { soundEngine.playClick(); setActiveTab('questions'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'questions'
                  ? 'bg-sky-900/40 text-sky-300 border border-sky-500/40 shadow-glow-cyan'
                  : 'text-slate-400 hover:text-white bg-slate-900/40'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Вопросы для сессии
            </button>

            {isTarot && (
              <button
                onClick={() => { soundEngine.playClick(); setActiveTab('practice'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  activeTab === 'practice'
                    ? 'bg-emerald-900/40 text-emerald-300 border border-emerald-500/40 shadow-glow-resource'
                    : 'text-slate-400 hover:text-white bg-slate-900/40'
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                Практика & Аффирмация
              </button>
            )}
          </div>

          {/* Tab 1: Psychological Meaning */}
          {activeTab === 'psycho' && (
            <div className="space-y-4 text-sm text-slate-200">
              <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/20">
                <h4 className="font-serif font-bold text-amber-300 mb-1.5 flex items-center gap-2">
                  <span>🧠</span> Глубинный психологический срез
                </h4>
                <p className="leading-relaxed text-slate-300">
                  {isTarot ? tarotCard?.psychologicalMeaning : macCard?.metaphor}
                </p>
              </div>

              {isTarot && (
                <div>
                  <h4 className="font-serif font-semibold text-amber-200/90 mb-2">Ключевые паттерны и состояния:</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {tarotCard?.keywords.map((kw, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-slate-800/80 border border-tarot-gold/20 text-amber-200 text-xs"
                      >
                        ✦ {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {isMAC && (
                <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/20">
                  <h4 className="font-serif font-bold text-emerald-300 mb-1.5">🎯 Терапевтическая цель:</h4>
                  <p className="text-slate-300 leading-relaxed">{macCard?.therapeuticGoal}</p>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Shadow Work */}
          {activeTab === 'shadow' && isTarot && (
            <div className="space-y-4 text-sm text-slate-200">
              <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-500/30">
                <h4 className="font-serif font-bold text-rose-300 mb-1.5 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                  Теневая сторона и вытеснение (Shadow Work)
                </h4>
                <p className="leading-relaxed text-rose-100/90">
                  {tarotCard?.shadowAspect}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/10 text-xs text-slate-300 space-y-1.5">
                <p className="font-semibold text-amber-200">💡 Как работать с Тенью этой карты:</p>
                <p>1. Признайте, что эта склонность существует внутри как защитный механизм.</p>
                <p>2. Не вините себя: Тень — это заблокированная энергия, ждущая осознания.</p>
                <p>3. Спросите себя: «Какую здоровую потребность я пытаюсь удовлетворить через эту тень?»</p>
              </div>
            </div>
          )}

          {/* Tab 3: Reflection & Coaching Questions */}
          {activeTab === 'questions' && (
            <div className="space-y-4 text-sm text-slate-200">
              <p className="text-xs text-slate-400 italic">
                Ответьте на эти вопросы письменно в дневнике или проговорите вслух:
              </p>

              {isTarot && (
                <div className="space-y-2.5">
                  {tarotCard?.reflectionQuestions.map((q, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-sky-950/30 border border-sky-500/30 flex items-start gap-3"
                    >
                      <span className="p-1 rounded-lg bg-sky-500/20 text-sky-300 text-xs font-bold font-mono">
                        0{idx + 1}
                      </span>
                      <p className="text-sky-100 font-medium leading-snug">{q}</p>
                    </div>
                  ))}
                </div>
              )}

              {isMAC && (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/30">
                    <h4 className="font-serif font-bold text-amber-300 mb-2">🔑 Главный вопрос-ключ:</h4>
                    <p className="text-base text-amber-100 font-serif italic">
                      {macCard?.coachingQuestion}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/50 border border-white/10">
                    <h5 className="text-xs font-semibold text-slate-300 mb-2">Ассоциативные подсказки:</h5>
                    <ul className="space-y-1.5 text-xs text-slate-400">
                      {macCard?.associationPrompts.map((prompt, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="text-tarot-gold">✦</span> {prompt}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Practice & Affirmation */}
          {activeTab === 'practice' && isTarot && (
            <div className="space-y-4 text-sm text-slate-200">
              <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30">
                <h4 className="font-serif font-bold text-emerald-300 mb-1.5 flex items-center gap-2">
                  <span>🧘</span> Телесно-психологическая практика
                </h4>
                <p className="leading-relaxed text-emerald-100">
                  {tarotCard?.psychologicalPractice}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-950/30 border border-tarot-gold/30">
                <h4 className="font-serif font-bold text-amber-300 mb-1 flex items-center gap-2">
                  <span>✨</span> Ресурсная аффирмация
                </h4>
                <p className="text-base text-amber-100 font-serif italic leading-relaxed">
                  «{tarotCard?.affirmation}»
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
