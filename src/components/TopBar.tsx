import React from 'react';
import { GameView } from '../types/math';

interface TopBarProps {
  currentView: GameView;
  mistakeCount: number;
  onNavigate: (view: GameView) => void;
  onPrimaryAction: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentView,
  mistakeCount,
  onNavigate,
  onPrimaryAction,
}) => {
  const navItems: Array<{ view: GameView; label: string }> = [
    { view: 'TITLE_MENU', label: 'ホーム' },
    { view: 'PLAYING', label: '問題に挑戦' },
    {
      view: 'MISTAKES_REVIEW',
      label: mistakeCount > 0 ? `間違い復習 (${mistakeCount})` : '間違い復習',
    },
    { view: 'UNIT_GUIDE', label: '公式集' },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('TITLE_MENU')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer hover:text-blue-700 transition-colors"
        >
          基礎計算マスター
        </button>

        {/* Zone 2: Clean single-line text navigation */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            const isActive =
              currentView === item.view ||
              (currentView === 'ROUND_SUMMARY' && item.view === 'PLAYING');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => {
                  if (item.view === 'PLAYING' && currentView !== 'PLAYING') {
                    onPrimaryAction();
                  } else {
                    onNavigate(item.view);
                  }
                }}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-blue-700 text-slate-900'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (only during active play) */}
        {currentView === 'PLAYING' && (
          <div className="shrink-0">
            <button
              type="button"
              onClick={onPrimaryAction}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              結果を見る
            </button>
          </div>
        )}
      </div>

      {/* Compact mobile nav row */}
      <nav className="flex md:hidden items-center justify-around border-t border-slate-100 px-2 py-2 text-xs font-medium bg-white">
        {navItems.map((item) => {
          const isActive = currentView === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => {
                if (item.view === 'PLAYING' && currentView !== 'PLAYING') {
                  onPrimaryAction();
                } else {
                  onNavigate(item.view);
                }
              }}
              className={`px-2 py-1 rounded whitespace-nowrap shrink-0 ${
                isActive ? 'text-blue-700 font-semibold' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
