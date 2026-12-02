import { useCallback, useEffect, useState } from 'react';
import { generateProblem, generateProblemSet } from './data/mathGenerator';
import {
  AnsweredRecord,
  GameConfig,
  GameView,
  MathProblem,
  MistakeItem,
  PlayerStats,
  UnitId,
} from './types/math';
import { soundFX } from './utils/sound';
import { TopBar } from './components/TopBar';
import { TitleMenuView } from './components/TitleMenuView';
import { PlayingView } from './components/PlayingView';
import { RoundSummaryView } from './components/RoundSummaryView';
import { MistakesView } from './components/MistakesView';
import { UnitGuideView } from './components/UnitGuideView';

const STORAGE_MISTAKES_KEY = 'hs_math_quiz_mistakes_v1';
const STORAGE_STATS_KEY = 'hs_math_quiz_stats_v1';

const DEFAULT_STATS: PlayerStats = {
  totalAnswered: 0,
  totalCorrect: 0,
  bestStreak: 0,
  highScore: 0,
};

const DEFAULT_CONFIG: GameConfig = {
  questionCount: 10,
  unitFilter: 'all',
  difficultyFilter: 'basic',
  timeLimitSec: 0,
  mode: 'normal',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<GameView>('TITLE_MENU');
  const [config, setConfig] = useState<GameConfig>(DEFAULT_CONFIG);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [stats, setStats] = useState<PlayerStats>(() =>
    loadFromStorage<PlayerStats>(STORAGE_STATS_KEY, DEFAULT_STATS)
  );
  const [mistakes, setMistakes] = useState<MistakeItem[]>(() =>
    loadFromStorage<MistakeItem[]>(STORAGE_MISTAKES_KEY, []).filter(
      (m) =>
        typeof m.problem?.answerDisplay === 'string' &&
        (m.problem.unit === 'arithmetic' ||
          m.problem.unit === 'numbers' ||
          m.problem.unit === 'equations')
    )
  );

  // Active session state
  const [problems, setProblems] = useState<MathProblem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [records, setRecords] = useState<AnsweredRecord[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_MISTAKES_KEY, JSON.stringify(mistakes));
    } catch {
      // ignore storage quota errors
    }
  }, [mistakes]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STATS_KEY, JSON.stringify(stats));
    } catch {
      // ignore storage quota errors
    }
  }, [stats]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundFX.setEnabled(next);
      return next;
    });
  }, []);

  const handleUpdateConfig = useCallback((partial: Partial<GameConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  }, []);

  const startSession = useCallback(
    (override?: Partial<GameConfig>, customProblems?: MathProblem[]) => {
      const nextConfig: GameConfig = { ...config, ...override };
      setConfig(nextConfig);

      let initialProblems: MathProblem[];
      if (customProblems && customProblems.length > 0) {
        initialProblems = customProblems;
        nextConfig.questionCount = customProblems.length;
        setConfig(nextConfig);
      } else {
        const countToGen = nextConfig.questionCount > 0 ? nextConfig.questionCount : 1;
        initialProblems = generateProblemSet(
          countToGen,
          nextConfig.unitFilter,
          nextConfig.difficultyFilter
        );
      }

      setProblems(initialProblems);
      setCurrentIndex(0);
      setRecords([]);
      setScore(0);
      setStreak(0);
      setMaxStreak(0);
      setView('PLAYING');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [config]
  );

  const handleStartMistakeQuiz = useCallback(
    (targetList?: MistakeItem[]) => {
      const source = targetList && targetList.length > 0 ? targetList : mistakes;
      if (source.length === 0) return;
      const customProblems = source.map((m) => m.problem);
      startSession({ mode: 'mistakes_retry', questionCount: customProblems.length }, customProblems);
    },
    [mistakes, startSession]
  );

  const handleRetryWrongFromSummary = useCallback(
    (wrongRecords: AnsweredRecord[]) => {
      if (wrongRecords.length === 0) return;
      const customProblems = wrongRecords.map((r) => r.problem);
      startSession({ mode: 'mistakes_retry', questionCount: customProblems.length }, customProblems);
    },
    [startSession]
  );

  const handleSubmitAnswer = useCallback(
    (userAnswer: string, isCorrect: boolean, timeSpentSec: number) => {
      const currentProblem = problems[currentIndex];
      if (!currentProblem) return;

      const nextStreak = isCorrect ? streak + 1 : 0;
      const streakBonus = isCorrect && nextStreak >= 2 ? Math.min(50, (nextStreak - 1) * 15) : 0;
      const earnedPoints = isCorrect ? currentProblem.points + streakBonus : 0;

      if (isCorrect) {
        soundFX.playCorrect();
      } else {
        soundFX.playWrong();
      }

      const nextScore = score + earnedPoints;
      const nextMaxStreak = Math.max(maxStreak, nextStreak);

      setScore(nextScore);
      setStreak(nextStreak);
      setMaxStreak(nextMaxStreak);
      setRecords((prev) => [
        ...prev,
        {
          problem: currentProblem,
          userAnswer,
          isCorrect,
          timeSpentSec,
          earnedPoints,
        },
      ]);

      // Update cumulative stats
      setStats((prev) => ({
        totalAnswered: prev.totalAnswered + 1,
        totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        highScore: Math.max(prev.highScore, nextScore),
      }));

      // Save or graduate from Mistake Notebook
      if (!isCorrect) {
        setMistakes((prev) => {
          const existingIdx = prev.findIndex((m) => m.id === currentProblem.id);
          const nowIso = new Date().toISOString();
          if (existingIdx >= 0) {
            const copy = [...prev];
            copy[existingIdx] = {
              ...copy[existingIdx],
              userAnswer,
              wrongCount: copy[existingIdx].wrongCount + 1,
              lastMissedAt: nowIso,
            };
            return copy;
          }
          const newItem: MistakeItem = {
            id: currentProblem.id,
            problem: currentProblem,
            userAnswer,
            wrongCount: 1,
            lastMissedAt: nowIso,
          };
          return [newItem, ...prev];
        });
      } else if (config.mode === 'mistakes_retry') {
        setMistakes((prev) => prev.filter((m) => m.id !== currentProblem.id));
      }
    },
    [problems, currentIndex, streak, score, maxStreak, config.mode]
  );

  const finishRound = useCallback(() => {
    soundFX.playComplete();
    setView('ROUND_SUMMARY');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNextProblem = useCallback(() => {
    const isEndless = config.questionCount === 0 && config.mode === 'normal';
    if (isEndless) {
      const recentTopics = problems.slice(-3).map((p) => p.topicLabel);
      const nextProb = generateProblem(config.unitFilter, config.difficultyFilter, recentTopics);
      setProblems((prev) => [...prev, nextProb]);
      setCurrentIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (currentIndex + 1 >= problems.length) {
      finishRound();
    } else {
      setCurrentIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [config, currentIndex, problems, finishRound]);

  const handleRemoveMistake = useCallback((id: string) => {
    setMistakes((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const handleClearMistakes = useCallback(() => {
    setMistakes([]);
  }, []);

  const handleTopBarPrimary = useCallback(() => {
    if (view === 'PLAYING') {
      finishRound();
    } else {
      startSession({ mode: 'normal' });
    }
  }, [view, finishRound, startSession]);

  const handlePracticeUnit = useCallback(
    (unit: UnitId) => {
      startSession({ unitFilter: unit, mode: 'normal' });
    },
    [startSession]
  );

  const currentProblem = problems[currentIndex];

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f7f9] text-slate-900">
      <TopBar
        currentView={view}
        mistakeCount={mistakes.length}
        onNavigate={(nextView) => {
          setView(nextView);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onPrimaryAction={handleTopBarPrimary}
      />

      <main className="flex-1 px-4 sm:px-6 py-6 sm:py-9">
        {view === 'TITLE_MENU' && (
          <TitleMenuView
            config={config}
            stats={stats}
            mistakes={mistakes}
            soundEnabled={soundEnabled}
            onUpdateConfig={handleUpdateConfig}
            onToggleSound={handleToggleSound}
            onStartGame={(override) => startSession(override)}
            onStartMistakeQuiz={() => handleStartMistakeQuiz()}
            onNavigate={setView}
          />
        )}

        {view === 'PLAYING' && currentProblem && (
          <PlayingView
            config={config}
            currentIndex={currentIndex}
            totalPlanned={config.mode === 'mistakes_retry' ? problems.length : config.questionCount}
            problem={currentProblem}
            score={score}
            streak={streak}
            records={records}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onSubmitAnswer={handleSubmitAnswer}
            onNextProblem={handleNextProblem}
            onFinishEarly={finishRound}
          />
        )}

        {view === 'ROUND_SUMMARY' && (
          <RoundSummaryView
            records={records}
            totalScore={score}
            maxStreak={maxStreak}
            onRetryMistakes={handleRetryWrongFromSummary}
            onPlayAgain={() => startSession({ mode: 'normal' })}
            onBackHome={() => setView('TITLE_MENU')}
          />
        )}

        {view === 'MISTAKES_REVIEW' && (
          <MistakesView
            mistakes={mistakes}
            onRemoveMistake={handleRemoveMistake}
            onClearAll={handleClearMistakes}
            onStartMistakeQuiz={(filtered) => handleStartMistakeQuiz(filtered)}
            onStartNormalQuiz={() => startSession({ mode: 'normal' })}
          />
        )}

        {view === 'UNIT_GUIDE' && <UnitGuideView onPracticeUnit={handlePracticeUnit} />}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 px-4 sm:px-6 text-center text-xs text-slate-500">
        基礎計算マスター · 四則演算・数と式・方程式ランダム出題・ステップ解説付き学習ゲーム
      </footer>
    </div>
  );
}
