import React, { useState, useEffect } from 'react';
import { soundEngine, AUDIO_TRACKS, TrackId } from '../utils/audioSynth';
import { Volume2, VolumeX, Music, Play, Pause, Sliders } from 'lucide-react';

export const SoundControls: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(soundEngine.getIsPlaying());
  const [currentTrackId, setCurrentTrackId] = useState(soundEngine.getCurrentTrackId());
  const [isMuted, setIsMuted] = useState(soundEngine.getIsMuted());
  const [volume, setVolume] = useState(soundEngine.getVolume());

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

  const handleToggleMute = () => {
    soundEngine.playClick();
    soundEngine.setMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    soundEngine.setVolume(val);
  };

  const activeTrack = AUDIO_TRACKS.find(t => t.id === currentTrackId) || AUDIO_TRACKS[0];

  return (
    <div className="relative">
      <div className="flex items-center gap-2 bg-slate-950/90 p-1.5 rounded-2xl border border-tarot-gold/40 shadow-glow-gold">
        {/* Play/Pause Button */}
        <button
          onClick={handleTogglePlay}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
            isPlaying
              ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-glow-gold'
              : 'bg-tarot-gold/20 hover:bg-tarot-gold/30 text-amber-200 border border-tarot-gold/40'
          }`}
          title={isPlaying ? 'Пауза' : 'Включить медитативную музыку'}
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-sans">Играет</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-tarot-gold fill-current" />
              <span className="font-sans text-xs">Музыка</span>
            </>
          )}
        </button>

        {/* Dropdown Options Trigger */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          title="Выбрать аудио-трек"
        >
          <Sliders className="w-4 h-4 text-tarot-gold" />
        </button>

        {/* Mute Button */}
        <button
          onClick={handleToggleMute}
          className={`p-1.5 rounded-xl text-xs transition-colors ${
            isMuted ? 'text-rose-400 bg-rose-950/40' : 'text-slate-300 hover:text-white'
          }`}
          title={isMuted ? 'Включить звук' : 'Выключить звук'}
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 top-14 z-50 w-72 p-4 rounded-3xl glass-modal border border-tarot-gold/40 shadow-2xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div>
              <span className="font-serif text-sm font-bold text-amber-200 flex items-center gap-1.5">
                <Music className="w-4 h-4 text-tarot-gold" />
                Студийная Атмосфера
              </span>
              <p className="text-[10px] text-purple-300/80">Медитативные треки в высоком качестве</p>
            </div>
            {isPlaying && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold animate-pulse">
                Играет
              </span>
            )}
          </div>

          {/* Volume Slider */}
          <div className="space-y-1 bg-black/40 p-2.5 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="text-[11px]">Громкость</span>
              <span className="font-mono text-tarot-gold text-xs">{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={handleVolumeChange}
              className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          {/* Track List */}
          <div className="space-y-1.5">
            {AUDIO_TRACKS.map(track => {
              const isSelected = currentTrackId === track.id && isPlaying;
              return (
                <button
                  key={track.id}
                  onClick={() => handleSelectTrack(track.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-2xl text-xs transition-all text-left ${
                    isSelected
                      ? 'bg-tarot-gold/20 text-amber-200 border border-tarot-gold/40 shadow-sm font-semibold'
                      : 'hover:bg-slate-800/80 text-slate-300 bg-slate-900/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{track.icon}</span>
                    <div>
                      <div className="font-serif font-bold text-slate-200">{track.title}</div>
                      <div className="text-[10px] text-slate-400 font-sans">{track.subtitle}</div>
                    </div>
                  </div>
                  {isSelected && <span className="text-tarot-gold text-xs">●</span>}
                </button>
              );
            })}
          </div>

          {isPlaying && (
            <button
              onClick={() => soundEngine.stopMusic()}
              className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-rose-300 border border-rose-500/20 text-xs font-medium transition-colors"
            >
              Остановить музыку
            </button>
          )}
        </div>
      )}
    </div>
  );
};
