import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, RotateCcw, Sparkles, Trophy, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS, SUBJECT_INFO } from '../data/content';
import { Difficulty, Language, QuizQuestion, SubjectId } from '../types';

interface QuizLabProps {
  language: Language;
  onRecordQuiz: (payload: {
    topic: SubjectId | 'all';
    score: number;
    total: number;
    highestDifficulty: Difficulty;
    xpEarned: number;
  }) => void;
}

const TOTAL_QUESTIONS = 6;
const DIFF_ORDER: Difficulty[] = ['beginner', 'intermediate', 'advanced'];

const DIFF_LABEL: Record<Difficulty, { en: string; hi: string }> = {
  beginner: { en: 'Beginner', hi: 'शुरुआती' },
  intermediate: { en: 'Intermediate', hi: 'मध्यम' },
  advanced: { en: 'Advanced', hi: 'उन्नत' },
};

export const QuizLab: React.FC<QuizLabProps> = ({ language, onRecordQuiz }) => {
  const hi = language === 'hi';

  const [topic, setTopic] = useState<'all' | SubjectId>('all');
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>('setup');
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [highestDifficulty, setHighestDifficulty] = useState<Difficulty>('beginner');
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [currentQ, setCurrentQ] = useState<QuizQuestion | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [questionNum, setQuestionNum] = useState(1);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [wrongStreak, setWrongStreak] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);

  const pickNextQuestion = (
    targetTopic: 'all' | SubjectId,
    targetDiff: Difficulty,
    alreadyUsed: string[]
  ): QuizQuestion | null => {
    const pool = targetTopic === 'all' ? QUIZ_QUESTIONS : QUIZ_QUESTIONS.filter((q) => q.subject === targetTopic);
    const exact = pool.filter((q) => q.difficulty === targetDiff && !alreadyUsed.includes(q.id));
    if (exact.length > 0) return exact[Math.floor(Math.random() * exact.length)];
    const anyUnused = pool.filter((q) => !alreadyUsed.includes(q.id));
    if (anyUnused.length > 0) return anyUnused[Math.floor(Math.random() * anyUnused.length)];
    return null;
  };

  const startQuiz = (selectedTopic: 'all' | SubjectId) => {
    setTopic(selectedTopic);
    const startDiff: Difficulty = 'beginner';
    const first = pickNextQuestion(selectedTopic, startDiff, []);
    if (!first) return;

    setDifficulty(startDiff);
    setHighestDifficulty(startDiff);
    setUsedIds([first.id]);
    setCurrentQ(first);
    setSelectedIdx(null);
    setAnswered(false);
    setShowHint(false);
    setQuestionNum(1);
    setScore(0);
    setStreak(0);
    setWrongStreak(0);
    setXpEarned(0);
    setPhase('playing');
  };

  const submitAnswer = () => {
    if (!currentQ || selectedIdx === null || answered) return;
    const isCorrect = selectedIdx === currentQ.correctIndex;
    setAnswered(true);

    if (isCorrect) {
      const gain = currentQ.difficulty === 'advanced' ? 35 : currentQ.difficulty === 'intermediate' ? 25 : 20;
      setScore((s) => s + 1);
      setXpEarned((x) => x + gain);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setWrongStreak(0);

      // Adaptive promotion after 2 right in a row
      if (nextStreak >= 2) {
        const idx = DIFF_ORDER.indexOf(difficulty);
        if (idx < DIFF_ORDER.length - 1) {
          const promoted = DIFF_ORDER[idx + 1];
          setDifficulty(promoted);
          if (DIFF_ORDER.indexOf(promoted) > DIFF_ORDER.indexOf(highestDifficulty)) {
            setHighestDifficulty(promoted);
          }
          setStreak(0);
        }
      }
    } else {
      const nextWrong = wrongStreak + 1;
      setWrongStreak(nextWrong);
      setStreak(0);
      // Gentle adaptive step down after 2 wrong in a row
      if (nextWrong >= 2) {
        const idx = DIFF_ORDER.indexOf(difficulty);
        if (idx > 0) {
          setDifficulty(DIFF_ORDER[idx - 1]);
          setWrongStreak(0);
        }
      }
    }
  };

  const nextStep = () => {
    if (questionNum >= TOTAL_QUESTIONS) {
      setPhase('summary');
      onRecordQuiz({
        topic,
        score,
        total: TOTAL_QUESTIONS,
        highestDifficulty,
        xpEarned,
      });
      return;
    }

    const nextQ = pickNextQuestion(topic, difficulty, usedIds);
    if (!nextQ) {
      setPhase('summary');
      onRecordQuiz({
        topic,
        score,
        total: questionNum,
        highestDifficulty,
        xpEarned,
      });
      return;
    }

    setUsedIds((prev) => [...prev, nextQ.id]);
    setCurrentQ(nextQ);
    setSelectedIdx(null);
    setAnswered(false);
    setShowHint(false);
    setQuestionNum((n) => n + 1);
  };

  if (phase === 'setup') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="space-y-2 text-center max-w-2xl mx-auto">
          <p className="text-sm font-semibold text-violet-700">
            {hi ? 'स्मार्ट स्तर बदलने वाला क्विज़' : 'Adaptive Science Quiz'}
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 text-balance">
            {hi ? 'अपने दिमाग की विज्ञान परीक्षा लो!' : 'Challenge Yourself & Adapt Your Level'}
          </h1>
          <p className="text-slate-600">
            {hi
              ? 'लगातार 2 सही उत्तर देने पर कठिनाई का स्तर बढ़ता है (शुरुआती → मध्यम → उन्नत)।'
              : 'Get 2 in a row right and the quiz automatically steps up: Beginner → Intermediate → Advanced.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {([
            {
              id: 'all',
              title: hi ? 'मिश्रित STEM क्विज़' : 'All Topics Mix',
              desc: hi ? 'सर्किट, गुरुत्वाकर्षण और रॉकेट का शानदार मेल' : 'A balanced mix of Circuits, Gravity, and Rockets.',
            },
            {
              id: 'circuits',
              title: SUBJECT_INFO.circuits.short[language],
              desc: SUBJECT_INFO.circuits.tagline[language],
            },
            {
              id: 'gravity',
              title: SUBJECT_INFO.gravity.short[language],
              desc: SUBJECT_INFO.gravity.tagline[language],
            },
            {
              id: 'rockets',
              title: SUBJECT_INFO.rockets.short[language],
              desc: SUBJECT_INFO.rockets.tagline[language],
            },
          ] as const).map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => startQuiz(card.id)}
              className="text-left bg-white rounded-3xl p-6 border-2 border-slate-200 hover:border-violet-500 shadow-sm hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between space-y-4"
            >
              <div className="space-y-1.5">
                <h2 className="font-display font-bold text-xl text-slate-900">{card.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-sm font-bold text-violet-700">
                <span>{hi ? 'क्विज़ शुरू करें' : 'Start 6-Question Quiz'}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const pct = Math.round((score / TOTAL_QUESTIONS) * 100);
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-6 shadow-sm">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-600 to-sky-500 text-white mx-auto flex items-center justify-center shadow-md">
            <Trophy className="w-10 h-10" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display font-bold text-3xl text-slate-900">
              {pct >= 80
                ? hi
                  ? 'शानदार प्रदर्शन!'
                  : 'Awesome Science Brain!'
                : hi
                ? 'अच्छी कोशिश, खोजी!'
                : 'Great Practice Run!'}
            </h1>
            <p className="text-slate-600 text-sm">
              {hi
                ? 'आपका स्कोर लर्निंग पासपोर्ट में सुरक्षित हो गया है।'
                : 'Your score and XP have been recorded in your Learning Passport.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 py-4 px-3 rounded-2xl bg-violet-50 border border-violet-100">
            <div>
              <div className="font-mono font-bold text-2xl tabular-nums text-violet-800">
                {score}/{TOTAL_QUESTIONS}
              </div>
              <div className="text-xs text-slate-600">{hi ? 'स्कोर' : 'Score'}</div>
            </div>
            <div>
              <div className="font-mono font-bold text-2xl tabular-nums text-amber-700">
                +{xpEarned}
              </div>
              <div className="text-xs text-slate-600">XP</div>
            </div>
            <div>
              <div className="font-bold text-base text-sky-800 mt-1">
                {DIFF_LABEL[highestDifficulty][language]}
              </div>
              <div className="text-xs text-slate-600">{hi ? 'उच्चतम स्तर' : 'Top Level'}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-center">
            <button
              type="button"
              onClick={() => startQuiz(topic)}
              className="px-6 py-3 rounded-2xl bg-violet-700 hover:bg-violet-800 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{hi ? 'फिर से खेलें' : 'Play Again'}</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="px-6 py-3 rounded-2xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-sm cursor-pointer"
            >
              {hi ? 'विषय बदलें' : 'Choose Topic'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQ) return null;

  const isCorrect = selectedIdx === currentQ.correctIndex;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      {/* Progress & Adaptive Level Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="font-semibold text-slate-700 font-mono tabular-nums">
          {hi ? `प्रश्न ${questionNum} / ${TOTAL_QUESTIONS}` : `Question ${questionNum} of ${TOTAL_QUESTIONS}`}
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold text-slate-600">
          <span>
            {hi ? 'वर्तमान स्तर:' : 'Adaptive Level:'}{' '}
            <strong className="text-violet-700">{DIFF_LABEL[currentQ.difficulty][language]}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-amber-700">+{xpEarned} XP</span>
        </div>
      </div>

      <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-violet-600 to-sky-500 transition-all duration-300"
          style={{ width: `${(questionNum / TOTAL_QUESTIONS) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-xs font-semibold text-slate-500">
          {SUBJECT_INFO[currentQ.subject].short[language]} · {DIFF_LABEL[currentQ.difficulty][language]}
        </div>

        <h2 className="font-display font-bold text-2xl text-slate-900 leading-snug">
          {currentQ.question[language]}
        </h2>

        <div className="space-y-3">
          {currentQ.options.map((opt, idx) => {
            const isPicked = selectedIdx === idx;
            let styles = 'border-slate-200 bg-white text-slate-800 hover:border-violet-400';
            if (answered) {
              if (idx === currentQ.correctIndex) {
                styles = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
              } else if (isPicked) {
                styles = 'border-rose-400 bg-rose-50 text-rose-950';
              } else {
                styles = 'border-slate-200 bg-slate-50 text-slate-500';
              }
            } else if (isPicked) {
              styles = 'border-violet-600 bg-violet-50 text-violet-950 font-semibold';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => setSelectedIdx(idx)}
                className={`w-full text-left px-5 py-4 rounded-2xl border-2 text-base transition-all flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${styles}`}
              >
                <span>{opt[language]}</span>
                {answered && idx === currentQ.correctIndex && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
                {answered && isPicked && idx !== currentQ.correctIndex && (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Hint toggle before answering */}
        {!answered && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="text-xs font-semibold text-sky-700 hover:underline inline-flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{showHint ? (hi ? 'संकेत छुपाएँ' : 'Hide Hint') : (hi ? 'Nova से संकेत लें' : 'Need a Hint?')}</span>
            </button>
            {showHint && (
              <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
                {currentQ.hint[language]}
              </div>
            )}
          </div>
        )}

        {/* Explanation feedback */}
        {answered && (
          <div
            className={`p-4 rounded-2xl border text-sm leading-relaxed space-y-1 ${
              isCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div className="font-bold flex items-center gap-1.5">
              {isCorrect ? <Sparkles className="w-4 h-4 text-emerald-600" /> : null}
              <span>
                {isCorrect
                  ? hi
                    ? 'शाबाश! बिल्कुल सही उत्तर।'
                    : 'Spot on! Correct answer.'
                  : hi
                  ? 'लगभग पहुँच गए! सही कारण यहाँ देखें:'
                  : 'Good try! Here’s why:'}
              </span>
            </div>
            <p>{currentQ.explanation[language]}</p>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          {!answered ? (
            <button
              type="button"
              onClick={submitAnswer}
              disabled={selectedIdx === null}
              className="px-7 py-3.5 rounded-2xl bg-violet-700 hover:bg-violet-800 disabled:opacity-50 text-white font-bold text-sm cursor-pointer"
            >
              {hi ? 'उत्तर लॉक करें' : 'Submit Answer'}
            </button>
          ) : (
            <button
              type="button"
              onClick={nextStep}
              className="px-7 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>
                {questionNum >= TOTAL_QUESTIONS
                  ? hi
                    ? 'परिणाम देखें'
                    : 'See My Results'
                  : hi
                  ? 'अगला प्रश्न'
                  : 'Next Question'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
