import React, { useState, useRef } from 'react';
import { SandboxCardItem, TarotCardData, MACCardData } from '../types/tarot';
import { TAROT_DECK } from '../data/tarotDeck';
import { MAC_DECK } from '../data/macDeck';
import { TarotCard } from './TarotCard';
import { CardModal } from './CardModal';
import { soundEngine } from '../utils/audioSynth';
import { Plus, RotateCw, Trash2, Eye, StickyNote, Download, Shuffle, Layers, Sparkles } from 'lucide-react';
import { toPng } from 'html-to-image';

export const SandboxView: React.FC = () => {
  const [items, setItems] = useState<SandboxCardItem[]>([]);
  const [selectedDeckTab, setSelectedDeckTab] = useState<'mac' | 'tarot_majors' | 'tarot_minors'>('mac');
  const [tableBackground, setTableBackground] = useState<'dark' | 'emerald' | 'velvet' | 'space'>('dark');
  const [inspectedCard, setInspectedCard] = useState<TarotCardData | MACCardData | null>(null);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [topZ, setTopZ] = useState(10);

  const canvasRef = useRef<HTMLDivElement>(null);

  // Add a specific card to table
  const handleAddCardToTable = (card: TarotCardData | MACCardData, isFlipped = true) => {
    soundEngine.playCardFlip();
    const newZ = topZ + 1;
    setTopZ(newZ);

    const newItem: SandboxCardItem = {
      id: 'item_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      type: 'suit' in card ? 'tarot' : 'mac',
      cardData: card,
      x: 100 + Math.random() * 250,
      y: 60 + Math.random() * 150,
      rotation: (Math.random() - 0.5) * 8,
      scale: 1,
      isFlipped,
      isReversed: false,
      zIndex: newZ,
    };

    setItems([...items, newItem]);
  };

  // Draw random card from active deck
  const handleDrawRandomCard = (faceDown = false) => {
    soundEngine.playCardShuffle();
    let pool: Array<TarotCardData | MACCardData> = [];
    if (selectedDeckTab === 'mac') pool = MAC_DECK;
    else if (selectedDeckTab === 'tarot_majors') pool = TAROT_DECK.filter(c => c.type === 'major');
    else pool = TAROT_DECK.filter(c => c.type === 'minor');

    const randomCard = pool[Math.floor(Math.random() * pool.length)];
    handleAddCardToTable(randomCard, !faceDown);
  };

  // Add sticky note
  const handleAddStickyNote = () => {
    soundEngine.playClick();
    const newZ = topZ + 1;
    setTopZ(newZ);

    const colors = ['#fef08a', '#fbcfe8', '#a7f3d0', '#bae6fd', '#e9d5ff'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newItem: SandboxCardItem = {
      id: 'note_' + Date.now(),
      type: 'sticky_note',
      noteText: 'Ваша мысль или инсайт...',
      noteColor: randomColor,
      x: 200 + Math.random() * 200,
      y: 120 + Math.random() * 150,
      rotation: (Math.random() - 0.5) * 6,
      scale: 1,
      isFlipped: true,
      isReversed: false,
      zIndex: newZ,
    };

    setItems([...items, newItem]);
  };

  // Dragging logic
  const handleMouseDown = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveDragId(id);
    const item = items.find(i => i.id === id);
    if (!item || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left - item.x,
      y: e.clientY - rect.top - item.y,
    });

    // Bring to front
    const newZ = topZ + 1;
    setTopZ(newZ);
    setItems(items.map(i => i.id === id ? { ...i, zIndex: newZ } : i));
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!activeDragId || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();

    const newX = Math.max(10, Math.min(rect.width - 150, e.clientX - rect.left - dragOffset.x));
    const newY = Math.max(10, Math.min(rect.height - 200, e.clientY - rect.top - dragOffset.y));

    setItems(items.map(i => i.id === activeDragId ? { ...i, x: newX, y: newY } : i));
  };

  const handleMouseUp = () => {
    setActiveDragId(null);
  };

  // Rotate item
  const handleRotateItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playClick();
    setItems(items.map(i => i.id === id ? { ...i, rotation: (i.rotation + 45) % 360 } : i));
  };

  // Flip item
  const handleFlipItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playCardFlip();
    setItems(items.map(i => i.id === id ? { ...i, isFlipped: !i.isFlipped } : i));
  };

  // Delete item
  const handleDeleteItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playClick();
    setItems(items.filter(i => i.id !== id));
  };

  // Update note text
  const handleUpdateNoteText = (id: string, text: string) => {
    setItems(items.map(i => i.id === id ? { ...i, noteText: text } : i));
  };

  // Export table as PNG
  const handleExportPNG = async () => {
    if (!canvasRef.current) return;
    soundEngine.playClick();
    try {
      const dataUrl = await toPng(canvasRef.current, { quality: 0.95, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `psytarot-sandbox-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export error', err);
    }
  };

  const bgClasses = {
    dark: 'table-felt-dark',
    emerald: 'table-felt-emerald',
    velvet: 'table-felt-velvet',
    space: 'table-space',
  }[tableBackground];

  return (
    <div className="flex flex-col gap-6">
      {/* Top Toolbar */}
      <div className="glass-panel p-4 rounded-3xl flex flex-wrap items-center justify-between gap-4 border border-tarot-gold/20 shadow-xl">
        {/* Draw Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleDrawRandomCard(false)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-glow-gold transition-all"
          >
            <Shuffle className="w-4 h-4" />
            Тянуть карту (Лицом)
          </button>

          <button
            onClick={() => handleDrawRandomCard(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-purple-900/40 hover:bg-purple-900/60 text-purple-200 border border-purple-500/30 text-xs font-semibold transition-all"
          >
            <Layers className="w-4 h-4" />
            Тянуть вслепую (Рубашкой)
          </button>

          <button
            onClick={handleAddStickyNote}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 border border-yellow-500/30 text-xs font-semibold transition-all"
          >
            <StickyNote className="w-4 h-4" />
            + Заметка-стикер
          </button>
        </div>

        {/* Cloth & Action Options */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10 text-xs">
            <span className="text-slate-400 px-1 text-[11px]">Сукно:</span>
            <button
              onClick={() => setTableBackground('dark')}
              className={`px-2 py-0.5 rounded-lg text-xs ${tableBackground === 'dark' ? 'bg-tarot-gold/30 text-amber-200' : 'text-slate-400'}`}
            >
              Тёмный
            </button>
            <button
              onClick={() => setTableBackground('emerald')}
              className={`px-2 py-0.5 rounded-lg text-xs ${tableBackground === 'emerald' ? 'bg-emerald-500/30 text-emerald-200' : 'text-slate-400'}`}
            >
              Изумруд
            </button>
            <button
              onClick={() => setTableBackground('velvet')}
              className={`px-2 py-0.5 rounded-lg text-xs ${tableBackground === 'velvet' ? 'bg-pink-500/30 text-pink-200' : 'text-slate-400'}`}
            >
              Бархат
            </button>
            <button
              onClick={() => setTableBackground('space')}
              className={`px-2 py-0.5 rounded-lg text-xs ${tableBackground === 'space' ? 'bg-purple-500/30 text-purple-200' : 'text-slate-400'}`}
            >
              Космос
            </button>
          </div>

          <button
            onClick={handleExportPNG}
            className="p-2 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-white/10 transition-all"
            title="Сохранить снимок стола"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              soundEngine.playClick();
              setItems([]);
            }}
            className="p-2 rounded-2xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30 transition-all"
            title="Очистить стол"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Virtual Felt Table (3 cols) */}
        <div
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className={`lg:col-span-3 relative min-h-[680px] h-[720px] rounded-3xl border border-tarot-gold/30 shadow-2xl overflow-hidden cursor-crosshair select-none ${bgClasses}`}
        >
          {items.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 pointer-events-none">
              <div className="p-4 rounded-full bg-tarot-gold/10 border border-tarot-gold/30 text-tarot-gold mb-3 animate-pulse">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-lg font-bold text-amber-200">
                Свободный МАК-стол готов к работе
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                Выбирайте карты из боковой панели справа или нажимайте «Тянуть карту», чтобы свободно выкладывать, вращать и соединять их со стикерами.
              </p>
            </div>
          )}

          {/* Draggable Sandbox Items */}
          {items.map((item) => (
            <div
              key={item.id}
              onMouseDown={(e) => handleMouseDown(item.id, e)}
              className="absolute cursor-grab active:cursor-grabbing group transition-shadow"
              style={{
                left: item.x,
                top: item.y,
                zIndex: item.zIndex,
                transform: `rotate(${item.rotation}deg)`,
              }}
            >
              {/* Item Floating Actions on Hover */}
              <div className="absolute -top-9 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 px-2 py-1 rounded-xl border border-white/20 flex items-center gap-1.5 shadow-xl z-50">
                <button
                  onClick={(e) => handleRotateItem(item.id, e)}
                  className="p-1 rounded hover:bg-slate-700 text-slate-300 hover:text-amber-200"
                  title="Повернуть на 45°"
                >
                  <RotateCw className="w-3 h-3" />
                </button>

                {item.type !== 'sticky_note' && (
                  <>
                    <button
                      onClick={(e) => handleFlipItem(item.id, e)}
                      className="p-1 rounded hover:bg-slate-700 text-slate-300 hover:text-amber-200"
                      title="Перевернуть карту"
                    >
                      <Layers className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (item.cardData) setInspectedCard(item.cardData);
                      }}
                      className="p-1 rounded hover:bg-slate-700 text-slate-300 hover:text-amber-200"
                      title="Анализ карты"
                    >
                      <Eye className="w-3 h-3" />
                    </button>
                  </>
                )}

                <button
                  onClick={(e) => handleDeleteItem(item.id, e)}
                  className="p-1 rounded hover:bg-rose-900 text-rose-300"
                  title="Удалить"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>

              {/* RENDER TAROT / MAC CARD */}
              {item.type !== 'sticky_note' && item.cardData && (
                <TarotCard
                  card={item.cardData}
                  isFlipped={item.isFlipped}
                  isReversed={item.isReversed}
                  size="md"
                  interactive={false}
                />
              )}

              {/* RENDER STICKY NOTE */}
              {item.type === 'sticky_note' && (
                <div
                  className="w-48 h-44 p-3 rounded-xl shadow-2xl flex flex-col justify-between border border-black/20 text-slate-950 font-sans"
                  style={{ backgroundColor: item.noteColor || '#fef08a' }}
                >
                  <div className="flex items-center justify-between border-b border-black/10 pb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black/60">
                      Инсайт / Заметка
                    </span>
                    <StickyNote className="w-3 h-3 text-black/40" />
                  </div>
                  <textarea
                    value={item.noteText}
                    onChange={(e) => handleUpdateNoteText(item.id, e.target.value)}
                    className="w-full h-full my-1 bg-transparent text-xs text-slate-900 focus:outline-none resize-none placeholder:text-black/40"
                    placeholder="Напишите мысль..."
                  />
                  <div className="text-[9px] text-black/40 text-right">
                    PsyTarot Note
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Side Card Drawer / Quick Spawner (1 col) */}
        <div className="glass-panel p-4 rounded-3xl border border-tarot-gold/20 flex flex-col h-[720px]">
          {/* Deck Switcher Tabs */}
          <div className="flex bg-slate-900/80 p-1 rounded-2xl border border-white/10 text-xs mb-3">
            <button
              onClick={() => { soundEngine.playClick(); setSelectedDeckTab('mac'); }}
              className={`flex-1 py-1.5 rounded-xl font-medium transition-all ${
                selectedDeckTab === 'mac' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'text-slate-400'
              }`}
            >
              МАК
            </button>
            <button
              onClick={() => { soundEngine.playClick(); setSelectedDeckTab('tarot_majors'); }}
              className={`flex-1 py-1.5 rounded-xl font-medium transition-all ${
                selectedDeckTab === 'tarot_majors' ? 'bg-tarot-gold/20 text-tarot-gold border border-tarot-gold/30' : 'text-slate-400'
              }`}
            >
              Арканы
            </button>
            <button
              onClick={() => { soundEngine.playClick(); setSelectedDeckTab('tarot_minors'); }}
              className={`flex-1 py-1.5 rounded-xl font-medium transition-all ${
                selectedDeckTab === 'tarot_minors' ? 'bg-tarot-gold/20 text-tarot-gold border border-tarot-gold/30' : 'text-slate-400'
              }`}
            >
              Младшие
            </button>
          </div>

          <p className="text-[11px] text-slate-400 mb-2 px-1">
            Кликните на карту, чтобы положить на стол:
          </p>

          {/* Cards List to Pick From */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-2">
            {(selectedDeckTab === 'mac'
              ? MAC_DECK
              : selectedDeckTab === 'tarot_majors'
              ? TAROT_DECK.filter(c => c.type === 'major')
              : TAROT_DECK.filter(c => c.type === 'minor')
            ).map((card) => (
              <div
                key={card.id}
                onClick={() => handleAddCardToTable(card)}
                className="p-2.5 rounded-2xl bg-slate-900/60 hover:bg-slate-800/90 border border-white/5 hover:border-tarot-gold/40 flex items-center justify-between cursor-pointer transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base">{card.visual.symbol}</span>
                  <div>
                    <h5 className="text-xs font-serif font-semibold text-slate-200 group-hover:text-amber-200 transition-colors line-clamp-1">
                      {'name' in card ? card.name : card.title}
                    </h5>
                    <span className="text-[10px] text-slate-400">
                      {'archetype' in card ? card.archetype : (card as MACCardData).categoryLabel}
                    </span>
                  </div>
                </div>

                <div className="p-1 rounded-lg bg-tarot-gold/10 text-tarot-gold opacity-0 group-hover:opacity-100 transition-opacity">
                  <Plus className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Card Inspection Modal */}
      <CardModal
        card={inspectedCard}
        isOpen={!!inspectedCard}
        onClose={() => setInspectedCard(null)}
      />
    </div>
  );
};
