/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bot } from 'lucide-react';
import { useStemQuestStore } from './hooks/useStemQuestStore';
import { ExplorerProfile, ViewId } from './types';
import { TopNav } from './components/TopNav';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { ProfileSetup } from './components/ProfileSetup';
import { Dashboard } from './components/Dashboard';
import { CircuitBuilder } from './components/CircuitBuilder';
import { GravityLab } from './components/GravityLab';
import { RocketLaunchLab } from './components/RocketLaunchLab';
import { MissionCenter } from './components/MissionCenter';
import { QuizLab } from './components/QuizLab';
import { NovaBuddyPage } from './components/NovaBuddyPage';
import { LearningPassport } from './components/LearningPassport';
import { CelebrationOverlay } from './components/CelebrationOverlay';

export default function App() {
  const store = useStemQuestStore();
  const [view, setView] = useState<ViewId>(store.profile ? 'dashboard' : 'landing');
  const [novaSeedQuestion, setNovaSeedQuestion] = useState<string | undefined>(undefined);
  const [novaContextLabel, setNovaContextLabel] = useState<string>('STEMQuest AI');

  const navigate = (next: ViewId) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProfile = (profile: ExplorerProfile) => {
    store.saveProfile(profile);
    navigate('dashboard');
  };

  const handleAskNova = (question: string, context: string) => {
    setNovaContextLabel(context);
    setNovaSeedQuestion(question);
    navigate('nova');
  };

  const handleReset = () => {
    store.resetAllData();
    navigate('landing');
  };

  const activeCelebration = store.celebrationQueue[0] || null;
  const hi = store.language === 'hi';

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f7fc] text-[#181a38]">
      <TopNav
        currentView={view}
        onNavigate={navigate}
        profile={store.profile}
        language={store.language}
        xp={store.progress.xp}
        level={store.levelInfo.current.level}
      />

      <main className="flex-1">
        {view === 'landing' && (
          <LandingPage
            language={store.language}
            profile={store.profile}
            onNavigate={navigate}
            onToggleLanguage={store.setLanguage}
          />
        )}

        {view === 'profile' && (
          <ProfileSetup
            existingProfile={store.profile}
            language={store.language}
            onSave={handleSaveProfile}
            onCancel={store.profile ? () => navigate('dashboard') : () => navigate('landing')}
          />
        )}

        {view === 'dashboard' && (
          <Dashboard
            profile={store.profile}
            progress={store.progress}
            language={store.language}
            levelInfo={store.levelInfo}
            dailyMission={store.getDailyMission()}
            onNavigate={navigate}
          />
        )}

        {view === 'circuits' && (
          <CircuitBuilder
            language={store.language}
            progress={store.progress}
            onLogExperiment={store.logExperiment}
            onNavigate={navigate}
            onAskNova={(q) => handleAskNova(q, 'Circuit Builder Lab')}
          />
        )}

        {view === 'gravity' && (
          <GravityLab
            language={store.language}
            progress={store.progress}
            onLogExperiment={store.logExperiment}
            onNavigate={navigate}
            onAskNova={(q) => handleAskNova(q, 'Gravity Lab')}
          />
        )}

        {view === 'rockets' && (
          <RocketLaunchLab
            language={store.language}
            progress={store.progress}
            onLogExperiment={store.logExperiment}
            onNavigate={navigate}
            onAskNova={(q) => handleAskNova(q, 'Rocket Launch Simulator')}
          />
        )}

        {view === 'missions' && (
          <MissionCenter
            language={store.language}
            progress={store.progress}
            checkMilestoneAchieved={store.checkMilestoneAchieved}
            isMissionUnlocked={store.isMissionUnlocked}
            onPassCheck={store.passMissionCheck}
            onClaimReward={store.claimMissionReward}
            onNavigate={navigate}
          />
        )}

        {view === 'quizzes' && (
          <QuizLab
            language={store.language}
            onRecordQuiz={store.recordQuizAttempt}
          />
        )}

        {view === 'nova' && (
          <NovaBuddyPage
            language={store.language}
            profile={store.profile}
            initialQuestion={novaSeedQuestion}
            onClearInitialQuestion={() => setNovaSeedQuestion(undefined)}
            contextLabel={novaContextLabel}
          />
        )}

        {view === 'passport' && (
          <LearningPassport
            profile={store.profile}
            progress={store.progress}
            language={store.language}
            levelInfo={store.levelInfo}
            onNavigate={navigate}
            onResetAll={handleReset}
          />
        )}
      </main>

      <Footer language={store.language} onNavigate={navigate} />

      {/* Floating Nova Quick-Help Button (hidden when already on Nova page) */}
      {view !== 'nova' && (
        <button
          type="button"
          onClick={() => navigate('nova')}
          aria-label={hi ? 'Nova विज्ञान मित्र खोलें' : 'Ask Nova AI Science Buddy'}
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-violet-700 hover:bg-violet-800 text-white font-bold text-sm shadow-xl transition-transform hover:scale-105 cursor-pointer"
        >
          <Bot className="w-5 h-5" />
          <span className="hidden sm:inline">{hi ? 'Nova से पूछें' : 'Ask Nova'}</span>
        </button>
      )}

      {/* Reward & Level-Up Celebrations */}
      <CelebrationOverlay
        event={activeCelebration}
        language={store.language}
        onDismiss={store.dismissCelebration}
      />
    </div>
  );
}
