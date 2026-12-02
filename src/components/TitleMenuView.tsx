import React from 'react';
import { ArrowRight, BookMarked, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  DifficultyFilter,
  GameConfig,
  GameView,
  MistakeItem,
  PlayerStats,
  UnitFilter,
  UnitId,
} from '../types/math';
import { UNIT_GUIDE_ITEMS } from '../data/unitGuideData';

interface TitleMenuViewProps {
  config: GameConfig;
  stats: PlayerStats;
  mistakes: MistakeItem[];
  soundEnabled: boolean;
  onUpdateConfig: (partial: Partial<GameConfig>) => void;
  onToggleSound: () => void;
  onStartGame: (overrideConfig?: Partial<GameConfig>) => void;
  onStartMistakeQuiz: () => void;
  onNavigate: (view: GameView) => void;
}

const UNIT_OPTIONS: Array<{ value: UnitFilter; label: string }> = [
  { value: 'all', label: '全単元ランダム' },
  { value: 'arithmetic', label: '四則演算' },
  { value: 'numbers', label: '数と式' },
  { value: 'equations', label: '方程式' },
];

const COUNT_OPTIONS = [
  { value: 5, label: '5問' },
  { value: 10, label: '10問' },
  { value: 15, label: '15問' },
  { value: 0, label: 'エンドレス' },
];

const DIFFICULTY_OPTIONS: Array<{ value: DifficultyFilter; label: string }> = [
  { value: 'basic', label: '基礎（入門）' },
  { value: 'standard', label: '標準（公立）' },
  { value: 'advanced', label: '発展（難関）' },
  { value: 'mix', label: 'ミックス' },
];

const TIMER_OPTIONS = [
  { value: 0, label: '制限なし' },
  { value: 60, label: '60秒 / 問' },
  { value: 90, label: '90秒 / 問' },
];

export const TitleMenuView: React.FC<TitleMenuViewProps> = ({
  config,
  stats,
  mistakes,
  soundEnabled,
  onUpdateConfig,
  onToggleSound,
  onStartGame,
  onStartMistakeQuiz,
  onNavigate,
}) => {
  const overallAccuracy =
    stats.totalAnswered > 0 ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Intro Headline */}
      <div className="space-y-2 max-w-2xl">
        <div className="text-xs sm:text-sm text-slate-500">
          基礎から入試対策まで · 公立・難関高校入試レベル対応 · 自動ステップ解説付き
        </div>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
          計算マスター
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          四則演算・数と式・方程式の3分野から毎回異なる数値で問題を出題します。入力式で解答し、間違えた問題はその場でステップ解説を表示・保存します。
        </p>
      </div>

      {/* Balanced 2-Column Main Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Game Setup Card */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
              <h2 className="text-lg font-semibold text-slate-900">出題設定</h2>
              <button
                type="button"
                onClick={onToggleSound}
                className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>効果音 {soundEnabled ? 'オン' : 'オフ'}</span>
              </button>
            </div>

            {/* Unit Filter */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-500">出題範囲</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {UNIT_OPTIONS.map((opt) => {
                  const active = config.unitFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onUpdateConfig({ unitFilter: opt.value })}
                      className={`px-3 py-2.5 text-sm font-medium rounded-lg border text-center transition-colors cursor-pointer whitespace-nowrap truncate ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Difficulty */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-500">難易度</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
                {DIFFICULTY_OPTIONS.map((opt) => {
                  const active = config.difficultyFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onUpdateConfig({ difficultyFilter: opt.value })}
                      className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question Count */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-500">出題数</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
                {COUNT_OPTIONS.map((opt) => {
                  const active = config.questionCount === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onUpdateConfig({ questionCount: opt.value })}
                      className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Limit */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-500">1問あたりの制限時間</label>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg max-w-sm">
                {TIMER_OPTIONS.map((opt) => {
                  const active = config.timeLimitSec === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onUpdateConfig({ timeLimitSec: opt.value })}
                      className={`flex-1 py-1.5 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onStartGame({ mode: 'normal' })}
              className="w-full py-3.5 px-6 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-base rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>チャレンジを開始</span>
            </button>
          </div>
        </div>

        {/* Right: Learning Stats & Mistake Notebook Summary */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-lg font-semibold text-slate-900">学習記録と間違い復習</h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="py-2 border-b border-slate-100">
                <div className="text-xs text-slate-500">累計解答数</div>
                <div className="font-mono-tabular text-2xl font-bold text-slate-900 mt-0.5">
                  {stats.totalAnswered} <span className="text-xs font-normal text-slate-500">問</span>
                </div>
              </div>
              <div className="py-2 border-b border-slate-100">
                <div className="text-xs text-slate-500">累計正答率</div>
                <div className="font-mono-tabular text-2xl font-bold text-slate-900 mt-0.5">
                  {overallAccuracy}
                  <span className="text-xs font-normal text-slate-500">%</span>
                </div>
              </div>
              <div className="py-2 border-b border-slate-100">
                <div className="text-xs text-slate-500">最高連続正解</div>
                <div className="font-mono-tabular text-2xl font-bold text-slate-900 mt-0.5">
                  {stats.bestStreak} <span className="text-xs font-normal text-slate-500">問</span>
                </div>
              </div>
              <div className="py-2 border-b border-slate-100">
                <div className="text-xs text-slate-500">ハイスコア</div>
                <div className="font-mono-tabular text-2xl font-bold text-blue-700 mt-0.5">
                  {stats.highScore} <span className="text-xs font-normal text-slate-500">pt</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-sm text-slate-900">
                  <BookMarked className="w-4 h-4 text-blue-700" />
                  <span>間違い復習ノート</span>
                </div>
                <span className="font-mono-tabular text-sm font-semibold text-slate-700">
                  {mistakes.length} 問保存中
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {mistakes.length > 0
                  ? `これまで間違えた ${mistakes.length} 問の解説をいつでも読み返したり、弱点だけの再テストができます。`
                  : '間違えた問題は自動的にここへ記録され、後から解き方と図解を確認できます。'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('MISTAKES_REVIEW')}
              className="flex-1 py-2.5 px-4 text-sm font-medium text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>解説一覧を見る</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {mistakes.length > 0 && (
              <button
                type="button"
                onClick={onStartMistakeQuiz}
                className="flex-1 py-2.5 px-4 text-sm font-semibold text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100/70 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>間違いから出題</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3-Unit Overview Strip */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">出題される3つの単元</h2>
          <button
            type="button"
            onClick={() => onNavigate('UNIT_GUIDE')}
            className="text-xs sm:text-sm font-medium text-blue-700 hover:underline cursor-pointer"
          >
            重要公式まとめを見る →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {UNIT_GUIDE_ITEMS.map((unit) => (
            <button
              key={unit.id}
              type="button"
              onClick={() =>
                onStartGame({
                  unitFilter: unit.id as UnitId,
                  mode: 'normal',
                })
              }
              className="bg-white border border-slate-200 hover:border-blue-600 rounded-xl p-5 text-left transition-colors flex flex-col justify-between gap-3 cursor-pointer group"
            >
              <div className="space-y-1.5">
                <div className="text-xs text-slate-500">{unit.examFrequency.split('（')[0]}</div>
                <div className="font-semibold text-base text-slate-900 group-hover:text-blue-700 transition-colors">
                  {unit.title}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{unit.subtitle}</p>
              </div>
              <div className="text-xs font-medium text-blue-700 flex items-center gap-1">
                <span>この単元で開始</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
