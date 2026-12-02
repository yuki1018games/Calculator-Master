import React from 'react';
import { BookOpen, Lightbulb } from 'lucide-react';
import { MathProblem } from '../types/math';
import { userAnswerToMathText } from '../utils/mathFormat';
import { MathText } from './MathText';

interface ExplanationPanelProps {
  problem: MathProblem;
  userAnswer?: string;
  wasCorrect?: boolean;
  showAnswerComparison?: boolean;
}

export const ExplanationPanel: React.FC<ExplanationPanelProps> = ({
  problem,
  userAnswer = '',
  wasCorrect,
  showAnswerComparison = false,
}) => {
  const { explanation, answerDisplay } = problem;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 text-slate-900 font-semibold text-base">
          <BookOpen className="w-4 h-4 text-blue-700 shrink-0" />
          <span>詳しい解き方と解説</span>
        </div>
        <span className="text-xs text-slate-500 whitespace-nowrap">
          {problem.unitLabel} · {problem.topicLabel}
        </span>
      </div>

      {showAnswerComparison && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500 mb-1">あなたの解答</div>
            <div className={wasCorrect ? 'font-semibold text-emerald-700' : 'font-semibold text-red-700'}>
              {!userAnswer.trim() ? (
                <span>未解答 / パス</span>
              ) : (
                <span className="font-mono-tabular">
                  <MathText text={userAnswerToMathText(userAnswer)} />
                </span>
              )}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500 mb-1">正しい答え</div>
            <div className="font-semibold text-emerald-700">
              <MathText text={answerDisplay} />
            </div>
          </div>
        </div>
      )}

      {explanation.formula && (
        <div className="bg-white border border-slate-200 rounded-lg px-4 py-3">
          <div className="text-xs font-medium text-slate-500 mb-1">使う公式・考え方</div>
          <div className="text-sm sm:text-base text-slate-900">
            <MathText text={explanation.formula} />
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        <div className="text-xs font-medium text-slate-500">解答ステップ</div>
        <ol className="space-y-2">
          {explanation.steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3 text-sm sm:text-[15px] text-slate-800 leading-relaxed">
              <span className="font-mono-tabular text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <MathText text={step} />
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="bg-amber-50/70 border border-amber-200/80 rounded-lg px-4 py-3 flex items-start gap-2.5">
        <Lightbulb className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-slate-800 leading-relaxed">
          <span className="font-semibold text-amber-900 mr-1.5">ポイント:</span>
          <MathText text={explanation.keyPoint} />
        </div>
      </div>
    </div>
  );
};
