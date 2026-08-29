import React, { useState } from 'react';
import { TarotCardData, MACCardData } from '../types/tarot';
import {
  Sparkles, Moon, Sun, Flame, Droplets, Wind, Shield, Compass, Heart, Zap, Globe,
  BookOpen, Book, Key, RefreshCw, Anchor, Award, Bell, Clock, Cloud, CloudRain, Coffee,
  Coins, Crown, Eye, EyeOff, FastForward, Feather, Footprints, Gift, Hammer, HeartCrack,
  HeartHandshake, HelpCircle, Home, Lock, Navigation, Package, PenTool, Scale, Search,
  ShieldAlert, ShieldCheck, Ship, Smile, Sparkle, Star, Sunrise, Swords, UserCheck, Users
} from 'lucide-react';

interface TarotCardProps {
  card?: TarotCardData | MACCardData;
  isFlipped?: boolean;
  isReversed?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showShadowBadge?: boolean;
  interactive?: boolean;
  onClick?: () => void;
  onDoubleClick?: () => void;
  className?: string;
}

export const TarotCard: React.FC<TarotCardProps> = ({
  card,
  isFlipped = true,
  isReversed = false,
  size = 'md',
  showShadowBadge = true,
  interactive = true,
  onClick,
  onDoubleClick,
  className = '',
}) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0, glareX: 50, glareY: 50 });

  const sizeClasses = {
    sm: 'w-24 h-40 text-[10px]',
    md: 'w-48 h-72 text-xs',
    lg: 'w-60 h-96 text-sm',
    xl: 'w-72 h-[450px] text-base',
  }[size];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -12;
    const rotateY = ((x - centerX) / centerX) * 12;

    setTilt({
      x: rotateX,
      y: rotateY,
      glareX: (x / rect.width) * 100,
      glareY: (y / rect.height) * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0, glareX: 50, glareY: 50 });
  };

  const isTarot = card && 'suit' in card;
  const isMAC = card && 'category' in card;

  // Complete Icon mapping for all 78 Tarot & MAC cards
  const renderIcon = (iconName: string, sizeClass = 'w-6 h-6') => {
    switch (iconName) {
      case 'Moon': return <Moon className={sizeClass} />;
      case 'Sun': return <Sun className={sizeClass} />;
      case 'Flame': return <Flame className={sizeClass} />;
      case 'Droplets': return <Droplets className={sizeClass} />;
      case 'Wind': return <Wind className={sizeClass} />;
      case 'Shield': return <Shield className={sizeClass} />;
      case 'ShieldAlert': return <ShieldAlert className={sizeClass} />;
      case 'ShieldCheck': return <ShieldCheck className={sizeClass} />;
      case 'Compass': return <Compass className={sizeClass} />;
      case 'Heart': return <Heart className={sizeClass} />;
      case 'HeartCrack': return <HeartCrack className={sizeClass} />;
      case 'HeartHandshake': return <HeartHandshake className={sizeClass} />;
      case 'Zap': return <Zap className={sizeClass} />;
      case 'Globe': return <Globe className={sizeClass} />;
      case 'BookOpen': case 'Book': return <BookOpen className={sizeClass} />;
      case 'Key': return <Key className={sizeClass} />;
      case 'Lock': return <Lock className={sizeClass} />;
      case 'RefreshCw': return <RefreshCw className={sizeClass} />;
      case 'Swords': return <Swords className={sizeClass} />;
      case 'Coins': return <Coins className={sizeClass} />;
      case 'Crown': return <Crown className={sizeClass} />;
      case 'Scale': return <Scale className={sizeClass} />;
      case 'Anchor': return <Anchor className={sizeClass} />;
      case 'Ship': return <Ship className={sizeClass} />;
      case 'Home': return <Home className={sizeClass} />;
      case 'Eye': return <Eye className={sizeClass} />;
      case 'EyeOff': return <EyeOff className={sizeClass} />;
      case 'Clock': return <Clock className={sizeClass} />;
      case 'Cloud': return <Cloud className={sizeClass} />;
      case 'CloudRain': return <CloudRain className={sizeClass} />;
      case 'Coffee': return <Coffee className={sizeClass} />;
      case 'Award': return <Award className={sizeClass} />;
      case 'Bell': return <Bell className={sizeClass} />;
      case 'FastForward': return <FastForward className={sizeClass} />;
      case 'Feather': return <Feather className={sizeClass} />;
      case 'Footprints': return <Footprints className={sizeClass} />;
      case 'Gift': return <Gift className={sizeClass} />;
      case 'Hammer': return <Hammer className={sizeClass} />;
      case 'Navigation': return <Navigation className={sizeClass} />;
      case 'Package': return <Package className={sizeClass} />;
      case 'PenTool': return <PenTool className={sizeClass} />;
      case 'Search': return <Search className={sizeClass} />;
      case 'Smile': return <Smile className={sizeClass} />;
      case 'Star': case 'Sparkle': return <Star className={sizeClass} />;
      case 'Sunrise': return <Sunrise className={sizeClass} />;
      case 'UserCheck': return <UserCheck className={sizeClass} />;
      case 'Users': return <Users className={sizeClass} />;
      case 'HelpCircle': return <HelpCircle className={sizeClass} />;
      default: return <Sparkles className={sizeClass} />;
    }
  };

  return (
    <div
      className={`perspective-1000 select-none ${interactive ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className={`relative ${sizeClasses} rounded-2xl transition-all duration-300 transform-style-3d shadow-card-3d ${
          interactive ? 'hover:shadow-card-hover' : ''
        }`}
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) ${
            isFlipped ? (isReversed ? 'rotateZ(180deg)' : '') : 'rotateY(180deg)'
          }`,
        }}
      >
        {/* ========================================== */}
        {/* FRONT OF THE CARD (ЛИЦЕВАЯ СТОРОНА) */}
        {/* ========================================== */}
        <div
          className={`absolute inset-0 w-full h-full rounded-2xl overflow-hidden backface-hidden border border-tarot-gold/40 bg-gradient-to-b ${
            card?.visual.gradient || 'from-purple-900/60 via-slate-900/90 to-black'
          } p-3 flex flex-col justify-between text-slate-100 backdrop-blur-md`}
        >
          {/* Holographic Shimmer Glare Overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-40 transition-opacity duration-200"
            style={{
              background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(234, 179, 8, 0.45) 0%, rgba(192, 132, 252, 0.25) 35%, transparent 70%)`,
            }}
          />

          {/* Decorative Corner Filigrees */}
          <div className="absolute top-1 left-1 text-tarot-gold/50 text-[10px] pointer-events-none">✦</div>
          <div className="absolute top-1 right-1 text-tarot-gold/50 text-[10px] pointer-events-none">✦</div>
          <div className="absolute bottom-1 left-1 text-tarot-gold/50 text-[10px] pointer-events-none">✦</div>
          <div className="absolute bottom-1 right-1 text-tarot-gold/50 text-[10px] pointer-events-none">✦</div>

          {/* Card Header */}
          <div className="relative z-10 flex items-start justify-between border-b border-tarot-gold/30 pb-1.5">
            <div className="flex flex-col">
              <span className="font-sans font-bold text-amber-200 tracking-wide text-xs sm:text-sm line-clamp-1">
                {card && ('name' in card ? card.name : card.title) || 'Аркан'}
              </span>
              <span className="text-[10px] text-amber-300/80 font-sans font-medium line-clamp-1">
                {isTarot && (card as TarotCardData).englishName}
                {isMAC && (card as MACCardData).categoryLabel}
              </span>
            </div>
            <div className="flex items-center gap-1 bg-black/60 px-1.5 py-0.5 rounded-full border border-tarot-gold/40">
              <span className="text-xs">{card?.visual.symbol || '🔮'}</span>
            </div>
          </div>

          {/* Central Artwork Frame */}
          <div className="relative z-10 my-auto flex flex-col items-center justify-center p-2.5 rounded-xl bg-black/40 border border-white/15 shadow-inner group">
            {/* Glowing Aura */}
            <div
              className="absolute w-20 h-20 rounded-full blur-xl opacity-60 animate-pulse-glow"
              style={{ backgroundColor: card?.visual.accentColor || '#a855f7' }}
            />

            {/* Central Symbolic Icon / Art */}
            <div className="relative z-10 p-3 rounded-full bg-gradient-to-tr from-slate-900 to-slate-800 border border-tarot-gold/50 shadow-lg text-amber-300 mb-1.5">
              {renderIcon(card?.visual.iconName || 'Sparkles', size === 'sm' ? 'w-4 h-4' : 'w-7 h-7')}
            </div>

            {/* Archetype / Metaphor Tag */}
            <div className="relative z-10 text-center px-1">
              <p className="font-sans text-[11px] font-bold text-amber-100 leading-snug line-clamp-2">
                {isTarot ? (card as TarotCardData).archetype : (card as MACCardData).title}
              </p>
              {size !== 'sm' && (
                <p className="text-[10px] text-slate-300 font-sans mt-1 line-clamp-2 font-normal">
                  {card?.visual.artDetail}
                </p>
              )}
            </div>
          </div>

          {/* Card Footer / Keywords */}
          <div className="relative z-10 pt-1.5 border-t border-tarot-gold/30 flex flex-col gap-1">
            {isTarot && size !== 'sm' && (
              <div className="flex flex-wrap gap-1 justify-center">
                {(card as TarotCardData).keywords.slice(0, size === 'md' ? 2 : 3).map((kw, i) => (
                  <span
                    key={i}
                    className="bg-black/60 text-amber-200 text-[10px] font-medium px-2 py-0.5 rounded border border-white/10"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            )}

            {isMAC && size !== 'sm' && (
              <div className="text-center text-[10px] text-emerald-300 font-sans font-medium line-clamp-1">
                {(card as MACCardData).coachingQuestion}
              </div>
            )}

            {/* Shadow Reversal Badge */}
            {isReversed && showShadowBadge && (
              <div className="bg-rose-950/80 border border-rose-500/50 text-rose-200 text-[9px] font-bold py-0.5 px-2 rounded-full text-center tracking-wider">
                ⚡ ТЕНЕВОЙ АСПЕКТ
              </div>
            )}
          </div>
        </div>

        {/* ========================================== */}
        {/* BACK OF THE CARD (РУБАШКА КАРТЫ) */}
        {/* ========================================== */}
        <div
          className="absolute inset-0 w-full h-full rounded-2xl overflow-hidden backface-hidden rotate-y-180 border-2 border-tarot-gold/40 bg-gradient-to-br from-[#1b1538] via-[#0e0921] to-[#070510] p-3 flex flex-col items-center justify-between shadow-2xl"
        >
          {/* Ornate Frame Border */}
          <div className="w-full h-full border border-tarot-gold/30 rounded-xl p-2 flex flex-col items-center justify-between relative bg-black/20">
            <div className="flex justify-between w-full text-tarot-gold/60 text-xs">
              <span>✦</span>
              <span>●</span>
              <span>✦</span>
            </div>

            {/* Sacred Geometry Mystic Mandala */}
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-tarot-gold/40 animate-[spin_20s_linear_infinite]" />
              <div className="absolute inset-2 rounded-full border border-dashed border-purple-400/40 animate-[spin_15s_linear_infinite_reverse]" />
              <div className="absolute inset-4 rounded-full border border-tarot-gold/50" />
              <div className="relative z-10 text-tarot-gold/80 text-lg">
                🔮
              </div>
            </div>

            <div className="flex flex-col items-center">
              <span className="font-sans text-[10px] tracking-widest text-tarot-gold font-bold uppercase">
                PsyTarot
              </span>
              <span className="text-[8px] text-purple-300/60 font-sans tracking-wider">
                STUDIO • 2026
              </span>
            </div>

            <div className="flex justify-between w-full text-tarot-gold/60 text-xs">
              <span>✦</span>
              <span>●</span>
              <span>✦</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
