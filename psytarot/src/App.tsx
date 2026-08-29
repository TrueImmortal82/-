import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { SpreadView } from './components/SpreadView';
import { SandboxView } from './components/SandboxView';
import { DeckGallery } from './components/DeckGallery';
import { JournalView } from './components/JournalView';
import { ReadingRecord } from './types/tarot';
import { TAROT_DECK } from './data/tarotDeck';
import { FloatingAudioBar } from './components/FloatingAudioBar';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'spreads' | 'sandbox' | 'gallery' | 'journal'>('spreads');

  const [journalRecords, setJournalRecords] = useState<ReadingRecord[]>(() => {
    try {
      const saved = localStorage.getItem('psytarot_journal_records');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }

    // Default welcome record
    const fool = TAROT_DECK[0];
    const magician = TAROT_DECK[1];
    const priestess = TAROT_DECK[2];

    return [
      {
        id: 'welcome_demo_record',
        date: new Date().toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        timestamp: Date.now(),
        spreadId: 'shadow_light',
        spreadTitle: 'Тень и Свет: Интеграция Персоны',
        userQuery: 'Как раскрыть свой скрытый творческий потенциал?',
        drawnCards: [
          {
            positionId: 1,
            positionTitle: '1. Персона (Маска)',
            cardId: magician.id,
            cardName: magician.name,
            isReversed: false,
            userNotes: 'Привык всегда контролировать процесс и казаться всезнающим экспертом.',
            card: magician,
          },
          {
            positionId: 2,
            positionTitle: '2. Тень (Вытесненное)',
            cardId: fool.id,
            cardName: fool.name,
            isReversed: true,
            userNotes: 'Боюсь показаться нелепым новичком и совершить глупую ошибку.',
            card: fool,
          },
          {
            positionId: 3,
            positionTitle: '3. Интеграция (Целостность)',
            cardId: priestess.id,
            cardName: priestess.name,
            isReversed: false,
            userNotes: 'Разрешить себе замедлиться и прислушаться к интуиции без спешки.',
            card: priestess,
          },
        ],
        overallSynthesis: '✦ Ведущая динамика: Баланс между активным контролем (Маг) и готовностью довериться неизвестному (Шут). Интеграция через тишину и глубокое слушание себя (Верховная Жрица).',
        moodTag: 'shadow',
      },
    ];
  });

  // Save journal to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('psytarot_journal_records', JSON.stringify(journalRecords));
    } catch {
      // ignore
    }
  }, [journalRecords]);

  const handleSaveToJournal = (record: ReadingRecord) => {
    setJournalRecords((prev) => {
      const existsIndex = prev.findIndex((r) => r.id === record.id);
      if (existsIndex >= 0) {
        const updated = [...prev];
        updated[existsIndex] = record;
        return updated;
      }
      return [record, ...prev];
    });
  };

  const handleDeleteRecord = (id: string) => {
    setJournalRecords(journalRecords.filter((r) => r.id !== id));
  };

  const handleUpdateRecord = (updated: ReadingRecord) => {
    setJournalRecords(journalRecords.map((r) => (r.id === updated.id ? updated : r)));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#08070d] text-slate-100 selection:bg-tarot-mystic selection:text-white font-sans">
      {/* Background Ambience Glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-900/15 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-10 w-80 h-80 bg-sky-900/10 rounded-full blur-3xl" />
      </div>

      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        journalCount={journalRecords.length}
      />

      {/* Main App Content Body */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'spreads' && (
          <SpreadView
            onSaveToJournal={handleSaveToJournal}
            userName="Практик"
            autoSaveEnabled={true}
          />
        )}

        {activeTab === 'sandbox' && <SandboxView />}

        {activeTab === 'journal' && (
          <JournalView
            records={journalRecords}
            onDeleteRecord={handleDeleteRecord}
            onUpdateRecord={handleUpdateRecord}
            onNavigateToSpreads={() => setActiveTab('spreads')}
            userName="Практик"
          />
        )}

        {activeTab === 'gallery' && <DeckGallery />}
      </main>

      {/* Floating Audio Bar Player */}
      <FloatingAudioBar />

      {/* Minimalist Footer */}
      <footer className="relative z-10 border-t border-white/5 py-8 pb-28 text-center text-xs text-slate-400 font-sans">
        <p>PsyTarot & MAC Studio — Психологическое Таро и Метафорические карты для саморефлексии и глубинной терапии</p>
      </footer>
    </div>
  );
};
export default App;
