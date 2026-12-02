import React, { useState } from 'react';
import { BookOpen, Check, ChevronDown, ChevronUp, RotateCcw, Trash2 } from 'lucide-react';
import { MistakeItem, UnitFilter } from '../types/math';
import { MathDiagram } from './MathDiagram';
import { MathText } from './MathText';
import { ExplanationPanel } from './ExplanationPanel';

interface MistakesViewProps {
  mistakes: MistakeItem[];
  onRemoveMistake: (id: string) => void;
  onClearAll: () => void;
  onStartMistakeQuiz: (filtered: MistakeItem[]) => void;
  onStartNormalQuiz: () => void;
}

const FILTER_TABS: Array<{ value: UnitFilter; label: string }> = [
  { value: 'all', label: 'すべて' },
  { value: 'arithmetic', label: '四則演算' },
  { value: 'numbers', label: '数と式' },
  { value: 'equations', label: '方程式' },
];

export const MistakesView: React.FC<MistakesViewProps> = ({
  mistakes,
  onRemoveMistake,
  onClearAll,
  onStartMistakeQuiz,
  onStartNormalQuiz,
}) => {
  const [unitFilter, setUnitFilter] = useState<UnitFilter>('all');
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered =
    unitFilter === 'all' ? mistakes : mistakes.filter((m) => m.problem.unit === unitFilter);

  const toggleExpand = (id: string) => {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-slate-500">弱点克服ノート</div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            間違えた問題と解説一覧（{mistakes.length}問）
          </h1>
          <p className="text-sm text-slate-600">
            過去に間違えた問題の解き方と図解を確認できます。復習テストで正解すると自動でリストから卒業します。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {filtered.length > 0 && (
            <button
              type="button"
              onClick={() => onStartMistakeQuiz(filtered)}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>この{filtered.length}問から出題</span>
            </button>
          )}
          {mistakes.length > 0 && (
            confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  すべて削除を実行
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  キャンセル
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="px-3.5 py-2.5 text-sm font-medium text-slate-600 border border-slate-200 hover:text-red-700 hover:border-red-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4" />
                <span>全削除</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      {mistakes.length > 0 && (
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          {FILTER_TABS.map((tab) => {
            const count =
              tab.value === 'all'
                ? mistakes.length
                : mistakes.filter((m) => m.problem.unit === tab.value).length;
            const active = unitFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setUnitFilter(tab.value)}
                className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* List or Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <BookOpen className="w-9 h-9 text-slate-400 mx-auto" />
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-900">
              {mistakes.length === 0
                ? '保存されている間違い問題はありません'
                : 'この単元の間違い問題はありません'}
            </h2>
            <p className="text-sm text-slate-600">
              ランダム問題に挑戦して間違えると、ここに問題と詳しい解説が自動的に保存されます。
            </p>
          </div>
          <button
            type="button"
            onClick={onStartNormalQuiz}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
          >
            ランダム問題に挑戦する
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((item) => {
            const isCollapsed = Boolean(collapsedIds[item.id]);
            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500">
                    <span className="font-semibold text-slate-900">{item.problem.unitLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.problem.topicLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular text-red-700 font-medium">
                      ミス回数 {item.wrongCount}回
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleExpand(item.id)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <span>{isCollapsed ? '解説を表示' : '解説を閉じる'}</span>
                      {isCollapsed ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronUp className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveMistake(item.id)}
                      className="px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>克服済みにする</span>
                    </button>
                  </div>
                </div>

                <div
                  className={
                    item.problem.diagram
                      ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-center'
                      : ''
                  }
                >
                  <div className={item.problem.diagram ? 'lg:col-span-7' : ''}>
                    <div className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
                      <MathText text={item.problem.question} />
                    </div>
                  </div>
                  {item.problem.diagram && (
                    <div className="lg:col-span-5">
                      <MathDiagram diagram={item.problem.diagram} compact />
                    </div>
                  )}
                </div>

                {!isCollapsed && (
                  <ExplanationPanel
                    problem={item.problem}
                    userAnswer={item.userAnswer}
                    wasCorrect={false}
                    showAnswerComparison
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
