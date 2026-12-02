import React from 'react';
import { ArrowRight } from 'lucide-react';
import { UNIT_GUIDE_ITEMS } from '../data/unitGuideData';
import { UnitId } from '../types/math';
import { MathText } from './MathText';

interface UnitGuideViewProps {
  onPracticeUnit: (unit: UnitId) => void;
}

export const UnitGuideView: React.FC<UnitGuideViewProps> = ({ onPracticeUnit }) => {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-1.5">
        <div className="text-xs text-slate-500">高校入試 重要公式リファレンス</div>
        <h1 className="font-display text-2xl font-bold text-slate-900">単元別・頻出公式まとめ</h1>
        <p className="text-sm text-slate-600">
          高校入試でよく問われる「数と式」「方程式」の重要定理・公式を整理しました。気になる単元はそのまま演習問題で確認できます。
        </p>
      </div>

      <div className="space-y-5">
        {UNIT_GUIDE_ITEMS.map((unit, idx) => (
          <section
            key={unit.id}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="text-xs text-slate-500">
                  0{idx + 1}. {unit.examFrequency}
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">{unit.title}</h2>
                <p className="text-sm text-slate-600">{unit.summary}</p>
              </div>

              <button
                type="button"
                onClick={() => onPracticeUnit(unit.id)}
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap self-start sm:self-center"
              >
                <span>この単元で練習</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {unit.formulas.map((f) => (
                <div
                  key={f.name}
                  className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2"
                >
                  <div className="text-xs font-semibold text-slate-700">{f.name}</div>
                  <div className="text-base text-slate-900 bg-white border border-slate-200 rounded px-3 py-2">
                    <MathText text={f.expression} />
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <MathText text={f.note} />
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
