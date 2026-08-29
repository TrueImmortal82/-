import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types/profile';
import { ReadingRecord } from '../types/tarot';
import { computeProfileStats } from '../data/profileStorage';
import { soundEngine } from '../utils/audioSynth';
import { exportReadingToPDF } from '../utils/pdfExport';
import {
  User, Shield, Sparkles, Flame, Droplets, Wind, Globe, Save, Award,
  BookOpen, Calendar, Check, Sliders, RefreshCw, FileText, ChevronRight,
  Plus, Trash2, Users, CheckCircle2, AlertCircle
} from 'lucide-react';

interface ProfileViewProps {
  activeProfile: UserProfile;
  allProfiles: UserProfile[];
  records: ReadingRecord[];
  onSelectProfile: (id: string) => void;
  onCreateProfile: (name: string, role: string, avatar: string) => void;
  onDeleteProfile: (id: string) => void;
  onUpdateProfile: (updated: UserProfile) => void;
  onNavigateToJournal: () => void;
}

const AVATAR_OPTIONS = ['🔮', '🧙‍♂️', '🌸', '💼', '🌿', '🦉', '👑', '🌊', '⚡', '🛡️', '🌙', '☀️', '🗝️', '🕊️', '🧘'];

const ARCHETYPE_SUGGESTIONS = [
  'Маг / Творец Своей Реальности',
  'Искатель Внутренней Истины',
  'Верховная Жрица / Хранительница Интуиции',
  'Мудрец / Интегратор Тени',
  'Императрица / Созидатель и Наставник',
  'Герой на Пути Трансформации',
  'Клиент: Запрос по Отношениям',
  'Клиент: Бизнес, Карьера и Финансы',
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  activeProfile,
  allProfiles,
  records,
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
  onUpdateProfile,
  onNavigateToJournal,
}) => {
  const [formData, setFormData] = useState<UserProfile>(activeProfile);
  const [isSaved, setIsSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'stats' | 'settings'>('profile');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileRole, setNewProfileRole] = useState(ARCHETYPE_SUGGESTIONS[0]);
  const [newProfileAvatar, setNewProfileAvatar] = useState('🔮');

  // Keep form in sync when active profile changes
  useEffect(() => {
    setFormData(activeProfile);
  }, [activeProfile]);

  const stats = computeProfileStats(records, activeProfile.id);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playClick();
    onUpdateProfile(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  const handleAvatarSelect = (emoji: string) => {
    soundEngine.playClick();
    setFormData({ ...formData, avatarIcon: emoji });
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;
    soundEngine.playInsightChime();
    onCreateProfile(newProfileName, newProfileRole, newProfileAvatar);
    setNewProfileName('');
    setShowCreateModal(false);
  };

  const handleDeleteCurrent = () => {
    if (allProfiles.length <= 1) {
      alert('Нельзя удалить единственный профиль. Создайте новый перед удалением.');
      return;
    }

    if (window.confirm(`Вы уверены, что хотите удалить профиль «${activeProfile.name}»?`)) {
      soundEngine.playClick();
      onDeleteProfile(activeProfile.id);
    }
  };

  const handleExportLatestPDF = async () => {
    if (records.length === 0) return;
    soundEngine.playClick();
    await exportReadingToPDF(records[0], formData.name);
  };

  return (
    <div className="flex flex-col gap-6 font-sans max-w-5xl mx-auto animate-fadeIn">
      {/* 1. MULTI-PROFILE SELECTOR BAR */}
      <div className="p-4 sm:p-5 rounded-3xl glass-panel border border-tarot-gold/30 shadow-xl flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-tarot-gold" />
            <h3 className="text-sm font-bold text-amber-200 uppercase tracking-wider">
              Профили Пользователей / Клиентов ({allProfiles.length})
            </h3>
          </div>

          <button
            onClick={() => { soundEngine.playClick(); setShowCreateModal(true); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-glow-gold transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Добавить Профиль
          </button>
        </div>

        {/* Profiles Pill List */}
        <div className="flex flex-wrap gap-2.5 pt-1">
          {allProfiles.map((p) => {
            const isActive = p.id === activeProfile.id;

            return (
              <button
                key={p.id}
                onClick={() => {
                  if (!isActive) {
                    soundEngine.playClick();
                    onSelectProfile(p.id);
                  }
                }}
                className={`flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border transition-all cursor-pointer text-left ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-500/25 via-purple-950/60 to-black border-tarot-gold shadow-glow-gold scale-[1.02]'
                    : 'bg-slate-900/80 hover:bg-slate-800 border-white/10 hover:border-tarot-gold/40'
                }`}
              >
                <span className="text-2xl">{p.avatarIcon}</span>
                <div>
                  <div className={`text-xs font-bold ${isActive ? 'text-amber-200' : 'text-slate-200'}`}>
                    {p.name}
                  </div>
                  <div className="text-[10px] text-purple-300 truncate max-w-[140px]">
                    {p.archetypeRole.split('/')[0]}
                  </div>
                </div>
                {isActive && (
                  <CheckCircle2 className="w-4 h-4 text-tarot-gold ml-1 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. TOP ACTIVE PROFILE HERO CARD */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-tarot-gold/30 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center md:items-start gap-6">
        {/* Glowing Ambient Backdrop */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-tarot-gold/10 rounded-full blur-3xl pointer-events-none" />

        {/* Avatar Display */}
        <div className="relative shrink-0 flex flex-col items-center">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr from-purple-900 via-slate-900 to-amber-600/30 border-2 border-tarot-gold/50 shadow-glow-gold flex items-center justify-center text-5xl select-none">
            {formData.avatarIcon}
          </div>
          <span className="mt-2 text-[11px] font-bold text-tarot-gold px-2.5 py-0.5 rounded-full bg-black/60 border border-tarot-gold/30">
            Активный Профиль
          </span>
        </div>

        {/* User Info & Quick Stats */}
        <div className="flex-1 text-center md:text-left space-y-2">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-amber-200">
              {formData.name}
            </h1>
            <span className="px-3 py-1 rounded-full bg-purple-950/80 border border-purple-500/30 text-purple-200 text-xs font-semibold">
              {formData.archetypeRole}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            {formData.personalGoal}
          </p>

          {/* Quick Metrics Bar */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/60 border border-white/10 text-xs">
              <BookOpen className="w-4 h-4 text-tarot-gold" />
              <span className="font-bold text-amber-200">{stats.totalReadings}</span>
              <span className="text-slate-400">раскладов</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/60 border border-white/10 text-xs">
              <Sparkles className="w-4 h-4 text-sky-400" />
              <span className="text-slate-400">Стихия:</span>
              <span className="font-bold text-slate-200">{stats.dominantElement.split(' ')[0]}</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/60 border border-white/10 text-xs">
              <Shield className="w-4 h-4 text-rose-400" />
              <span className="text-slate-400">Теневые уроки:</span>
              <span className="font-bold text-rose-300">{stats.shadowRatio}%</span>
            </div>
          </div>
        </div>

        {/* Quick Actions & Delete */}
        <div className="shrink-0 flex flex-col gap-2 w-full md:w-auto">
          <button
            onClick={onNavigateToJournal}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-glow-gold transition-all cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            Дневник ({records.length})
          </button>

          {records.length > 0 && (
            <button
              onClick={handleExportLatestPDF}
              className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-white/15 text-xs font-semibold transition-all cursor-pointer"
              title="Скачать PDF последнего расклада"
            >
              <FileText className="w-4 h-4 text-tarot-gold" />
              Экспорт в PDF
            </button>
          )}

          {allProfiles.length > 1 && (
            <button
              onClick={handleDeleteCurrent}
              className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-2xl bg-rose-950/40 hover:bg-rose-950/80 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-all cursor-pointer"
              title="Удалить этот профиль"
            >
              <Trash2 className="w-4 h-4 text-rose-400" />
              Удалить профиль
            </button>
          )}
        </div>
      </div>

      {/* 3. TABS NAVIGATION */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2">
        <button
          onClick={() => { soundEngine.playClick(); setActiveTab('profile'); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-tarot-gold/20 text-amber-200 border border-tarot-gold/40 shadow-sm'
              : 'text-slate-400 hover:text-white bg-slate-900/40'
          }`}
        >
          <User className="w-4 h-4" />
          Редактировать Профиль
        </button>

        <button
          onClick={() => { soundEngine.playClick(); setActiveTab('stats'); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'stats'
              ? 'bg-tarot-gold/20 text-amber-200 border border-tarot-gold/40 shadow-sm'
              : 'text-slate-400 hover:text-white bg-slate-900/40'
          }`}
        >
          <Award className="w-4 h-4" />
          Психологическая Аналитика
        </button>

        <button
          onClick={() => { soundEngine.playClick(); setActiveTab('settings'); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-tarot-gold/20 text-amber-200 border border-tarot-gold/40 shadow-sm'
              : 'text-slate-400 hover:text-white bg-slate-900/40'
          }`}
        >
          <Sliders className="w-4 h-4" />
          Настройки Практики
        </button>
      </div>

      {/* TAB 1: EDIT PROFILE FORM */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSave} className="p-6 sm:p-8 rounded-3xl glass-panel border border-tarot-gold/30 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h2 className="text-lg font-bold text-amber-200 flex items-center gap-2">
                <User className="w-5 h-5 text-tarot-gold" />
                Личные Данные: «{formData.name}»
              </h2>
              <p className="text-xs text-slate-400">
                Настройте имя, архетип и цели для точных PDF-отчётов
              </p>
            </div>

            {isSaved && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-500/40 animate-fadeIn font-bold">
                <Check className="w-4 h-4" /> Сохранено!
              </span>
            )}
          </div>

          {/* Avatar Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              Выберите символ / аватар:
            </label>
            <div className="flex flex-wrap gap-2">
              {AVATAR_OPTIONS.map((emoji) => (
                <button
                  type="button"
                  key={emoji}
                  onClick={() => handleAvatarSelect(emoji)}
                  className={`w-12 h-12 rounded-2xl text-2xl flex items-center justify-center transition-all cursor-pointer ${
                    formData.avatarIcon === emoji
                      ? 'bg-tarot-gold/30 border-2 border-tarot-gold shadow-glow-gold scale-110'
                      : 'bg-black/40 border border-white/10 hover:border-tarot-gold/40'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Name & Role Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">
                Имя профиля или клиента:
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-900/90 border border-tarot-gold/30 rounded-2xl px-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-tarot-gold shadow-inner"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">
                Ведущий Архетип / Роль:
              </label>
              <input
                type="text"
                value={formData.archetypeRole}
                onChange={(e) => setFormData({ ...formData, archetypeRole: e.target.value })}
                className="w-full bg-slate-900/90 border border-tarot-gold/30 rounded-2xl px-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-tarot-gold shadow-inner"
              />
            </div>
          </div>

          {/* Quick Archetype suggestions */}
          <div className="space-y-1.5">
            <span className="text-[11px] text-slate-400">Быстрый выбор роли:</span>
            <div className="flex flex-wrap gap-1.5">
              {ARCHETYPE_SUGGESTIONS.map((arch) => (
                <button
                  type="button"
                  key={arch}
                  onClick={() => { soundEngine.playClick(); setFormData({ ...formData, archetypeRole: arch }); }}
                  className="px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-[11px] text-purple-200 border border-purple-500/30 transition-colors"
                >
                  + {arch}
                </button>
              ))}
            </div>
          </div>

          {/* Personal Focus Goal */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">
              Главное Намерение / Фокус Запросов:
            </label>
            <input
              type="text"
              value={formData.personalGoal}
              onChange={(e) => setFormData({ ...formData, personalGoal: e.target.value })}
              className="w-full bg-slate-900/90 border border-tarot-gold/30 rounded-2xl px-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-tarot-gold shadow-inner"
            />
          </div>

          {/* Bio / About */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">
              Заметки о клиенте / Контекст практики:
            </label>
            <textarea
              rows={3}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full bg-slate-900/90 border border-tarot-gold/30 rounded-2xl p-4 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-tarot-gold shadow-inner leading-relaxed"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-glow-gold transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Сохранить Изменения
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: PSYCHOLOGICAL ANALYTICS */}
      {activeTab === 'stats' && (
        <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-tarot-gold/30 shadow-xl space-y-6">
          <div className="border-b border-white/10 pb-3">
            <h2 className="text-lg font-bold text-amber-200 flex items-center gap-2">
              <Award className="w-5 h-5 text-tarot-gold" />
              Психологическая Аналитика: {formData.name}
            </h2>
            <p className="text-xs text-slate-400">
              Накопительная статистика раскладов и преобладающие энергии
            </p>
          </div>

          {/* Cards metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-black/50 border border-tarot-gold/30 space-y-1">
              <span className="text-xs text-slate-400 font-medium">Всего Раскладов</span>
              <div className="text-3xl font-extrabold text-amber-200">{stats.totalReadings}</div>
              <p className="text-[11px] text-purple-300">Сохранено в дневнике</p>
            </div>

            <div className="p-4 rounded-2xl bg-black/50 border border-sky-500/30 space-y-1">
              <span className="text-xs text-slate-400 font-medium">Ведущая Стихия</span>
              <div className="text-base font-bold text-sky-200 truncate">{stats.dominantElement}</div>
              <p className="text-[11px] text-slate-400">Преобладающий ресурс поля</p>
            </div>

            <div className="p-4 rounded-2xl bg-black/50 border border-rose-500/30 space-y-1">
              <span className="text-xs text-slate-400 font-medium">Баланс Тень / Свет</span>
              <div className="text-3xl font-extrabold text-rose-300">{stats.shadowRatio}% Тень</div>
              <p className="text-[11px] text-slate-400">Доля карт с проработкой защит</p>
            </div>
          </div>

          {/* Top frequent cards */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              Топ наиболее частых Арканов в раскладах:
            </h3>

            {stats.frequentCards.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                Сделайте несколько раскладов для этого профиля, чтобы сформировать карту архетипов.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {stats.frequentCards.map((fc, i) => (
                  <div key={i} className="p-3 rounded-2xl bg-slate-900/80 border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{fc.symbol}</span>
                      <div>
                        <div className="text-xs font-bold text-amber-200">{fc.name}</div>
                        <div className="text-[10px] text-purple-300">Ключевой проводник</div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-xl bg-tarot-gold/20 text-tarot-gold text-xs font-bold border border-tarot-gold/40">
                      {fc.count} раз
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SETTINGS */}
      {activeTab === 'settings' && (
        <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-tarot-gold/30 shadow-xl space-y-6">
          <div className="border-b border-white/10 pb-3">
            <h2 className="text-lg font-bold text-amber-200 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-tarot-gold" />
              Настройки Практики для {formData.name}
            </h2>
            <p className="text-xs text-slate-400">
              Управление автосохранением и поведением раскладов
            </p>
          </div>

          <div className="space-y-4">
            {/* Auto Save Toggle */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-black/50 border border-white/10">
              <div>
                <h4 className="text-xs font-bold text-amber-200">
                  Автоматическое ведение дневника
                </h4>
                <p className="text-[11px] text-slate-400">
                  Автоматически сохранять каждый сделанный расклад в дневник этого профиля
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  const updated = {
                    ...formData,
                    settings: {
                      ...formData.settings,
                      autoSaveReadings: !formData.settings.autoSaveReadings,
                    },
                  };
                  setFormData(updated);
                  onUpdateProfile(updated);
                }}
                className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                  formData.settings.autoSaveReadings ? 'bg-tarot-gold' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                    formData.settings.autoSaveReadings ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE NEW PROFILE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-gradient-to-b from-[#1c173c] to-[#0b0914] border border-tarot-gold/50 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-amber-200 flex items-center gap-2">
                <Plus className="w-5 h-5 text-tarot-gold" />
                Новый Профиль / Клиент
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              {/* Select Avatar */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-amber-300">
                  Символ / Аватар:
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_OPTIONS.slice(0, 10).map((emoji) => (
                    <button
                      type="button"
                      key={emoji}
                      onClick={() => setNewProfileAvatar(emoji)}
                      className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${
                        newProfileAvatar === emoji
                          ? 'bg-tarot-gold/30 border-2 border-tarot-gold shadow-glow-gold scale-110'
                          : 'bg-black/50 border border-white/10 hover:border-tarot-gold/40'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">
                  Имя (например, «Клиент: Елена», «Личные Сессии»):
                </label>
                <input
                  type="text"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  placeholder="Введите имя..."
                  className="w-full bg-slate-900 border border-tarot-gold/30 rounded-2xl px-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-tarot-gold shadow-inner"
                  required
                  autoFocus
                />
              </div>

              {/* Role */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">
                  Роль или фокус запросов:
                </label>
                <input
                  type="text"
                  value={newProfileRole}
                  onChange={(e) => setNewProfileRole(e.target.value)}
                  className="w-full bg-slate-900 border border-tarot-gold/30 rounded-2xl px-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-tarot-gold shadow-inner"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Отмена
                </button>

                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-glow-gold transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Создать
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
