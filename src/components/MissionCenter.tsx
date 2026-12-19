import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, Sparkles, Star, Trophy } from 'lucide-react';
import { MISSIONS, SUBJECT_INFO } from '../data/content';
import { Language, MissionDef, StemProgress, SubjectId, ViewId } from '../types';
import { SafeImage } from './AvatarArt';

interface MissionCenterProps {
  language: Language;
  progress: StemProgress;
  checkMilestoneAchieved: (progress: StemProgress, key: string) => boolean;
  isMissionUnlocked: (missionId: string) => boolean;
  onPassCheck: (missionId: string) => void;
  onClaimReward: (missionId: string) => boolean;
  onNavigate: (view: ViewId) => void;
}

export const MissionCenter: React.FC<MissionCenterProps> = ({
  language,
  progress,
  checkMilestoneAchieved,
  isMissionUnlocked,
  onPassCheck,
  onClaimReward,
  onNavigate,
}) => {
  const hi = language === 'hi';
  const [filter, setFilter] = useState<'all' | SubjectId>('all');
  const [expandedId, setExpandedId] = useState<string>(MISSIONS[0].id);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; text: string }>>({});

  const visibleMissions =
    filter === 'all' ? MISSIONS : MISSIONS.filter((m) => m.subject === filter);

  const handleCheckAnswer = (mission: MissionDef) => {
    const picked = selectedAnswers[mission.id];
    if (picked === undefined) return;

    if (picked === mission.knowledgeCheck.correctIndex) {
      onPassCheck(mission.id);
      setFeedback((prev) => ({
        ...prev,
        [mission.id]: {
          ok: true,
          text: mission.knowledgeCheck.explanation[language],
        },
      }));
    } else {
      setFeedback((prev) => ({
        ...prev,
        [mission.id]: {
          ok: false,
          text: hi
            ? 'अच्छी कोशिश! एक बार फिर लैब के नियम सोचो और दोबारा चुनो।'
            : 'Nice try! Think back to what happens inside the experiment and try again.',
        },
      }));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-sm font-semibold text-violet-700">
            {hi ? 'मिशन मुख्यालय' : 'Mission Control'}
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900">
            {hi ? 'अन्वेषक मिशन' : 'STEM Missions'}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl">
            {hi
              ? 'हर मिशन में एक असली प्रयोग और एक छोटा प्रश्न है। पहले चरण पूरे करके उन्नत मिशन अनलॉक करो!'
              : 'Each mission pairs a real interactive experiment with a quick science check. Rewards are protected so each mission awards XP once.'}
          </p>
        </div>

        {/* Topic Filter */}
        <div className="inline-flex flex-wrap p-1.5 rounded-2xl bg-slate-200/70 gap-1">
          {([
            { id: 'all', label: hi ? 'सभी' : 'All' },
            { id: 'circuits', label: hi ? 'सर्किट' : 'Circuits' },
            { id: 'gravity', label: hi ? 'गुरुत्वाकर्षण' : 'Gravity' },
            { id: 'rockets', label: hi ? 'रॉकेट' : 'Rockets' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id ? 'bg-white text-violet-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mission List */}
      <div className="space-y-5">
        {visibleMissions.map((mission) => {
          const unlocked = isMissionUnlocked(mission.id);
          const completed = progress.completedMissionIds.includes(mission.id);
          const expDone = checkMilestoneAchieved(progress, mission.milestoneKey);
          const checkDone = progress.missionChecksPassed.includes(mission.id);
          const canClaim = unlocked && !completed && expDone && checkDone;
          const isOpen = expandedId === mission.id;
          const subj = SUBJECT_INFO[mission.subject];
          const fb = feedback[mission.id];

          return (
            <div
              key={mission.id}
              className={`bg-white rounded-3xl border overflow-hidden transition-all ${
                completed
                  ? 'border-emerald-200'
                  : unlocked
                  ? 'border-slate-200 shadow-sm'
                  : 'border-slate-200/80 opacity-80'
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? '' : mission.id)}
                className="w-full text-left p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5 cursor-pointer hover:bg-slate-50/70 transition-colors"
                aria-expanded={isOpen}
              >
                <div className="w-full sm:w-32 aspect-[4/3] rounded-2xl overflow-hidden shrink-0 bg-slate-900 relative">
                  <SafeImage
                    src={subj.image}
                    alt={subj.name[language]}
                    className={`w-full h-full object-cover ${unlocked ? '' : 'grayscale opacity-70'}`}
                  />
                  {!unlocked && (
                    <div className="absolute inset-0 bg-slate-950/45 flex items-center justify-center text-white">
                      <Lock className="w-6 h-6" />
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                    <span>{subj.short[language]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{mission.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-violet-700">+{mission.xpReward} XP</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-amber-600 font-mono tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      {mission.starReward}
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-xl text-slate-900">
                    {mission.order}. {mission.title[language]}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {unlocked
                      ? mission.subtitle[language]
                      : mission.unlockRequirement?.label[language]}
                  </p>
                </div>

                <div className="shrink-0 flex items-center gap-2 text-sm font-bold">
                  {completed ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="w-5 h-5" />
                      {hi ? 'पूर्ण' : 'Claimed'}
                    </span>
                  ) : canClaim ? (
                    <span className="inline-flex items-center gap-1.5 text-amber-700">
                      <Sparkles className="w-5 h-5" />
                      {hi ? 'इनाम लें!' : 'Ready to Claim'}
                    </span>
                  ) : unlocked ? (
                    <span className="text-violet-700">
                      {isOpen ? (hi ? 'बंद करें' : 'Hide') : (hi ? 'विवरण देखें' : 'Open Mission')}
                    </span>
                  ) : (
                    <span className="text-slate-500 inline-flex items-center gap-1">
                      <Lock className="w-4 h-4" />
                      {hi ? 'लॉक' : 'Locked'}
                    </span>
                  )}
                </div>
              </button>

              {isOpen && unlocked && (
                <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-100 space-y-6">
                  {/* Step-by-step instructions */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4">
                    <div className="lg:col-span-6 space-y-4">
                      <h3 className="font-display font-bold text-base text-slate-900">
                        {hi ? 'कदम-दर-कदम निर्देश' : 'Mission Steps'}
                      </h3>
                      <ol className="space-y-2.5 text-sm text-slate-700">
                        {mission.steps.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="w-6 h-6 rounded-full bg-violet-100 text-violet-800 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span>{step[language]}</span>
                          </li>
                        ))}
                      </ol>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="text-xs font-bold text-slate-500">
                            {hi ? 'प्रयोग लक्ष्य स्थिति' : 'Experiment Objective'}
                          </div>
                          <div className="text-sm font-semibold text-slate-900">
                            {expDone
                              ? hi
                                ? '✓ पूरा हो गया!'
                                : '✓ Objective Completed in Lab'
                              : mission.experimentGoalText[language]}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate(mission.subject)}
                          className="px-4 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <span>{hi ? 'लैब खोलें' : 'Go to Lab'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Knowledge Check */}
                    <div className="lg:col-span-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-base text-slate-900">
                          {hi ? 'त्वरित ज्ञान जाँच' : 'Knowledge Check'}
                        </h3>
                        {checkDone && (
                          <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" />
                            {hi ? 'सही उत्तर दिया' : 'Passed'}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-slate-800">
                        {mission.knowledgeCheck.question[language]}
                      </p>
                      <div className="space-y-2">
                        {mission.knowledgeCheck.options.map((opt, idx) => {
                          const selected = selectedAnswers[mission.id] === idx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={checkDone}
                              onClick={() =>
                                setSelectedAnswers((prev) => ({ ...prev, [mission.id]: idx }))
                              }
                              className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm transition-all cursor-pointer disabled:cursor-default ${
                                checkDone && idx === mission.knowledgeCheck.correctIndex
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold'
                                  : selected
                                  ? 'border-violet-600 bg-violet-50 text-violet-950 font-semibold'
                                  : 'border-slate-200 hover:border-violet-300 text-slate-700'
                              }`}
                            >
                              {opt[language]}
                            </button>
                          );
                        })}
                      </div>

                      {!checkDone && (
                        <button
                          type="button"
                          onClick={() => handleCheckAnswer(mission)}
                          disabled={selectedAnswers[mission.id] === undefined}
                          className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-sm font-bold cursor-pointer"
                        >
                          {hi ? 'उत्तर जाँचें' : 'Check Answer'}
                        </button>
                      )}

                      {fb && (
                        <div
                          className={`p-3.5 rounded-xl text-xs leading-relaxed font-medium ${
                            fb.ok
                              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                              : 'bg-amber-50 text-amber-900 border border-amber-200'
                          }`}
                        >
                          {fb.text}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Reward Claim Bar */}
                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                    <div className="text-xs text-slate-600">
                      {completed
                        ? hi
                          ? 'इस मिशन का इनाम पहले ही आपके पासपोर्ट में जोड़ा जा चुका है।'
                          : 'Reward already claimed (duplicate rewards are prevented).'
                        : canClaim
                        ? hi
                          ? 'दोनों लक्ष्य पूरे! अपना XP और सितारे पाने के लिए नीचे क्लिक करें।'
                          : 'Both goals finished! Claim your one-time mission reward now.'
                        : hi
                        ? 'इनाम पाने के लिए प्रयोग और ज्ञान जाँच दोनों पूरे करें।'
                        : 'Finish both the lab objective and knowledge check to unlock your reward.'}
                    </div>

                    {completed ? (
                      <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-sm font-bold">
                        <Trophy className="w-4 h-4" />
                        {hi ? 'इनाम मिल गया' : 'Reward Claimed'}
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canClaim}
                        onClick={() => onClaimReward(mission.id)}
                        className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-200 disabled:text-slate-500 text-slate-950 font-bold text-sm inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>
                          {hi
                            ? `इनाम पाएँ (+${mission.xpReward} XP)`
                            : `Claim Reward (+${mission.xpReward} XP)`}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
