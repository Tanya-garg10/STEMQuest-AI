import React from 'react';
import { Flame, Globe, Zap } from 'lucide-react';
import { Language, SubjectId, ViewId } from '../types';

interface LabSwitcherProps {
  activeLab: SubjectId;
  language: Language;
  onNavigate: (view: ViewId) => void;
}

export const LabSwitcher: React.FC<LabSwitcherProps> = ({ activeLab, language, onNavigate }) => {
  const hi = language === 'hi';
  const tabs: Array<{ id: SubjectId; label: string; icon: React.ReactNode }> = [
    { id: 'circuits', label: hi ? 'सर्किट बिल्डर' : 'Circuit Builder', icon: <Zap className="w-4 h-4" /> },
    { id: 'gravity', label: hi ? 'गुरुत्वाकर्षण लैब' : 'Gravity Lab', icon: <Globe className="w-4 h-4" /> },
    { id: 'rockets', label: hi ? 'रॉकेट लॉन्च' : 'Rocket Launch', icon: <Flame className="w-4 h-4" /> },
  ];

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-slate-200/70 border border-slate-200">
      {tabs.map((tab) => {
        const active = activeLab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onNavigate(tab.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
              active
                ? 'bg-white text-violet-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};
