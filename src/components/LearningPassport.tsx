import React, { useState } from 'react';
import { Award, CheckCircle2, Compass, RotateCcw, Star, Trophy } from 'lucide-react';
import { BADGES, MISSIONS, SUBJECT_INFO } from '../data/content';
import { ExplorerProfile, Language, StemProgress, SubjectId, ViewId } from '../types';
import { BadgeEmblem, CartoonAvatar } from './AvatarArt';

interface LearningPassportProps {
  profile: ExplorerProfile | null;
  progress: StemProgress;
  language: Language;
  levelInfo: {
    current: { level: number; minXp: number; title: { en: string; hi: string } };
    next: { level: number; minXp: number; title: { en: string; hi: string } };
    progressPct: number;
    xpToNext: number;
  };
  onNavigate: (view: ViewId) => void;
  onResetAll: () => void;
}

export const LearningPassport: React.FC<LearningPassportProps> = ({
  profile,
  progress,
  language,
  levelInfo,
  onNavigate,
  onResetAll,
}) => {
  const hi = language === 'hi';
  const [confirmReset, setConfirmReset] = useState(false);

  const subjectBreakdown = (['circuits', 'gravity', 'rockets'] as SubjectId[]).map((sub) => {
    const missionsForSub = MISSIONS.filter((m) => m.subject === sub);
    const doneCount = missionsForSub.filter((m) => progress.completedMissionIds.includes(m.id)).length;
    const expCount = progress.experimentHistory.filter((e) => e.subject === sub).length;
    const pct = Math.round((doneCount / missionsForSub.length) * 100);
    return { sub, doneCount, totalCount: missionsForSub.length, expCount, pct };
  });

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString(hi ? 'hi-IN' : 'en-US', {
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Passport Identity Card */}
      <section className="rounded-3xl bg-gradient-to-br from-indigo-950 via-violet-900 to-sky-900 text-white p-6 sm:p-10 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <CartoonAvatar avatar={profile?.avatar || 'astronaut'} size={92} className="ring-4 ring-white/25" />
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wide text-amber-200">
              {hi ? 'STEMQuest आधिकारिक लर्निंग पासपोर्ट' : 'Official Learning Passport'}
            </p>
            <h1 className="font-display font-bold text-3xl sm:text-4xl">
              {profile?.nickname || (hi ? 'अन्वेषक' : 'Young Explorer')}
            </h1>
            <div className="text-sm text-indigo-100 flex flex-wrap items-center gap-2">
              <span>{levelInfo.current.title[language]}</span>
              <span aria-hidden="true">·</span>
              <span>{profile?.ageGroup || '11-12'} {hi ? 'वर्ष' : 'yrs'}</span>
              <span aria-hidden="true">·</span>
              <span>{language === 'hi' ? 'हिंदी' : 'English'}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 text-center bg-white/10 rounded-2xl p-5 border border-white/15">
          <div>
            <div className="font-mono font-bold text-2xl tabular-nums">{progress.xp}</div>
            <div className="text-xs text-indigo-100">XP</div>
          </div>
          <div>
            <div className="font-mono font-bold text-2xl tabular-nums text-amber-300 flex items-center justify-center gap-1">
              <Star className="w-5 h-5 fill-amber-300" />
              {progress.stars}
            </div>
            <div className="text-xs text-indigo-100">{hi ? 'तारे' : 'Stars'}</div>
          </div>
          <div>
            <div className="font-mono font-bold text-2xl tabular-nums">{progress.completedMissionIds.length}</div>
            <div className="text-xs text-indigo-100">{hi ? 'मिशन' : 'Missions'}</div>
          </div>
          <div>
            <div className="font-mono font-bold text-2xl tabular-nums">{progress.experimentHistory.length}</div>
            <div className="text-xs text-indigo-100">{hi ? 'प्रयोग' : 'Experiments'}</div>
          </div>
        </div>
      </section>

      {/* Progress by Subject */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {subjectBreakdown.map((item) => {
          const info = SUBJECT_INFO[item.sub];
          return (
            <div key={item.sub} className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl text-slate-900">
                  {info.short[language]}
                </h2>
                <span className="font-mono text-sm font-bold tabular-nums text-slate-700">
                  {item.pct}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${info.barColor} transition-all duration-500`}
                  style={{ width: `${Math.max(item.pct, 4)}%` }}
                />
              </div>
              <div className="text-xs text-slate-600 flex justify-between font-mono tabular-nums">
                <span>
                  {item.doneCount}/{item.totalCount} {hi ? 'मिशन' : 'missions'}
                </span>
                <span>
                  {item.expCount} {hi ? 'प्रयोग दर्ज' : 'lab runs'}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Earned Badges & Completed Missions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-violet-700" />
            <h2 className="font-display font-bold text-xl text-slate-900">
              {hi ? 'अर्जित बैज' : 'Badge Collection'}
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {BADGES.map((badge) => {
              const earned = progress.earnedBadgeIds.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`p-3.5 rounded-2xl border text-center space-y-2 ${
                    earned ? 'border-violet-200 bg-violet-50/40' : 'border-slate-200 bg-slate-50 opacity-55'
                  }`}
                >
                  <div className="flex justify-center">
                    <BadgeEmblem badgeId={badge.id} earned={earned} className="w-11 h-11" />
                  </div>
                  <div className="text-xs font-bold text-slate-900">{badge.title[language]}</div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <h2 className="font-display font-bold text-xl text-slate-900">
              {hi ? 'पूर्ण मिशन' : 'Completed Missions'}
            </h2>
          </div>
          {progress.completedMissionIds.length === 0 ? (
            <div className="py-6 text-center space-y-3 text-sm text-slate-600">
              <Compass className="w-8 h-8 text-slate-300 mx-auto" />
              <p>{hi ? 'अभी कोई मिशन पूरा नहीं हुआ है।' : 'No completed missions yet—start your first quest!'}</p>
              <button
                type="button"
                onClick={() => onNavigate('missions')}
                className="px-4 py-2 rounded-xl bg-violet-700 text-white text-xs font-bold cursor-pointer"
              >
                {hi ? 'मिशन देखें' : 'Browse Missions'}
              </button>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {progress.completedMissionIds.map((id) => {
                const m = MISSIONS.find((item) => item.id === id);
                if (!m) return null;
                return (
                  <li
                    key={id}
                    className="flex items-center justify-between gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm"
                  >
                    <span className="font-semibold text-emerald-950 inline-flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      {m.title[language]}
                    </span>
                    <span className="font-mono text-xs text-emerald-800 shrink-0">+{m.xpReward} XP</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Quiz Scores & Experiment History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 overflow-x-auto">
          <h2 className="font-display font-bold text-xl text-slate-900">
            {hi ? 'क्विज़ स्कोर इतिहास' : 'Quiz Scores'}
          </h2>
          {progress.quizHistory.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              {hi ? 'अपना पहला एडैप्टिव क्विज़ खेलकर स्कोर यहाँ देखें!' : 'Take an adaptive quiz to track your scores here.'}
            </p>
          ) : (
            <table className="w-full text-sm text-left min-w-[300px]">
              <thead>
                <tr className="text-xs text-slate-500 border-b border-slate-200">
                  <th className="py-2 pr-3">{hi ? 'विषय' : 'Topic'}</th>
                  <th className="py-2 pr-3">{hi ? 'स्कोर' : 'Score'}</th>
                  <th className="py-2 pr-3">{hi ? 'स्तर' : 'Top Level'}</th>
                  <th className="py-2">{hi ? 'तारीख' : 'Date'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums text-xs">
                {progress.quizHistory.map((q) => (
                  <tr key={q.id}>
                    <td className="py-2.5 pr-3 font-sans font-semibold text-slate-800 capitalize">
                      {q.topic === 'all' ? (hi ? 'मिश्रित' : 'Mix') : SUBJECT_INFO[q.topic].short[language]}
                    </td>
                    <td className="py-2.5 pr-3 text-violet-700 font-bold">
                      {q.score}/{q.total}
                    </td>
                    <td className="py-2.5 pr-3 capitalize text-slate-600">{q.highestDifficulty}</td>
                    <td className="py-2.5 text-slate-500">{formatDate(q.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 overflow-x-auto">
          <h2 className="font-display font-bold text-xl text-slate-900">
            {hi ? 'प्रयोग इतिहास' : 'Experiment History'}
          </h2>
          {progress.experimentHistory.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              {hi ? 'लैब में कोई प्रयोग सहेजने पर वह यहाँ दिखेगा।' : 'Run experiments in Circuit, Gravity, or Rocket Lab to populate your lab notebook.'}
            </p>
          ) : (
            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {progress.experimentHistory.map((exp) => (
                <div
                  key={exp.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-sm text-slate-900">{exp.title}</span>
                    <span className="text-xs text-slate-500">
                      {SUBJECT_INFO[exp.subject].short[language]} · {formatDate(exp.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{exp.summary}</p>
                  <div className="text-[11px] font-mono tabular-nums text-violet-700 pt-0.5">
                    {exp.metrics}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Safe Local Data Reset */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display font-bold text-base text-slate-900">
            {hi ? 'डिवाइस डेटा रीसेट करें' : 'Reset Local Progress'}
          </h3>
          <p className="text-xs text-slate-600">
            {hi
              ? 'यह केवल इस ब्राउज़र में सहेजा गया डेटा हटाएगा ताकि नया खोजी शुरू कर सके।'
              : 'Clears the saved profile, XP, badges, and experiment history from this browser.'}
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{hi ? 'प्रगति रीसेट करें' : 'Reset Progress'}</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
              }}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              {hi ? 'हाँ, सब साफ करें' : 'Confirm Reset'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              {hi ? 'रद्द करें' : 'Cancel'}
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
