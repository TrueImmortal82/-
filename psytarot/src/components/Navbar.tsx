import React from 'react';
import { Sparkles, Compass, Layers, BookOpen, BookMarked } from 'lucide-react';
import { SoundControls } from './SoundControls';
import { soundEngine } from '../utils/audioSynth';

interface NavbarProps {
  activeTab: 'spreads' | 'sandbox' | 'gallery' | 'journal';
  setActiveTab: (tab: 'spreads' | 'sandbox' | 'gallery' | 'journal') => void;
  journalCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  journalCount,
}) => {
  const navItems = [
    { id: 'spreads', label: 'Расклады', icon: Compass },
    { id: 'sandbox', label: 'МАК-Песочница', icon: Layers },
    { id: 'journal', label: 'Дневник', icon: BookMarked, badge: journalCount },
    { id: 'gallery', label: 'Галерея Карт', icon: BookOpen },
  ];

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-tarot-gold/20 shadow-2xl backdrop-blur-xl font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div
          onClick={() => {
            soundEngine.playClick();
            setActiveTab('spreads');
          }}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="relative p-2.5 rounded-2xl bg-gradient-to-tr from-amber-500/20 via-purple-600/30 to-indigo-900/40 border border-tarot-gold/50 shadow-glow-gold group-hover:scale-105 transition-transform">
            <Sparkles className="w-6 h-6 text-tarot-gold animate-pulse" />
          </div>
          <div>
            <span className="font-sans text-lg sm:text-xl font-extrabold bg-gradient-to-r from-amber-200 via-amber-300 to-purple-200 bg-clip-text text-transparent tracking-wide">
              PsyTarot Studio
            </span>
            <span className="block text-[10px] text-purple-200 font-sans tracking-wider uppercase font-semibold">
              Психологическое Таро & МАК
            </span>
          </div>
        </div>

        {/* Center Nav Tabs */}
        <nav className="hidden md:flex items-center gap-1.5 bg-slate-900/80 p-1.5 rounded-2xl border border-white/10">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab(item.id as any);
                }}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-tarot-gold/20 text-amber-200 border border-tarot-gold/40 shadow-glow-gold'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-tarot-gold text-slate-950 text-[10px] font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          <SoundControls />
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden flex items-center justify-around bg-slate-950/95 border-t border-white/10 py-2 px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                soundEngine.playClick();
                setActiveTab(item.id as any);
              }}
              className={`flex flex-col items-center gap-1 p-1.5 rounded-xl text-[10px] font-bold transition-all ${
                isActive ? 'text-amber-200' : 'text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
