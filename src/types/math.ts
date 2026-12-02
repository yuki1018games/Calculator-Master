export type UnitId = 'arithmetic' | 'numbers' | 'equations';

export type Difficulty = 'basic' | 'standard' | 'advanced';

export type DifficultyFilter = 'mix' | Difficulty;

export type UnitFilter = 'all' | UnitId;

export type DiagramSpec = {
  type: 'rectangle_path';
  width: number;
  height: number;
  pathWidth: number;
};

export interface MathProblem {
  id: string;
  unit: UnitId;
  unitLabel: string;
  topicLabel: string;
  difficulty: Difficulty;
  points: number;
  question: string;
  answerDisplay: string;
  acceptedAnswers: string[];
  allowUnorderedComma?: boolean;
  answerHint?: string;
  explanation: {
    formula?: string;
    steps: string[];
    keyPoint: string;
  };
  diagram?: DiagramSpec;
}

export interface GameConfig {
  questionCount: number; // 5 | 10 | 15 | 0 (0 = endless)
  unitFilter: UnitFilter;
  difficultyFilter: DifficultyFilter;
  timeLimitSec: number; // 0 = no limit, 60, 90
  mode: 'normal' | 'mistakes_retry';
}

export interface AnsweredRecord {
  problem: MathProblem;
  userAnswer: string; // empty if timed out or skipped
  isCorrect: boolean;
  timeSpentSec: number;
  earnedPoints: number;
}

export interface MistakeItem {
  id: string;
  problem: MathProblem;
  userAnswer: string;
  wrongCount: number;
  lastMissedAt: string;
}

export interface PlayerStats {
  totalAnswered: number;
  totalCorrect: number;
  bestStreak: number;
  highScore: number;
}

export type GameView = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY' | 'MISTAKES_REVIEW' | 'UNIT_GUIDE';
