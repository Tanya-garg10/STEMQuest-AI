import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Language, ViewId } from '../types';
import { BrandLogoMark } from './AvatarArt';

interface FooterProps {
  language: Language;
  onNavigate: (view: ViewId) => void;
}

export const Footer: React.FC<FooterProps> = ({ language, onNavigate }) => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <BrandLogoMark className="w-7 h-7" />
              <span className="font-display font-bold text-lg text-slate-900">STEMQuest AI</span>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              {language === 'hi'
                ? 'सीखो। प्रयोग करो। खोजो। 8–14 वर्ष के बच्चों के लिए सुरक्षित, इंटरैक्टिव विज्ञान मंच।'
                : 'Learn. Experiment. Explore. A safe, playful science playground built for curious minds aged 8–14.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-slate-600">
            <button type="button" onClick={() => onNavigate('circuits')} className="hover:text-violet-700 cursor-pointer whitespace-nowrap">
              {language === 'hi' ? 'सर्किट लैब' : 'Circuit Lab'}
            </button>
            <button type="button" onClick={() => onNavigate('gravity')} className="hover:text-violet-700 cursor-pointer whitespace-nowrap">
              {language === 'hi' ? 'गुरुत्वाकर्षण लैब' : 'Gravity Lab'}
            </button>
            <button type="button" onClick={() => onNavigate('rockets')} className="hover:text-violet-700 cursor-pointer whitespace-nowrap">
              {language === 'hi' ? 'रॉकेट लैब' : 'Rocket Lab'}
            </button>
            <button type="button" onClick={() => onNavigate('missions')} className="hover:text-violet-700 cursor-pointer whitespace-nowrap">
              {language === 'hi' ? 'मिशन' : 'Missions'}
            </button>
            <button type="button" onClick={() => onNavigate('nova')} className="hover:text-violet-700 cursor-pointer whitespace-nowrap">
              Nova AI
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {language === 'hi'
                ? 'सुरक्षित और निजी: आपकी प्रगति केवल आपके डिवाइस पर सहेजी जाती है। कोई बाहरी पब्लिक चैट नहीं।'
                : 'Kid-safe & private: progress stays on this device only. No public chat or personal tracking.'}
            </span>
          </div>
          <span>© 2026 STEMQuest AI</span>
        </div>
      </div>
    </footer>
  );
};
