import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Bot, CheckCircle2, Compass, Sparkles, Star, Trophy } from 'lucide-react';
import { ASSETS, BADGES, MISSIONS, SUBJECT_INFO } from '../data/content';
import { ExplorerProfile, Language, MissionDef, StemProgress, SubjectId, ViewId } from '../types';
import { BadgeEmblem, CartoonAvatar, SafeImage } from './AvatarArt';

interface DashboardProps {
  profile: ExplorerProfile | null;
  progress: StemProgress;
  language: Language;
  levelInfo: {
    current: { level: number; minXp: number; title: { en: string; hi: string } };
    next: { level: number; minXp: number; title: { en: string; hi: string } };
    progressPct: number;
    xpToNext: number;
  };
  dailyMission: MissionDef;
  onNavigate: (view: ViewId) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  profile,
  progress,
  language,
  levelInfo,
  dailyMission,
  onNavigate,
}) => {
  const hi = language === 'hi';
  const name = profile?.nickname || (hi ? 'अन्वेषक' : 'Explorer');

  const getSubjectCompletion = (subject: SubjectId) => {
    const relevant = MISSIONS.filter((m) => m.subject === subject);
    const done = relevant.filter((m) => progress.completedMissionIds.includes(m.id)).length;
    return { done, total: relevant.length, pct: Math.round((done / relevant.length) * 100) };
  };

  const dailyDone = progress.completedMissionIds.includes(dailyMission.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Welcome Banner + XP Progress */}
      <section className="rounded-3xl bg-gradient-to-br from-[#231955] via-[#4c1d95] to-[#0369a1] text-white p-6 sm:p-10 shadow-lg overflow-hidden relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="rounded-full ring-4 ring-white/25 hover:ring-amber-300 transition-all cursor-pointer shrink-0"
              aria-label="Edit explorer profile"
            >
              <CartoonAvatar avatar={profile?.avatar || 'astronaut'} size={84} />
            </button>
            <div className="space-y-2">
              <p className="text-sm font-medium text-amber-200">
                {hi ? 'मिशन कंट्रोल' : 'Explorer Mission Control'} · {levelInfo.current.title[language]}
              </p>
              <h1 className="font-display font-bold text-3xl sm:text-4xl">
                {hi ? `स्वागत है, ${name}!` : `Welcome back, ${name}!`}
              </h1>
              <p className="text-indigo-100 text-sm sm:text-base max-w-xl">
                {hi
                  ? 'आज कौन-सा विज्ञान प्रयोग करना चाहते हो? अपनी पसंद का द्वीप चुनकर शुरू करो।'
                  : 'Choose an interactive sky island below or tackle today’s daily mission to earn bonus stars.'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/12 backdrop-blur-md rounded-2xl p-5 border border-white/20 space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="font-mono font-semibold text-2xl tabular-nums">
                  {levelInfo.current.level}
                </div>
                <div className="text-xs text-indigo-100">{hi ? 'लेवल' : 'Level'}</div>
              </div>
              <div>
                <div className="font-mono font-semibold text-2xl tabular-nums text-amber-300">
                  {progress.xp}
                </div>
                <div className="text-xs text-indigo-100">XP</div>
              </div>
              <div>
                <div className="font-mono font-semibold text-2xl tabular-nums text-sky-200 flex items-center justify-center gap-1">
                  <Star className="w-5 h-5 fill-amber-300 text-amber-300" />
                  {progress.stars}
                </div>
                <div className="text-xs text-indigo-100">{hi ? 'तारे' : 'Stars'}</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-indigo-100 font-medium">
                <span>
                  {hi
                    ? `लेवल ${levelInfo.next.level} तक प्रगति`
                    : `Progress to Level ${levelInfo.next.level}`}
                </span>
                <span className="font-mono tabular-nums">{levelInfo.xpToNext} XP {hi ? 'बाकी' : 'left'}</span>
              </div>
              <div className="h-3 rounded-full bg-white/20 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${levelInfo.progressPct}%` }}
                  transition={{ duration: 0.6 }}
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 to-sky-300"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate(dailyMission.subject)}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{hi ? 'सीखना जारी रखें' : 'Continue Learning'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Interactive STEM World Map */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-violet-700">
              {hi ? 'इंटरैक्टिव विज्ञान मानचित्र' : 'Interactive STEM World Map'}
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
              {hi ? 'अपना विज्ञान द्वीप चुनें' : 'Pick a Science Island to Explore'}
            </h2>
          </div>
          <span className="text-sm text-slate-500 font-mono tabular-nums">
            {progress.completedMissionIds.length}/{MISSIONS.length} {hi ? 'मिशन पूरे' : 'Missions Completed'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(['circuits', 'gravity', 'rockets'] as SubjectId[]).map((sub) => {
            const info = SUBJECT_INFO[sub];
            const stats = getSubjectCompletion(sub);
            return (
              <motion.button
                key={sub}
                type="button"
                whileHover={{ y: -4 }}
                onClick={() => onNavigate(sub)}
                className="group text-left bg-white rounded-3xl overflow-hidden border border-slate-200 hover:border-violet-400 shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-900 relative">
                  <SafeImage
                    src={info.image}
                    alt={info.name[language]}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    fallbackLabel={info.name[language]}
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="text-xs font-medium text-slate-500">
                      {info.short[language]} · {stats.done}/{stats.total} {hi ? 'मिशन' : 'missions'}
                    </div>
                    <h3 className="font-display font-bold text-xl text-slate-900">
                      {info.name[language]}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {info.tagline[language]}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${info.barColor} transition-all duration-500`}
                        style={{ width: `${Math.max(stats.pct, 6)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-sm font-semibold text-violet-700">
                      <span>{hi ? 'लैब खोलें' : 'Enter Lab'}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Daily Mission + Nova Buddy Quick Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-violet-700">
              <span className="inline-flex items-center gap-1.5">
                <Compass className="w-4 h-4" />
                {hi ? 'आज का दैनिक मिशन' : 'Daily Mission'}
              </span>
              {dailyDone && (
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  {hi ? 'पूरा हुआ' : 'Completed'}
                </span>
              )}
            </div>
            <h3 className="font-display font-bold text-2xl text-slate-900">
              {dailyMission.title[language]}
            </h3>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {dailyMission.experimentGoalText[language]}
            </p>
            <div className="text-xs font-mono tabular-nums text-slate-500 flex items-center gap-3 pt-1">
              <span>+{dailyMission.xpReward} XP</span>
              <span aria-hidden="true">·</span>
              <span>+{dailyMission.starReward} {hi ? 'तारे' : 'Stars'}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{dailyMission.difficulty}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate(dailyMission.subject)}
              className="px-5 py-3 rounded-2xl bg-violet-700 hover:bg-violet-800 text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{hi ? 'प्रयोग शुरू करें' : 'Open Lab'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('missions')}
              className="px-5 py-3 rounded-2xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-sm cursor-pointer"
            >
              {hi ? 'सभी मिशन देखें' : 'All Missions'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-gradient-to-br from-sky-50 via-white to-violet-50 rounded-3xl border border-sky-200 p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 border-2 border-white shadow-md">
              <SafeImage
                src={ASSETS.novaMascot}
                alt="Nova AI robot mascot"
                className="w-full h-full object-cover"
                fallbackLabel="Nova"
              />
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-bold text-xl text-slate-900">
                {hi ? 'Nova विज्ञान मित्र' : 'Ask Nova Anything'}
              </h3>
              <p className="text-sm text-slate-600">
                {hi
                  ? 'अंग्रेज़ी या हिंदी में सरल संकेत और विज्ञान की व्याख्या पाओ।'
                  : 'Friendly hints and kid-safe science explanations in English or Hindi.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('nova')}
              className="flex-1 py-3 px-4 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Bot className="w-4 h-4" />
              <span>{hi ? 'Nova से बात करें' : 'Chat with Nova'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quizzes')}
              className="py-3 px-4 rounded-2xl border border-sky-300 bg-white text-sky-800 hover:bg-sky-50 font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{hi ? 'क्विज़' : 'Quizzes'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Achievement Badges Preview */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-amber-500" />
            <h2 className="font-display font-bold text-2xl text-slate-900">
              {hi ? 'उपलब्धि बैज' : 'Achievement Badges'}
            </h2>
            <span className="text-sm font-mono tabular-nums text-slate-500">
              {progress.earnedBadgeIds.length}/{BADGES.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('passport')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:text-violet-900 cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            <span>{hi ? 'लर्निंग पासपोर्ट खोलें' : 'Open Learning Passport'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {BADGES.map((badge) => {
            const earned = progress.earnedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`p-4 rounded-2xl border text-center space-y-2 transition-opacity ${
                  earned
                    ? 'bg-violet-50/40 border-violet-200'
                    : 'bg-slate-50 border-slate-200/80 opacity-65'
                }`}
              >
                <div className="flex justify-center">
                  <BadgeEmblem badgeId={badge.id} earned={earned} />
                </div>
                <div className="font-display font-bold text-sm text-slate-900">
                  {badge.title[language]}
                </div>
                <div className="text-xs text-slate-600 leading-snug">
                  {earned ? badge.description[language] : hi ? 'अनलॉक करने के लिए प्रयोग करें' : 'Complete task to unlock'}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
