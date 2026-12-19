export type Language = 'en' | 'hi';

export type AgeGroup = '8-10' | '11-12' | '13-14';

export type SubjectId = 'circuits' | 'gravity' | 'rockets';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type ViewId =
  | 'landing'
  | 'profile'
  | 'dashboard'
  | 'circuits'
  | 'gravity'
  | 'rockets'
  | 'missions'
  | 'quizzes'
  | 'passport'
  | 'nova';

export type AvatarId = 'astronaut' | 'inventor' | 'botanist' | 'coder' | 'pilot' | 'stargazer';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface ExplorerProfile {
  nickname: string;
  avatar: AvatarId;
  ageGroup: AgeGroup;
  interests: SubjectId[];
  language: Language;
  createdAt: string;
}

export interface ExperimentLog {
  id: string;
  subject: SubjectId;
  title: string;
  summary: string;
  metrics: string;
  timestamp: string;
  missionTag?: string;
}

export interface QuizAttempt {
  id: string;
  topic: SubjectId | 'all';
  score: number;
  total: number;
  highestDifficulty: Difficulty;
  xpEarned: number;
  timestamp: string;
}

export interface CelebrationEvent {
  id: string;
  title: string;
  subtitle: string;
  xp: number;
  stars: number;
  badgeId?: string;
  isLevelUp?: boolean;
  newLevel?: number;
}

export interface StemProgress {
  xp: number;
  stars: number;
  completedMissionIds: string[];
  earnedBadgeIds: string[];
  missionChecksPassed: string[];
  experimentHistory: ExperimentLog[];
  quizHistory: QuizAttempt[];
  circuitMilestones: {
    litSingleBulb: boolean;
    testedInsulator: boolean;
    litSeriesHighVoltage: boolean;
  };
  gravityMilestones: {
    droppedOnEarth: boolean;
    droppedOnMoon: boolean;
    droppedOnMars: boolean;
    comparedVacuum: boolean;
  };
  rocketMilestones: {
    liftedOff: boolean;
    reachedStratosphere: boolean;
    reachedSpace: boolean;
    testedHeavyFailure: boolean;
  };
  dailyMissionDate: string;
  streakDays: number;
}

export interface MissionDef {
  id: string;
  subject: SubjectId;
  order: number;
  title: BilingualText;
  subtitle: BilingualText;
  difficulty: Difficulty;
  xpReward: number;
  starReward: number;
  unlockRequirement?: {
    missionId: string;
    label: BilingualText;
  };
  steps: BilingualText[];
  experimentGoalText: BilingualText;
  knowledgeCheck: {
    question: BilingualText;
    options: BilingualText[];
    correctIndex: number;
    explanation: BilingualText;
  };
  milestoneKey: string;
}

export interface QuizQuestion {
  id: string;
  subject: SubjectId;
  difficulty: Difficulty;
  question: BilingualText;
  options: BilingualText[];
  correctIndex: number;
  hint: BilingualText;
  explanation: BilingualText;
}

export interface BadgeDef {
  id: string;
  title: BilingualText;
  description: BilingualText;
  subject: SubjectId | 'general';
  color: string;
}

export interface NovaMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'gemini' | 'builtin_guide' | 'error';
  notice?: string;
  timestamp: string;
}
