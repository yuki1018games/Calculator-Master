import React from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { AnsweredRecord, UnitId } from '../types/math';
import { UNIT_META } from '../data/mathGenerator';
import { MathDiagram } from './MathDiagram';
import { MathText } from './MathText';
import { ExplanationPanel } from './ExplanationPanel';

interface RoundSummaryViewProps {
  records: AnsweredRecord[];
  totalScore: number;
  maxStreak: number;
  onRetryMistakes: (wrongProblems: AnsweredRecord[]) => void;
  onPlayAgain: () => void;
  onBackHome: () => void;
}

export const RoundSummaryView: React.FC<RoundSummaryViewProps> = ({
  records,
  totalScore,
  maxStreak,
  onRetryMistakes,
  onPlayAgain,
  onBackHome,
}) => {
  const totalCount = records.length;
  const correctCount = records.filter((r) => r.isCorrect).length;
  const wrongRecords = records.filter((r) => !r.isCorrect);
  const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const avgSec =
    totalCount > 0
      ? Math.round(records.reduce((sum, r) => sum + r.timeSpentSec, 0) / totalCount)
      : 0;

  // Unit breakdown
  const unitBuckets = (Object.keys(UNIT_META) as UnitId[])
    .map((unitId) => {
      const items = records.filter((r) => r.problem.unit === unitId);
      if (items.length === 0) return null;
      const right = items.filter((r) => r.isCorrect).length;
      return {
        unitId,
        label: UNIT_META[unitId].label,
        total: items.length,
        right,
      };
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Score Summary Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="text-xs sm:text-sm text-slate-500">演習結果レポート</div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {accuracy === 100 && totalCount > 0
                ? '全問正解！見事な実力です'
                : accuracy >= 70
                ? '合格圏内！間違えた問題を確認しよう'
                : '弱点発見！解説を読んで基礎を固めよう'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {wrongRecords.length > 0 && (
              <button
                type="button"
                onClick={() => onRetryMistakes(wrongRecords)}
                className="px-4 py-2.5 text-sm font-semibold text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100/70 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>間違えた問題だけ再挑戦 ({wrongRecords.length}問)</span>
              </button>
            )}
            <button
              type="button"
              onClick={onPlayAgain}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              もう一度挑戦
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>ホームへ</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500">獲得スコア</div>
            <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-blue-700 mt-1">
              {totalScore} <span className="text-sm font-normal text-slate-500">pt</span>
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500">正答率</div>
            <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {accuracy}%{' '}
              <span className="text-sm font-normal text-slate-500">
                ({correctCount}/{totalCount})
              </span>
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500">最大連続正解</div>
            <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {maxStreak} <span className="text-sm font-normal text-slate-500">問</span>
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500">平均解答時間</div>
            <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {avgSec} <span className="text-sm font-normal text-slate-500">秒</span>
            </div>
          </div>
        </div>

        {/* Unit Breakdown */}
        {unitBuckets.length > 0 && (
          <div className="space-y-2.5 pt-2">
            <h2 className="text-sm font-semibold text-slate-700">単元別成績</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {unitBuckets.map((b) => {
                const pct = Math.round((b.right / b.total) * 100);
                return (
                  <div
                    key={b.unitId}
                    className="border border-slate-200 rounded-lg px-4 py-3 flex items-center justify-between text-sm"
                  >
                    <span className="font-medium text-slate-800">{b.label}</span>
                    <span className="font-mono-tabular text-slate-600">
                      {b.right} / {b.total} 問 ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Wrong Answers & Detailed Explanations Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            間違えた問題の解説（{wrongRecords.length}問）
          </h2>
          {wrongRecords.length > 0 && (
            <span className="text-xs sm:text-sm text-slate-500">
              間違えた問題は「間違い復習」にも保存されています
            </span>
          )}
        </div>

        {wrongRecords.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
            <div className="font-semibold text-slate-900">今回のセッションでは間違えた問題がありません</div>
            <p className="text-sm text-slate-600">
              素晴らしい集中力です。難易度「発展（難関）」や別の単元にも挑戦してみましょう。
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {wrongRecords.map((rec, idx) => (
              <div
                key={`${rec.problem.id}_${idx}`}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 text-red-700 font-semibold text-sm">
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>ミス問題 {idx + 1}</span>
                    <span className="text-slate-400 font-normal">·</span>
                    <span className="text-slate-600 font-normal">
                      {rec.problem.unitLabel} · {rec.problem.topicLabel}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 font-mono-tabular">
                    解答時間 {rec.timeSpentSec}秒
                  </span>
                </div>

                <div
                  className={
                    rec.problem.diagram
                      ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-center'
                      : ''
                  }
                >
                  <div className={rec.problem.diagram ? 'lg:col-span-7' : ''}>
                    <div className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
                      <MathText text={rec.problem.question} />
                    </div>
                  </div>
                  {rec.problem.diagram && (
                    <div className="lg:col-span-5">
                      <MathDiagram diagram={rec.problem.diagram} compact />
                    </div>
                  )}
                </div>

                <ExplanationPanel
                  problem={rec.problem}
                  userAnswer={rec.userAnswer}
                  wasCorrect={false}
                  showAnswerComparison
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
