import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Delete,
  Flag,
  HelpCircle,
  Send,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { AnsweredRecord, GameConfig, MathProblem } from '../types/math';
import { checkUserAnswer } from '../utils/answerCheck';
import { MathDiagram } from './MathDiagram';
import { MathText } from './MathText';
import { ExplanationPanel } from './ExplanationPanel';

interface PlayingViewProps {
  config: GameConfig;
  currentIndex: number;
  totalPlanned: number; // 0 if endless
  problem: MathProblem;
  score: number;
  streak: number;
  records: AnsweredRecord[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSubmitAnswer: (userAnswer: string, isCorrect: boolean, timeSpentSec: number) => void;
  onNextProblem: () => void;
  onFinishEarly: () => void;
}

const NUM_KEY_ROWS = [
  ['7', '8', '9', 'BACKSPACE'],
  ['4', '5', '6', 'CLEAR'],
  ['1', '2', '3', '-'],
  ['0', ',', '/', '+'],
];

const SYMBOL_BUTTONS = ['√', '±', '²', '(', ')', 'x', 'y', '='];

export const PlayingView: React.FC<PlayingViewProps> = ({
  config,
  currentIndex,
  totalPlanned,
  problem,
  score,
  streak,
  records,
  soundEnabled,
  onToggleSound,
  onSubmitAnswer,
  onNextProblem,
  onFinishEarly,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [hasAnswered, setHasAnswered] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [showCorrectExplanation, setShowCorrectExplanation] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Reset local state when problem changes
  useEffect(() => {
    setInputValue('');
    setHasAnswered(false);
    setWasCorrect(false);
    setShowCorrectExplanation(false);
    setElapsedSec(0);
    const t = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(t);
  }, [problem.id, currentIndex]);

  // Timer tick
  useEffect(() => {
    if (hasAnswered) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasAnswered, problem.id]);

  // Auto-submit on timeout
  useEffect(() => {
    if (config.timeLimitSec > 0 && !hasAnswered && elapsedSec >= config.timeLimitSec) {
      setHasAnswered(true);
      setWasCorrect(false);
      onSubmitAnswer('', false, config.timeLimitSec);
    }
  }, [config.timeLimitSec, elapsedSec, hasAnswered, onSubmitAnswer]);

  // Keyboard Enter -> next problem ONLY after already answered
  useEffect(() => {
    if (!hasAnswered) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onNextProblem();
      }
    };
    const timer = window.setTimeout(() => {
      window.addEventListener('keydown', onKeyDown);
    }, 50);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [hasAnswered, onNextProblem]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hasAnswered) return;
    const trimmed = inputValue.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }
    const ok = checkUserAnswer(problem, trimmed);
    setHasAnswered(true);
    setWasCorrect(ok);
    onSubmitAnswer(trimmed, ok, elapsedSec);
  };

  const handleSkip = () => {
    if (hasAnswered) return;
    setInputValue('');
    setHasAnswered(true);
    setWasCorrect(false);
    onSubmitAnswer('', false, elapsedSec);
  };

  const handleInsertSymbol = (sym: string) => {
    if (hasAnswered) return;
    const el = inputRef.current;
    if (!el) {
      setInputValue((prev) => prev + sym);
      return;
    }
    const start = el.selectionStart ?? inputValue.length;
    const end = el.selectionEnd ?? inputValue.length;
    const next = inputValue.slice(0, start) + sym + inputValue.slice(end);
    setInputValue(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = start + sym.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleBackspace = () => {
    if (hasAnswered) return;
    const el = inputRef.current;
    if (!el) {
      setInputValue((prev) => prev.slice(0, -1));
      return;
    }
    const start = el.selectionStart ?? inputValue.length;
    const end = el.selectionEnd ?? inputValue.length;
    if (start !== end) {
      const next = inputValue.slice(0, start) + inputValue.slice(end);
      setInputValue(next);
      window.requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start, start);
      });
    } else if (start > 0) {
      const next = inputValue.slice(0, start - 1) + inputValue.slice(start);
      setInputValue(next);
      window.requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start - 1, start - 1);
      });
    }
  };

  const handleClear = () => {
    if (hasAnswered) return;
    setInputValue('');
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const answeredCount = records.length;
  const correctCount = records.filter((r) => r.isCorrect).length;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 100;

  const remainingSec = config.timeLimitSec > 0 ? Math.max(0, config.timeLimitSec - elapsedSec) : null;
  const timerPercent =
    config.timeLimitSec > 0 && remainingSec !== null
      ? Math.round((remainingSec / config.timeLimitSec) * 100)
      : 100;

  const isLastPlanned = totalPlanned > 0 && currentIndex + 1 >= totalPlanned;

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Unobtrusive HUD Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div>
            <span className="text-slate-500 mr-1.5">問題</span>
            <span className="font-mono-tabular font-semibold text-slate-900">
              {currentIndex + 1}
              {totalPlanned > 0 ? ` / ${totalPlanned}` : '（エンドレス）'}
            </span>
          </div>
          <div>
            <span className="text-slate-500 mr-1.5">スコア</span>
            <span className="font-mono-tabular font-semibold text-blue-700">{score} pt</span>
          </div>
          <div>
            <span className="text-slate-500 mr-1.5">連続正解</span>
            <span className="font-mono-tabular font-semibold text-slate-900">{streak}</span>
          </div>
          <div className="hidden sm:block">
            <span className="text-slate-500 mr-1.5">正答率</span>
            <span className="font-mono-tabular font-semibold text-slate-900">{accuracy}%</span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {remainingSec !== null ? (
            <div
              className={`flex items-center gap-1.5 text-sm font-mono-tabular font-semibold ${
                remainingSec <= 10 ? 'text-red-600' : 'text-slate-700'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>残り {remainingSec}秒</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-sm font-mono-tabular text-slate-500">
              <Clock className="w-4 h-4" />
              <span>{elapsedSec}秒</span>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? '効果音をオフにする' : '効果音をオンにする'}
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onFinishEarly}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>終了する</span>
          </button>
        </div>
      </div>

      {/* Timer Bar if enabled */}
      {config.timeLimitSec > 0 && (
        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              timerPercent <= 20 ? 'bg-red-600' : 'bg-blue-700'
            }`}
            style={{ width: `${timerPercent}%` }}
          />
        </div>
      )}

      {/* Main Problem Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-8 space-y-6">
        {/* Clean Zero-Pill Metadata Kicker */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-500 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-slate-800">{problem.unitLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{problem.topicLabel}</span>
            <span aria-hidden="true">·</span>
            <span>
              {problem.difficulty === 'basic'
                ? '基礎レベル（入門）'
                : problem.difficulty === 'advanced'
                ? '発展レベル（難関入試）'
                : '標準レベル（公立入試）'}
            </span>
          </div>
          <span className="font-mono-tabular text-slate-600">配点 {problem.points} pt</span>
        </div>

        {/* Question + Optional SVG Diagram */}
        <div
          className={
            problem.diagram
              ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-center'
              : 'max-w-3xl'
          }
        >
          <div className={problem.diagram ? 'lg:col-span-7 space-y-4' : 'space-y-4'}>
            <h2 className="text-lg sm:text-xl font-medium text-slate-900 leading-relaxed">
              <MathText text={problem.question} />
            </h2>
          </div>

          {problem.diagram && (
            <div className="lg:col-span-5">
              <MathDiagram diagram={problem.diagram} />
            </div>
          )}
        </div>

        {/* Direct Input Form */}
        <form onSubmit={handleSubmit} className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="math-answer-input" className="text-xs font-semibold text-slate-700">
              答えを入力してください
            </label>
            {problem.answerHint && (
              <span className="text-xs text-slate-500">{problem.answerHint}</span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              ref={inputRef}
              id="math-answer-input"
              type="text"
              value={inputValue}
              disabled={hasAnswered}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="ここに答えを入力（例: 12, 3/4, 2√3）"
              autoComplete="off"
              className={`flex-1 min-h-[52px] px-4 py-3 text-lg sm:text-xl font-mono-tabular rounded-xl border outline-none transition-colors ${
                hasAnswered
                  ? wasCorrect
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                    : 'bg-red-50 border-red-600 text-red-950'
                  : 'bg-white border-slate-300 text-slate-900 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15'
              }`}
            />

            {!hasAnswered && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className="flex-1 sm:flex-initial min-h-[52px] px-6 py-3 text-sm sm:text-base font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-4 h-4" />
                  <span>解答する</span>
                </button>
                <button
                  type="button"
                  onClick={handleSkip}
                  className="min-h-[52px] px-4 py-3 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>パス</span>
                </button>
              </div>
            )}
          </div>

          {/* Numeric & Math Symbol Input Keypad */}
          {!hasAnswered && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 sm:p-4 space-y-3">
              <div className="flex flex-col md:flex-row gap-3">
                {/* Numeric 4x4 Grid */}
                <div className="grid grid-cols-4 gap-1.5 flex-1 max-w-md">
                  {NUM_KEY_ROWS.flat().map((key) => {
                    if (key === 'BACKSPACE') {
                      return (
                        <button
                          key={key}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={handleBackspace}
                          aria-label="1文字削除"
                          className="h-11 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 active:scale-[0.97] text-slate-700 font-medium flex items-center justify-center transition-all cursor-pointer"
                        >
                          <Delete className="w-4 h-4" />
                        </button>
                      );
                    }
                    if (key === 'CLEAR') {
                      return (
                        <button
                          key={key}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={handleClear}
                          className="h-11 rounded-lg border border-slate-200 bg-white hover:bg-red-50 hover:text-red-700 hover:border-red-200 active:scale-[0.97] text-slate-600 text-xs font-semibold transition-all cursor-pointer"
                        >
                          クリア
                        </button>
                      );
                    }
                    const isDigit = /^[0-9]$/.test(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleInsertSymbol(key)}
                        className={`h-11 rounded-lg border font-mono-tabular text-base font-semibold active:scale-[0.97] transition-all cursor-pointer ${
                          isDigit
                            ? 'bg-white border-slate-200 text-slate-900 hover:bg-slate-100'
                            : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {key}
                      </button>
                    );
                  })}
                </div>

                {/* Math Symbols Grid */}
                <div className="grid grid-cols-4 md:grid-cols-2 gap-1.5 md:w-44">
                  {SYMBOL_BUTTONS.map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleInsertSymbol(sym)}
                      className="h-11 rounded-lg border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-300 hover:text-blue-800 active:scale-[0.97] font-mono-tabular text-sm font-semibold text-slate-700 transition-all cursor-pointer"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Post-Answer Feedback & Automatic Wrong-Answer Explanation */}
        {hasAnswered && (
          <div className="pt-4 border-t border-slate-100 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {wasCorrect ? (
                <div className="flex items-center gap-2.5 text-emerald-800">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  <span className="font-semibold text-base">
                    正解！ +{records[records.length - 1]?.earnedPoints ?? problem.points} pt
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 text-red-800">
                  <XCircle className="w-5 h-5 text-red-700 shrink-0" />
                  <span className="font-semibold text-base">
                    {!inputValue.trim() ? '未解答 / 時間切れ · ' : '不正解 · '}
                    正しい答えは「
                    <MathText text={problem.answerDisplay} />
                    」です（間違い復習ノートに保存しました）
                  </span>
                </div>
              )}

              <div className="flex items-center gap-3 shrink-0">
                {wasCorrect && (
                  <button
                    type="button"
                    onClick={() => setShowCorrectExplanation((v) => !v)}
                    className="px-3.5 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{showCorrectExplanation ? '解説を閉じる' : '解説を見る'}</span>
                    {showCorrectExplanation ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={onNextProblem}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer"
                >
                  <span>{isLastPlanned ? '結果を見る' : '次の問題へ'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {(!wasCorrect || showCorrectExplanation) && (
              <ExplanationPanel
                problem={problem}
                userAnswer={inputValue}
                wasCorrect={wasCorrect}
                showAnswerComparison={!wasCorrect}
              />
            )}
          </div>
        )}
      </div>

      {/* Subtle Keyboard Hint */}
      <div className="text-center text-xs text-slate-400">
        キーボード操作：Enter キーで解答送信 · 解答後にもう一度 Enter キーで次の問題へ
      </div>
    </div>
  );
};
