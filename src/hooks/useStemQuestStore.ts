import { useCallback, useEffect, useState } from 'react';
import { BADGES, getLevelFromXp, MISSIONS } from '../data/content';
import {
  CelebrationEvent,
  Difficulty,
  ExperimentLog,
  ExplorerProfile,
  Language,
  QuizAttempt,
  StemProgress,
  SubjectId,
} from '../types';

const PROFILE_KEY = 'stemquest_profile_v1';
const PROGRESS_KEY = 'stemquest_progress_v1';

const getTodayKey = () => new Date().toISOString().slice(0, 10);

export const INITIAL_PROGRESS: StemProgress = {
  xp: 0,
  stars: 0,
  completedMissionIds: [],
  earnedBadgeIds: [],
  missionChecksPassed: [],
  experimentHistory: [],
  quizHistory: [],
  circuitMilestones: {
    litSingleBulb: false,
    testedInsulator: false,
    litSeriesHighVoltage: false,
  },
  gravityMilestones: {
    droppedOnEarth: false,
    droppedOnMoon: false,
    droppedOnMars: false,
    comparedVacuum: false,
  },
  rocketMilestones: {
    liftedOff: false,
    reachedStratosphere: false,
    reachedSpace: false,
    testedHeavyFailure: false,
  },
  dailyMissionDate: getTodayKey(),
  streakDays: 1,
};

const safeLoad = <T,>(key: string, fallback: T): T => {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

export function useStemQuestStore() {
  const [profile, setProfileState] = useState<ExplorerProfile | null>(() =>
    safeLoad<ExplorerProfile | null>(PROFILE_KEY, null)
  );
  const [progress, setProgressState] = useState<StemProgress>(() => {
    const loaded = safeLoad<StemProgress>(PROGRESS_KEY, INITIAL_PROGRESS);
    return {
      ...INITIAL_PROGRESS,
      ...loaded,
      circuitMilestones: { ...INITIAL_PROGRESS.circuitMilestones, ...(loaded.circuitMilestones || {}) },
      gravityMilestones: { ...INITIAL_PROGRESS.gravityMilestones, ...(loaded.gravityMilestones || {}) },
      rocketMilestones: { ...INITIAL_PROGRESS.rocketMilestones, ...(loaded.rocketMilestones || {}) },
    };
  });
  const [celebrationQueue, setCelebrationQueue] = useState<CelebrationEvent[]>([]);

  useEffect(() => {
    try {
      if (profile) {
        window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      } else {
        window.localStorage.removeItem(PROFILE_KEY);
      }
    } catch {
      // Storage unavailable (private mode, quota) — keep in-memory state working
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage write error
    }
  }, [progress]);

  const queueCelebration = useCallback((event: CelebrationEvent) => {
    setCelebrationQueue((prev) => [...prev, event]);
  }, []);

  const dismissCelebration = useCallback(() => {
    setCelebrationQueue((prev) => prev.slice(1));
  }, []);

  const saveProfile = useCallback((nextProfile: ExplorerProfile) => {
    setProfileState(nextProfile);
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setProfileState((prev) => {
      if (prev) return { ...prev, language: lang };
      return {
        nickname: lang === 'hi' ? 'अन्वेषक' : 'Explorer',
        avatar: 'astronaut',
        ageGroup: '11-12',
        interests: ['circuits', 'gravity', 'rockets'],
        language: lang,
        createdAt: new Date().toISOString(),
      };
    });
  }, []);

  const checkMilestoneAchieved = useCallback((p: StemProgress, milestoneKey: string): boolean => {
    const [group, key] = milestoneKey.split('.');
    if (group === 'circuit') {
      return Boolean(p.circuitMilestones[key as keyof StemProgress['circuitMilestones']]);
    }
    if (group === 'gravity') {
      return Boolean(p.gravityMilestones[key as keyof StemProgress['gravityMilestones']]);
    }
    if (group === 'rocket') {
      return Boolean(p.rocketMilestones[key as keyof StemProgress['rocketMilestones']]);
    }
    return false;
  }, []);

  const awardBadgeIfNew = (
    p: StemProgress,
    badgeId: string,
    lang: Language
  ): { next: StemProgress; event?: CelebrationEvent } => {
    if (p.earnedBadgeIds.includes(badgeId)) return { next: p };
    const def = BADGES.find((b) => b.id === badgeId);
    if (!def) return { next: p };
    return {
      next: {
        ...p,
        earnedBadgeIds: [...p.earnedBadgeIds, badgeId],
      },
      event: {
        id: `badge-${badgeId}-${Date.now()}`,
        title: lang === 'hi' ? `नया बैज: ${def.title.hi}` : `Badge Unlocked: ${def.title.en}`,
        subtitle: def.description[lang],
        xp: 0,
        stars: 1,
        badgeId,
      },
    };
  };

  const logExperiment = useCallback(
    (entry: {
      subject: SubjectId;
      title: string;
      summary: string;
      metrics: string;
      milestones?: Partial<
        StemProgress['circuitMilestones'] &
          StemProgress['gravityMilestones'] &
          StemProgress['rocketMilestones']
      >;
    }) => {
      const lang: Language = profile?.language || 'en';
      const newEvents: CelebrationEvent[] = [];

      setProgressState((prev) => {
        const logItem: ExperimentLog = {
          id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          subject: entry.subject,
          title: entry.title,
          summary: entry.summary,
          metrics: entry.metrics,
          timestamp: new Date().toISOString(),
        };

        let next: StemProgress = {
          ...prev,
          experimentHistory: [logItem, ...prev.experimentHistory].slice(0, 40),
          circuitMilestones: {
            ...prev.circuitMilestones,
            ...(entry.subject === 'circuits' ? entry.milestones : {}),
          },
          gravityMilestones: {
            ...prev.gravityMilestones,
            ...(entry.subject === 'gravity' ? entry.milestones : {}),
          },
          rocketMilestones: {
            ...prev.rocketMilestones,
            ...(entry.subject === 'rockets' ? entry.milestones : {}),
          },
        };

        // Award small first-time experiment discovery XP (only when a brand-new milestone triggers!)
        const milestoneAwardMap: Array<{ cond: boolean; badgeId: string; xp: number }> = [
          {
            cond: !prev.circuitMilestones.litSingleBulb && next.circuitMilestones.litSingleBulb,
            badgeId: 'first-spark',
            xp: 40,
          },
          {
            cond: !prev.circuitMilestones.testedInsulator && next.circuitMilestones.testedInsulator,
            badgeId: 'insulator-detective',
            xp: 40,
          },
          {
            cond: !prev.gravityMilestones.droppedOnMoon && next.gravityMilestones.droppedOnMoon,
            badgeId: 'moon-walker',
            xp: 40,
          },
          {
            cond: !prev.gravityMilestones.comparedVacuum && next.gravityMilestones.comparedVacuum,
            badgeId: 'galileo-star',
            xp: 40,
          },
          {
            cond: !prev.rocketMilestones.liftedOff && next.rocketMilestones.liftedOff,
            badgeId: 'liftoff-hero',
            xp: 40,
          },
          {
            cond: !prev.rocketMilestones.reachedSpace && next.rocketMilestones.reachedSpace,
            badgeId: 'space-pioneer',
            xp: 60,
          },
        ];

        const prevLevel = getLevelFromXp(prev.xp).current.level;
        for (const item of milestoneAwardMap) {
          if (item.cond) {
            next = {
              ...next,
              xp: next.xp + item.xp,
              stars: next.stars + 1,
            };
            const badged = awardBadgeIfNew(next, item.badgeId, lang);
            next = badged.next;
            if (badged.event) {
              newEvents.push({ ...badged.event, xp: item.xp });
            }
          }
        }

        const nextLevelInfo = getLevelFromXp(next.xp).current;
        if (nextLevelInfo.level > prevLevel) {
          newEvents.push({
            id: `lvl-${nextLevelInfo.level}-${Date.now()}`,
            title:
              lang === 'hi'
                ? `लेवल ${nextLevelInfo.level} पर पहुँचे!`
                : `Level Up: Level ${nextLevelInfo.level}!`,
            subtitle: nextLevelInfo.title[lang],
            xp: 0,
            stars: 2,
            isLevelUp: true,
            newLevel: nextLevelInfo.level,
          });
        }

        return next;
      });

      if (newEvents.length > 0) {
        setCelebrationQueue((prev) => [...prev, ...newEvents]);
      }
    },
    [profile?.language]
  );

  const passMissionCheck = useCallback((missionId: string) => {
    setProgressState((prev) => {
      if (prev.missionChecksPassed.includes(missionId)) return prev;
      return {
        ...prev,
        missionChecksPassed: [...prev.missionChecksPassed, missionId],
      };
    });
  }, []);

  const claimMissionReward = useCallback(
    (missionId: string): boolean => {
      const mission = MISSIONS.find((m) => m.id === missionId);
      if (!mission) return false;
      const lang: Language = profile?.language || 'en';
      let claimed = false;
      const events: CelebrationEvent[] = [];

      setProgressState((prev) => {
        // Strict duplicate reward prevention
        if (prev.completedMissionIds.includes(missionId)) return prev;
        const prevLevel = getLevelFromXp(prev.xp).current.level;
        let next: StemProgress = {
          ...prev,
          xp: prev.xp + mission.xpReward,
          stars: prev.stars + mission.starReward,
          completedMissionIds: [...prev.completedMissionIds, missionId],
        };
        claimed = true;

        events.push({
          id: `mission-${missionId}-${Date.now()}`,
          title:
            lang === 'hi'
              ? `मिशन पूरा: ${mission.title.hi}`
              : `Mission Complete: ${mission.title.en}`,
          subtitle:
            lang === 'hi'
              ? 'शाबाश वैज्ञानिक! अगला मिशन अब तैयार है।'
              : 'Great job, explorer! Your reward is safely saved in your passport.',
          xp: mission.xpReward,
          stars: mission.starReward,
        });

        if (next.completedMissionIds.length >= 3) {
          const badged = awardBadgeIfNew(next, 'mission-master', lang);
          next = badged.next;
          if (badged.event) events.push(badged.event);
        }

        const nextLevelInfo = getLevelFromXp(next.xp).current;
        if (nextLevelInfo.level > prevLevel) {
          events.push({
            id: `lvl-${nextLevelInfo.level}-${Date.now()}`,
            title:
              lang === 'hi'
                ? `लेवल ${nextLevelInfo.level} अनलॉक!`
                : `Level Up: Level ${nextLevelInfo.level}!`,
            subtitle: nextLevelInfo.title[lang],
            xp: 0,
            stars: 2,
            isLevelUp: true,
            newLevel: nextLevelInfo.level,
          });
        }

        return next;
      });

      if (events.length > 0) {
        setCelebrationQueue((prev) => [...prev, ...events]);
      }
      return claimed;
    },
    [profile?.language]
  );

  const recordQuizAttempt = useCallback(
    (payload: {
      topic: SubjectId | 'all';
      score: number;
      total: number;
      highestDifficulty: Difficulty;
      xpEarned: number;
    }) => {
      const lang: Language = profile?.language || 'en';
      const events: CelebrationEvent[] = [];

      setProgressState((prev) => {
        const prevLevel = getLevelFromXp(prev.xp).current.level;
        const attempt: QuizAttempt = {
          id: `quiz-${Date.now()}`,
          topic: payload.topic,
          score: payload.score,
          total: payload.total,
          highestDifficulty: payload.highestDifficulty,
          xpEarned: payload.xpEarned,
          timestamp: new Date().toISOString(),
        };

        let next: StemProgress = {
          ...prev,
          xp: prev.xp + payload.xpEarned,
          stars: prev.stars + (payload.score / Math.max(1, payload.total) >= 0.8 ? 2 : 1),
          quizHistory: [attempt, ...prev.quizHistory].slice(0, 30),
        };

        if (payload.score / Math.max(1, payload.total) >= 0.8) {
          const badged = awardBadgeIfNew(next, 'quiz-whiz', lang);
          next = badged.next;
          if (badged.event) events.push(badged.event);
        }

        const nextLevelInfo = getLevelFromXp(next.xp).current;
        if (nextLevelInfo.level > prevLevel) {
          events.push({
            id: `lvl-${nextLevelInfo.level}-${Date.now()}`,
            title:
              lang === 'hi'
                ? `लेवल ${nextLevelInfo.level} अनलॉक!`
                : `Level Up: Level ${nextLevelInfo.level}!`,
            subtitle: nextLevelInfo.title[lang],
            xp: 0,
            stars: 2,
            isLevelUp: true,
            newLevel: nextLevelInfo.level,
          });
        }

        return next;
      });

      if (events.length > 0) {
        setCelebrationQueue((prev) => [...prev, ...events]);
      }
    },
    [profile?.language]
  );

  const resetAllData = useCallback(() => {
    setProfileState(null);
    setProgressState({ ...INITIAL_PROGRESS, dailyMissionDate: getTodayKey() });
    setCelebrationQueue([]);
    try {
      window.localStorage.removeItem(PROFILE_KEY);
      window.localStorage.removeItem(PROGRESS_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const language: Language = profile?.language || 'en';
  const levelInfo = getLevelFromXp(progress.xp);

  const getDailyMission = useCallback(() => {
    const firstIncomplete = MISSIONS.find((m) => !progress.completedMissionIds.includes(m.id));
    if (firstIncomplete) return firstIncomplete;
    const dayIndex = new Date().getDate() % MISSIONS.length;
    return MISSIONS[dayIndex];
  }, [progress.completedMissionIds]);

  const isMissionUnlocked = useCallback(
    (missionId: string) => {
      const m = MISSIONS.find((item) => item.id === missionId);
      if (!m || !m.unlockRequirement) return true;
      return progress.completedMissionIds.includes(m.unlockRequirement.missionId);
    },
    [progress.completedMissionIds]
  );

  return {
    profile,
    progress,
    language,
    levelInfo,
    celebrationQueue,
    saveProfile,
    setLanguage,
    logExperiment,
    passMissionCheck,
    claimMissionReward,
    recordQuizAttempt,
    resetAllData,
    checkMilestoneAchieved,
    getDailyMission,
    isMissionUnlocked,
    queueCelebration,
    dismissCelebration,
  };
}
