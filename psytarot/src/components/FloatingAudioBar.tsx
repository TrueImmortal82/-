import React, { useState, useEffect } from 'react';
import { soundEngine, AUDIO_TRACKS, TrackId } from '../utils/audioSynth';
import { Play, Pause, Volume2, VolumeX, Music, X, Sparkles, Waves, CloudRain } from 'lucide-react';

export const FloatingAudioBar: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(soundEngine.getIsPlaying());
  const [currentTrackId, setCurrentTrackId] = useState(soundEngine.getCurrentTrackId());
  const [isMuted, setIsMuted] = useState(soundEngine.getIsMuted());
  const [volume, setVolume] = useState(soundEngine.getVolume());
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    return soundEngine.subscribe(() => {
      setIsPlaying(soundEngine.getIsPlaying());
      setCurrentTrackId(soundEngine.getCurrentTrackId());
      setIsMuted(soundEngine.getIsMuted());
      setVolume(soundEngine.getVolume());
    });
  }, []);

  const handleTogglePlay = () => {
    soundEngine.playClick();
    soundEngine.togglePlay();
  };

  const handleSelectTrack = (trackId: TrackId) => {
    soundEngine.playClick();
    soundEngine.playTrack(trackId);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    soundEngine.setVolume(val);
  };

  const activeTrack = AUDIO_TRACKS.find(t => t.id === currentTrackId) || AUDIO_TRACKS[0];

  if (isMinimized) {
    return (
      <button
        onClick={() => { soundEngine.playClick(); setIsMinimized(false); }}
        className="fixed bottom-5 right-5 z-40 p-3.5 rounded-full glass-modal border border-tarot-gold/50 shadow-glow-gold text-amber-200 hover:scale-110 transition-transform flex items-center gap-2"
        title="Развернуть студийный плеер"
      >
        <Music className={`w-5 h-5 text-tarot-gold ${isPlaying ? 'animate-pulse' : ''}`} />
        <span className="text-xs font-serif font-bold hidden sm:inline">
          {isPlaying ? 'Играет музыка' : 'Включить музыку'}
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-11/12 max-w-2xl glass-modal p-3 sm:p-4 rounded-3xl border border-tarot-gold/40 shadow-2xl backdrop-blur-2xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-fadeIn">
      {/* Left: Play/Pause Button & Track Info */}
      <div className="flex items-center gap-3 w-full sm:w-auto">
        <button
          onClick={handleTogglePlay}
          className={`p-3 rounded-2xl transition-all shadow-glow-gold flex items-center justify-center cursor-pointer ${
            isPlaying
              ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 scale-105'
              : 'bg-tarot-gold/20 hover:bg-tarot-gold/30 text-amber-200 border border-tarot-gold/40'
          }`}
          title={isPlaying ? 'Пауза' : 'Включить медитативную музыку'}
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-5 h-5 fill-current text-tarot-gold ml-0.5" />
          )}
        </button>

        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="font-serif text-xs font-bold text-amber-200">
              {activeTrack.icon} {isPlaying ? activeTrack.title : 'Включить атмосферную музыку'}
            </span>
            {isPlaying && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            )}
          </div>
          <span className="text-[10px] text-purple-300/80 font-sans line-clamp-1">
            {activeTrack.subtitle}
          </span>
        </div>
      </div>

      {/* Center: Track Switcher Buttons */}
      <div className="flex items-center gap-1.5 bg-black/50 p-1.5 rounded-2xl border border-white/10 text-xs">
        {AUDIO_TRACKS.map(track => {
          const isSelected = currentTrackId === track.id && isPlaying;
          return (
            <button
              key={track.id}
              onClick={() => handleSelectTrack(track.id)}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 text-[11px] font-medium ${
                isSelected
                  ? 'bg-tarot-gold/30 text-amber-200 font-bold border border-tarot-gold/40 shadow-sm'
                  : 'text-slate-400 hover:text-white bg-slate-900/40'
              }`}
              title={track.subtitle}
            >
              <span>{track.icon}</span>
              <span className="hidden sm:inline">
                {track.id === 'meditation' ? 'Дзен' : track.id === 'celestial' ? 'Астрал' : track.id === 'harp_synth' ? 'Арфа' : 'Тета'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right: Volume Slider & Close */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 bg-black/40 px-2.5 py-1 rounded-2xl border border-white/5">
          <button
            onClick={() => soundEngine.setMuted(!isMuted)}
            className="text-slate-400 hover:text-white cursor-pointer"
            title={isMuted ? 'Включить звук' : 'Без звука'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={handleVolumeChange}
            className="w-16 sm:w-20 accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
          />
        </div>

        <button
          onClick={() => setIsMinimized(true)}
          className="p-1 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
          title="Свернуть плеер"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
