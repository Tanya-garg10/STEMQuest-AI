import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Compass,
  Flame,
  Globe,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { ASSETS, MISSIONS, SUBJECT_INFO } from '../data/content';
import { ExplorerProfile, Language, ViewId } from '../types';
import { SafeImage } from './AvatarArt';

interface LandingPageProps {
  language: Language;
  profile: ExplorerProfile | null;
  onNavigate: (view: ViewId) => void;
  onToggleLanguage: (lang: Language) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  language,
  profile,
  onNavigate,
  onToggleLanguage,
}) => {
  const hi = language === 'hi';

  const features = [
    {
      id: 'circuits' as ViewId,
      icon: <Zap className="w-6 h-6 text-amber-600" />,
      bg: 'bg-amber-50',
      title: hi ? 'सर्किट बिल्डर लैब' : 'Circuit Builder Lab',
      desc: hi
        ? 'बैटरी, तार, स्विच और बल्ब जोड़ो। असली करंट प्रवाह और सुचालक बनाम कुचालक का प्रयोग करो!'
        : 'Snap batteries, switches, wires, and bulbs together. Watch real current flow and test conductors.',
    },
    {
      id: 'gravity' as ViewId,
      icon: <Globe className="w-6 h-6 text-sky-600" />,
      bg: 'bg-sky-50',
      title: hi ? 'गुरुत्वाकर्षण लैब' : 'Gravity Drop Lab',
      desc: hi
        ? 'पृथ्वी, चंद्रमा और मंगल पर वस्तुएँ गिराओ और सही भौतिकी सूत्रों से समय व गति मापो।'
        : 'Drop objects across Earth, Moon, and Mars. Compare vacuum falls with exact physics formulas.',
    },
    {
      id: 'rockets' as ViewId,
      icon: <Flame className="w-6 h-6 text-violet-600" />,
      bg: 'bg-violet-50',
      title: hi ? 'रॉकेट लॉन्च सिम्युलेटर' : 'Rocket Launch Pad',
      desc: hi
        ? 'थ्रस्ट, ईंधन और वजन सेट करो। 100 किमी कार्मैन रेखा पार करके अंतरिक्ष में पहुँचो!'
        : 'Tune thrust, fuel load, and rocket mass to discover Newton’s laws and reach outer space.',
    },
    {
      id: 'nova' as ViewId,
      icon: <Bot className="w-6 h-6 text-indigo-600" />,
      bg: 'bg-indigo-50',
      title: hi ? 'Nova AI विज्ञान मित्र' : 'Nova AI Buddy',
      desc: hi
        ? 'अंग्रेज़ी या हिंदी में सवाल पूछो। Nova सीधे जवाब देने के बजाय मज़ेदार संकेत देता है!'
        : 'Ask science questions in English or Hindi. Nova guides you with friendly hints, not spoilers.',
    },
  ];

  const steps = [
    {
      num: '01',
      title: hi ? 'अपना अवतार चुनो' : 'Pick Your Explorer',
      desc: hi
        ? 'कार्टून अवतार, उपनाम और भाषा चुनकर अपना निजी विज्ञान पासपोर्ट तैयार करो।'
        : 'Choose a cartoon avatar, nickname, and English or Hindi—saved safely on your device.',
    },
    {
      num: '02',
      title: hi ? 'लैब में प्रयोग करो' : 'Run Real Experiments',
      desc: hi
        ? 'सर्किट जलाओ, चंद्रमा पर गेंद गिराओ और रॉकेट उड़ाओ—हर प्रयोग असली विज्ञान सिखाता है।'
        : 'Light bulbs, drop spheres on the Moon, and launch rockets with real interactive physics.',
    },
    {
      num: '03',
      title: hi ? 'मिशन और बैज जीतो' : 'Earn Stars & Badges',
      desc: hi
        ? 'एडैप्टिव क्विज़ खेलो, XP कमाओ और नए एडवांस्ड मिशन अनलॉक करो।'
        : 'Pass adaptive quizzes, collect XP and stars, and unlock tougher science missions.',
    },
  ];

  return (
    <div className="space-y-20 pb-8">
      {/* Space-Themed Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#131036] via-[#261a5c] to-[#0f3460] text-white">
        <SafeImage
          src={ASSETS.heroSpace}
          alt="Illustrated space science horizon with ringed planets and a launching rocket"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#131036]/95 via-[#1c1547]/80 to-[#131036]/30" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-7 space-y-6"
            >
              <p className="text-sm font-semibold tracking-wide text-amber-300">
                {hi
                  ? '8–14 वर्ष के खोजियों के लिए · अंग्रेज़ी और हिंदी'
                  : 'Ages 8–14 · English & Hindi · Learn. Experiment. Explore.'}
              </p>

              <h1 className="font-display font-extrabold text-[clamp(2.4rem,4.8vw,4.1rem)] leading-[1.08] tracking-tight text-balance">
                {hi ? (
                  <>
                    विज्ञान को खेल की तरह <span className="text-amber-300">प्रयोग</span> करके सीखो!
                  </>
                ) : (
                  <>
                    Turn Big Science Ideas Into <span className="text-amber-300">Playable</span> Experiments.
                  </>
                )}
              </h1>

              <p className="text-lg text-indigo-100 max-w-2xl leading-relaxed">
                {hi
                  ? 'असली सर्किट बनाओ, चंद्रमा पर गुरुत्वाकर्षण आज़माओ, अंतरिक्ष तक रॉकेट उड़ाओ और रोबोट मित्र Nova से मज़ेदार संकेत लो।'
                  : 'Build real glowing circuits, test gravity on the Moon and Mars, launch rockets past 100 km, and get friendly hints from Nova—your space-robot science buddy.'}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate(profile ? 'dashboard' : 'profile')}
                  className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-base shadow-lg transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
                >
                  <span>{profile ? (hi ? 'डैशबोर्ड पर जाएँ' : 'Go to Dashboard') : (hi ? 'खोज शुरू करें' : 'Start Exploring')}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('circuits')}
                  className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-white/12 hover:bg-white/20 text-white font-semibold text-base border border-white/25 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{hi ? 'सीधे लैब आज़माएँ' : 'Try a Live Lab'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-3 text-sm text-indigo-100/90">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  <span>{hi ? 'कोई व्यक्तिगत डेटा संग्रह नहीं' : 'No personal data required'}</span>
                </div>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onToggleLanguage(hi ? 'en' : 'hi')}
                  className="underline underline-offset-4 hover:text-amber-200 cursor-pointer font-medium"
                >
                  {hi ? 'Switch to English' : 'हिंदी में देखें (Hindi)'}
                </button>
              </div>
            </motion.div>

            {/* Nova Mascot Spotlight */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-5 flex flex-col items-center"
            >
              <div className="relative w-full max-w-sm rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-5 shadow-2xl">
                <div className="aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-violet-200 to-sky-200 animate-soft-float">
                  <SafeImage
                    src={ASSETS.novaMascot}
                    alt="Nova, the friendly waving robot mascot of STEMQuest AI"
                    className="w-full h-full object-cover"
                    fallbackLabel="Nova Science Buddy"
                  />
                </div>
                <div className="mt-4 space-y-1.5 text-center">
                  <p className="font-display font-bold text-xl text-white">
                    {hi ? 'नमस्ते! मैं Nova हूँ' : 'Hi Explorer! I’m Nova'}
                  </p>
                  <p className="text-sm text-indigo-100 leading-relaxed">
                    {hi
                      ? '“चलो आज एक चमकता सर्किट बनाएँ या चंद्रमा पर गेंद गिराएँ!”'
                      : '“Ready to light a circuit, drop a rover on Mars, or launch into orbit?”'}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Interactive Feature Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 space-y-2">
          <p className="text-sm font-semibold text-violet-700">
            {hi ? 'हाथों से सीखो' : 'Interactive STEM Playground'}
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 text-balance">
            {hi
              ? 'चार मज़ेदार दुनियाएँ जो विज्ञान को ज़िंदा करती हैं'
              : 'Real Simulations Designed for Curious Minds'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.button
              key={f.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              onClick={() => onNavigate(f.id)}
              className="group text-left bg-white rounded-3xl p-6 border border-slate-200 hover:border-violet-300 shadow-sm hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className={`w-12 h-12 rounded-2xl ${f.bg} flex items-center justify-center mb-5`}>
                  {f.icon}
                </div>
                <h3 className="font-display font-bold text-xl text-slate-900 mb-2">
                  {f.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 group-hover:gap-2.5 transition-all">
                <span>{hi ? 'अभी खोलो' : 'Open Lab'}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-violet-50 via-white to-sky-50 border border-violet-100 p-8 sm:p-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-xl">
              <p className="text-sm font-semibold text-sky-700">
                {hi ? 'यह कैसे काम करता है' : 'How STEMQuest AI Works'}
              </p>
              <h2 className="font-display font-bold text-3xl text-slate-900 text-balance">
                {hi
                  ? 'तीन आसान कदमों में बनो जूनियर वैज्ञानिक'
                  : 'Three Simple Steps to Become a Junior Scientist'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-4 h-4" />
              <span>{hi ? 'प्रोफ़ाइल सेट करो' : 'Create Profile'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s) => (
              <div key={s.num} className="space-y-3">
                <div className="font-mono font-semibold text-sm text-violet-700">
                  {s.num}.
                </div>
                <h3 className="font-display font-bold text-xl text-slate-900">
                  {s.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Previews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-violet-700">
              {hi ? 'मिशन झलक' : 'Starter Missions'}
            </p>
            <h2 className="font-display font-bold text-3xl text-slate-900">
              {hi ? 'चुनौतियाँ पूरी करो और XP जीतो' : 'Complete Quests & Collect Rewards'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('missions')}
            className="text-sm font-semibold text-violet-700 hover:text-violet-900 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span>{hi ? 'सभी 6 मिशन देखें' : 'View All 6 Missions'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MISSIONS.slice(0, 3).map((m) => {
            const subj = SUBJECT_INFO[m.subject];
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onNavigate(m.subject)}
                className="group text-left bg-white rounded-3xl overflow-hidden border border-slate-200 hover:border-violet-300 shadow-sm hover:shadow-lg transition-all cursor-pointer flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-900">
                  <SafeImage
                    src={subj.image}
                    alt={subj.name[language]}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    fallbackLabel={subj.name[language]}
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-slate-500 flex items-center gap-2">
                      <span>{subj.short[language]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{m.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-violet-700">+{m.xpReward} XP</span>
                    </div>
                    <h3 className="font-display font-bold text-xl text-slate-900">
                      {m.title[language]}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {m.subtitle[language]}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-sm font-semibold text-violet-700">
                    <span className="inline-flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-amber-500" />
                      {m.starReward} {hi ? 'तारे' : 'Stars'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="w-4 h-4" />
                      {hi ? 'शुरू करें' : 'Start Mission'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
