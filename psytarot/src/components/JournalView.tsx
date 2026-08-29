import React, { useState } from 'react';
import { ReadingRecord, TarotCardData, MACCardData } from '../types/tarot';
import { TarotCard } from './TarotCard';
import { CardModal } from './CardModal';
import { soundEngine } from '../utils/audioSynth';
import { exportReadingToPDF } from '../utils/pdfExport';
import { BookMarked, Trash2, Calendar, Sparkles, Search, Download, ChevronDown, ChevronUp, Edit3, Eye, FileText } from 'lucide-react';

interface JournalViewProps {
  records: ReadingRecord[];
  onDeleteRecord: (id: string) => void;
  onUpdateRecord: (record: ReadingRecord) => void;
  onNavigateToSpreads: () => void;
  userName?: string;
}

export const JournalView: React.FC<JournalViewProps> = ({
  records,
  onDeleteRecord,
  onUpdateRecord,
  onNavigateToSpreads,
  userName = 'Практик',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(records[0]?.id || null);
  const [inspectedCard, setInspectedCard] = useState<TarotCardData | MACCardData | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNotes, setEditNotes] = useState<{ [posId: number]: string }>({});

  const filteredRecords = records.filter(r =>
    r.spreadTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.userQuery.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.drawnCards.some(c => c.cardName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleStartEdit = (record: ReadingRecord) => {
    soundEngine.playClick();
    setEditingId(record.id);
    const notesMap: { [posId: number]: string } = {};
    record.drawnCards.forEach(c => {
      notesMap[c.positionId] = c.userNotes || '';
    });
    setEditNotes(notesMap);
  };

  const handleSaveEdit = (record: ReadingRecord) => {
    soundEngine.playClick();
    const updated: ReadingRecord = {
      ...record,
      drawnCards: record.drawnCards.map(c => ({
        ...c,
        userNotes: editNotes[c.positionId] || '',
      })),
    };
    onUpdateRecord(updated);
    setEditingId(null);
  };

  const handleExportPDF = async (record: ReadingRecord) => {
    soundEngine.playClick();
    await exportReadingToPDF(record, userName);
  };

  const handleExportMarkdown = (record: ReadingRecord) => {
    soundEngine.playClick();
    let md = `# Дневник PsyTarot: ${record.spreadTitle}\n\n`;
    md += `**Дата:** ${record.date}\n`;
    md += `**Запрос:** ${record.userQuery}\n\n`;
    md += `## Выпавшие карты:\n`;
    record.drawnCards.forEach(c => {
      md += `### ${c.positionTitle}: ${c.cardName} ${c.isReversed ? '(Теневой аспект)' : ''}\n`;
      if (c.userNotes) md += `*Мой инсайт:* ${c.userNotes}\n`;
      md += `\n`;
    });
    md += `## Психологический синтез:\n${record.overallSynthesis}\n`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `psytarot-journal-${record.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* Header & Search */}
      <div className="glass-panel p-6 rounded-3xl border border-tarot-gold/30 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-amber-200 flex items-center gap-3">
            <BookMarked className="w-7 h-7 text-tarot-gold" />
            Автоматический Дневник Раскладов
          </h1>
          <p className="text-xs text-purple-200 mt-0.5 font-medium">
            История сессий, терапевтические вопросы, инсайты и экспорт в PDF
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Поиск по раскладам, запросам, картам..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900/90 border border-tarot-gold/30 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-tarot-gold shadow-inner font-sans"
          />
        </div>
      </div>

      {/* Empty State */}
      {filteredRecords.length === 0 && (
        <div className="p-12 text-center glass-panel rounded-3xl border border-tarot-gold/20 flex flex-col items-center justify-center gap-4">
          <div className="p-4 rounded-full bg-tarot-gold/10 text-tarot-gold">
            <BookMarked className="w-10 h-10" />
          </div>
          <h3 className="text-lg font-bold text-amber-200">
            {searchQuery ? 'Записи по вашему запросу не найдены' : 'Ваш дневник пока пуст'}
          </h3>
          <p className="text-xs text-slate-300 max-w-md">
            {searchQuery
              ? 'Попробуйте изменить поисковый запрос.'
              : 'Сделайте ваш первый психологический расклад — он автоматически сохранится в этот дневник!'}
          </p>
          {!searchQuery && (
            <button
              onClick={onNavigateToSpreads}
              className="mt-2 flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-glow-gold transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Сделать Расклад
            </button>
          )}
        </div>
      )}

      {/* Records Accordion List */}
      <div className="space-y-4">
        {filteredRecords.map((record) => {
          const isExpanded = expandedId === record.id;
          const isEditing = editingId === record.id;

          return (
            <div
              key={record.id}
              className="glass-panel rounded-3xl border border-tarot-gold/30 overflow-hidden shadow-xl transition-all"
            >
              {/* Header Accordion Bar */}
              <div
                onClick={() => {
                  soundEngine.playClick();
                  setExpandedId(isExpanded ? null : record.id);
                }}
                className="p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-slate-900/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-tarot-gold/15 border border-tarot-gold/30 text-tarot-gold">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-amber-200">
                      {record.spreadTitle}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-slate-300 mt-0.5 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-amber-400" />
                        {record.date}
                      </span>
                      {record.userQuery && (
                        <span className="text-purple-200 truncate max-w-xs sm:max-w-md">
                          «{record.userQuery}»
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right controls */}
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  {/* PDF Download Button */}
                  <button
                    onClick={() => handleExportPDF(record)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-tarot-gold/20 hover:bg-tarot-gold/30 text-amber-200 border border-tarot-gold/40 text-xs font-bold transition-colors cursor-pointer"
                    title="Скачать отчёт в PDF"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>

                  <button
                    onClick={() => handleExportMarkdown(record)}
                    className="p-2 rounded-xl bg-slate-900/60 hover:bg-slate-800 text-slate-300 hover:text-amber-200 border border-white/10 text-xs transition-colors cursor-pointer"
                    title="Экспорт в Markdown"
                  >
                    <Download className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      if (window.confirm('Удалить эту запись из дневника?')) {
                        soundEngine.playClick();
                        onDeleteRecord(record.id);
                      }
                    }}
                    className="p-2 rounded-xl bg-slate-900/60 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 border border-white/10 text-xs transition-colors cursor-pointer"
                    title="Удалить запись"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="p-1 text-slate-400">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>
              </div>

              {/* Expanded Record Details */}
              {isExpanded && (
                <div className="p-6 border-t border-white/10 bg-black/40 flex flex-col gap-6 animate-fadeIn">
                  {/* Cards Grid */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                        Выпавшие карты в раскладе ({record.drawnCards.length}):
                      </h4>
                      {!isEditing ? (
                        <button
                          onClick={() => handleStartEdit(record)}
                          className="flex items-center gap-1 text-xs text-purple-300 hover:text-white font-medium"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Редактировать заметки
                        </button>
                      ) : (
                        <button
                          onClick={() => handleSaveEdit(record)}
                          className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 font-bold bg-emerald-950/80 px-3 py-1 rounded-xl border border-emerald-500/40"
                        >
                          Сохранить заметки
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {record.drawnCards.map((c) => (
                        <div
                          key={c.positionId}
                          className="p-3.5 rounded-2xl bg-slate-900/80 border border-white/10 flex flex-col gap-2 relative group hover:border-tarot-gold/40 transition-colors"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-tarot-gold font-bold">
                              0{c.positionId}. {c.positionTitle}
                            </span>
                            {c.isReversed && (
                              <span className="text-[10px] text-rose-400 bg-rose-950/80 px-1.5 py-0.5 rounded border border-rose-500/30">
                                Тень
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-lg">{c.card?.visual.symbol || '🔮'}</span>
                            <span className="text-xs font-bold text-amber-200">
                              {c.cardName}
                            </span>
                          </div>

                          {c.card && (
                            <button
                              onClick={() => {
                                soundEngine.playClick();
                                setInspectedCard(c.card);
                              }}
                              className="mt-1 flex items-center justify-center gap-1 py-1 px-2 rounded-lg bg-black/50 hover:bg-black/80 text-[10px] text-tarot-gold border border-tarot-gold/30 transition-colors cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              Открыть анализ карты
                            </button>
                          )}

                          {/* Notes field */}
                          {isEditing ? (
                            <input
                              type="text"
                              value={editNotes[c.positionId] || ''}
                              onChange={(e) =>
                                setEditNotes({ ...editNotes, [c.positionId]: e.target.value })
                              }
                              placeholder="Ваш инсайт..."
                              className="w-full mt-1 bg-black/70 border border-tarot-gold/40 rounded-xl px-2 py-1 text-[11px] text-slate-100"
                            />
                          ) : (
                            c.userNotes && (
                              <p className="text-[11px] text-amber-200/90 italic bg-black/40 p-2 rounded-xl border border-white/5 mt-1">
                                «{c.userNotes}»
                              </p>
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Holistic Synthesis */}
                  <div className="p-5 rounded-2xl bg-purple-950/30 border border-purple-500/30">
                    <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <span>🔮</span> Психологический Синтез:
                    </h4>
                    <div className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line font-normal">
                      {record.overallSynthesis}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Card Modal */}
      <CardModal
        card={inspectedCard}
        isOpen={!!inspectedCard}
        onClose={() => setInspectedCard(null)}
      />
    </div>
  );
};
