import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ExplorerProfile, Language, ViewId } from '../types';
import { BrandLogoMark, CartoonAvatar } from './AvatarArt';

interface TopNavProps {
  currentView: ViewId;
  onNavigate: (view: ViewId) => void;
  profile: ExplorerProfile | null;
  language: Language;
  xp: number;
  level: number;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentView,
  onNavigate,
  profile,
  language,
  xp,
  level,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ id: ViewId; label: string }> = [
    { id: 'dashboard', label: language === 'hi' ? 'डैशबोर्ड' : 'Explore' },
    { id: 'circuits', label: language === 'hi' ? 'लैब्स' : 'Labs' },
    { id: 'missions', label: language === 'hi' ? 'मिशन' : 'Missions' },
    { id: 'quizzes', label: language === 'hi' ? 'क्विज़' : 'Quizzes' },
    { id: 'passport', label: language === 'hi' ? 'पासपोर्ट' : 'Passport' },
  ];

  const isLabsActive = ['circuits', 'gravity', 'rockets'].includes(currentView);

  const handleGo = (id: ViewId) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Title */}
        <button
          type="button"
          onClick={() => handleGo(profile ? 'dashboard' : 'landing')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:rounded-lg"
        >
          <BrandLogoMark className="w-8 h-8" />
          <span className="font-display font-bold text-xl tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            STEMQuest AI
          </span>
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {navItems.map((item) => {
            const active =
              item.id === 'circuits' ? isLabsActive : currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleGo(item.id)}
                className={`text-sm font-semibold whitespace-nowrap shrink-0 pb-1 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'text-violet-700 border-violet-600'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {profile ? (
            <button
              type="button"
              onClick={() => handleGo('profile')}
              className="hidden sm:flex items-center gap-2.5 pl-1.5 pr-4 py-1 rounded-full bg-violet-50 hover:bg-violet-100 text-violet-900 border border-violet-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title={`Level ${level} · ${xp} XP`}
            >
              <CartoonAvatar avatar={profile.avatar} size={28} />
              <span className="text-sm font-semibold max-w-[110px] truncate">{profile.nickname}</span>
              <span className="text-xs font-mono tabular-nums text-violet-700">L{level}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleGo('profile')}
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold text-white bg-violet-700 hover:bg-violet-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {language === 'hi' ? 'प्रोफ़ाइल बनाएँ' : 'Start Exploring'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-lg">
          {navItems.map((item) => {
            const active =
              item.id === 'circuits' ? isLabsActive : currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleGo(item.id)}
                className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-violet-50 text-violet-800'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleGo('nova')}
            className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors cursor-pointer ${
              currentView === 'nova'
                ? 'bg-sky-50 text-sky-800'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            {language === 'hi' ? 'Nova विज्ञान मित्र' : 'Nova AI Buddy'}
          </button>
          <button
            type="button"
            onClick={() => handleGo('profile')}
            className="w-full text-left px-4 py-3 rounded-xl text-base font-semibold text-violet-700 bg-violet-50/70 hover:bg-violet-100 cursor-pointer"
          >
            {profile
              ? `${profile.nickname} · ${language === 'hi' ? 'प्रोफ़ाइल बदलें' : 'Edit Profile'}`
              : language === 'hi'
              ? 'प्रोफ़ाइल बनाएँ'
              : 'Create Explorer Profile'}
          </button>
        </div>
      )}
    </header>
  );
};
