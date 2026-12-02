import React, { useEffect, useRef, useState } from 'react';
import { MathText } from './MathText';

interface MathInputProps {
  id?: string;
  value: string;
  cursor: number;
  onChangeValue: (nextValue: string, nextCursor: number) => void;
  onChangeCursor: (nextCursor: number) => void;
  disabled?: boolean;
  wasCorrect?: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

const Caret: React.FC = () => (
  <span
    aria-hidden="true"
    className="inline-block w-[2px] h-[1.15em] bg-blue-700 align-middle rounded-full animate-caret-blink mx-[0.5px] -my-[2px]"
  />
);

export const RootSlotIcon: React.FC = () => (
  <span className="inline-flex items-center select-none leading-none">
    <span className="relative inline-flex items-center pl-[0.72em] pr-[0.18em] pt-[3px] pb-[1px]">
      <svg
        viewBox="0 0 12 24"
        preserveAspectRatio="none"
        className="absolute left-0 top-[2px] w-[0.72em] h-[calc(100%-3px)] overflow-visible pointer-events-none"
        aria-hidden="true"
      >
        <path
          d="M 0.5 14 L 3.2 12.5 L 6.5 23 L 12 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        aria-hidden="true"
        className="absolute left-[0.72em] right-0 top-[2px] h-[1.5px] bg-current -translate-y-1/2 pointer-events-none"
      />
      <span className="inline-block w-[0.78em] h-[0.78em] rounded-[2px] border border-dashed border-current/70 bg-blue-50/40" />
    </span>
  </span>
);

function findMatchingCloseParen(str: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < str.length; i++) {
    if (str[i] === '(') depth++;
    else if (str[i] === ')') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

export const MathInput: React.FC<MathInputProps> = ({
  id,
  value,
  cursor,
  onChangeValue,
  onChangeCursor,
  disabled = false,
  wasCorrect = false,
  inputRef,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const isComposingRef = useRef(false);

  const clampedCursor = Math.max(0, Math.min(cursor, value.length));
  const showCaret = isFocused && !disabled;

  // Keep native input selection synced with React cursor state
  useEffect(() => {
    const el = inputRef.current;
    if (!el || disabled) return;
    if (document.activeElement === el) {
      if (el.selectionStart !== clampedCursor || el.selectionEnd !== clampedCursor) {
        try {
          el.setSelectionRange(clampedCursor, clampedCursor);
        } catch {
          // Ignore selection errors on unsupported states
        }
      }
    }
  }, [clampedCursor, value, disabled, inputRef]);

  const moveCursorTo = (pos: number) => {
    if (disabled) return;
    const next = Math.max(0, Math.min(pos, value.length));
    onChangeCursor(next);
    window.requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el) {
        el.focus();
        try {
          el.setSelectionRange(next, next);
        } catch {
          // ignore
        }
      }
    });
  };

  const handleCharMouseDown = (e: React.MouseEvent<HTMLSpanElement>, charIndex: number) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const targetPos = clickX < rect.width / 2 ? charIndex : charIndex + 1;
    moveCursorTo(targetPos);
  };

  const handleContainerMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    moveCursorTo(value.length);
  };

  const handleNativeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    let raw = e.target.value;
    let pos = e.target.selectionStart ?? raw.length;

    if (!isComposingRef.current) {
      // Auto-convert typed "sqrt" into "√" while preserving cursor position
      const sqrtMatch = /sqrt/i.exec(raw);
      if (sqrtMatch) {
        const idx = sqrtMatch.index;
        raw = raw.slice(0, idx) + '√' + raw.slice(idx + 4);
        if (pos > idx) {
          pos = Math.max(idx + 1, pos - 3);
        }
      }
    }

    onChangeValue(raw, pos);
  };

  const syncSelectionFromNative = (e: React.SyntheticEvent<HTMLInputElement>) => {
    const pos = e.currentTarget.selectionStart ?? value.length;
    if (pos !== cursor) {
      onChangeCursor(pos);
    }
  };

  const renderCharNode = (ch: string, idx: number, extraClass = '') => {
    let content: React.ReactNode = ch;
    let charClass = extraClass;

    if (ch === '²' || ch === '³') {
      content = (
        <sup className="text-[0.72em] leading-none ml-[1px] font-semibold">
          {ch === '²' ? '2' : '3'}
        </sup>
      );
    } else if (/[a-zA-Z]/.test(ch)) {
      charClass = `${charClass} italic font-serif px-[0.5px]`;
    } else if (ch === '±' || ch === '+' || ch === '=' || ch === ',') {
      charClass = `${charClass} px-[1px]`;
    }

    return (
      <span
        key={`ch_${idx}`}
        onMouseDown={(e) => handleCharMouseDown(e, idx)}
        className={`inline-block cursor-text select-none ${charClass}`}
      >
        {content}
      </span>
    );
  };

  const renderRange = (start: number, end: number, keyPrefix: string): React.ReactNode[] => {
    const nodes: React.ReactNode[] = [];
    let i = start;
    let kIdx = 0;
    let caretRenderedAtPos = -1;

    while (i < end) {
      const ch = value[i];

      if (ch === '√') {
        if (showCaret && clampedCursor === i && caretRenderedAtPos !== i) {
          nodes.push(<Caret key={`${keyPrefix}_caret_pre_${i}`} />);
          caretRenderedAtPos = i;
        }

        const contentStart = i + 1;
        let innerStart = contentStart;
        let innerEnd = contentStart;
        let nextI = contentStart;
        let hasParens = false;
        let closeParenIdx = -1;

        if (contentStart < end && value[contentStart] === '(') {
          hasParens = true;
          const foundClose = findMatchingCloseParen(value, contentStart);
          if (foundClose !== -1 && foundClose < end) {
            closeParenIdx = foundClose;
            innerStart = contentStart + 1;
            innerEnd = foundClose;
            nextI = foundClose + 1;
          } else {
            innerStart = contentStart + 1;
            innerEnd = end;
            nextI = end;
          }
        } else {
          let j = contentStart;
          while (j < end && /[0-9.]/.test(value[j])) {
            j++;
          }
          innerStart = contentStart;
          innerEnd = j;
          nextI = j;
        }

        const isEmptyRadicand = innerStart === innerEnd;
        const innerNodes: React.ReactNode[] = [];

        if (hasParens) {
          if (showCaret && clampedCursor === contentStart) {
            innerNodes.push(<Caret key={`${keyPrefix}_caret_lp_${contentStart}`} />);
            caretRenderedAtPos = contentStart;
          }
          innerNodes.push(renderCharNode('(', contentStart, 'text-slate-400/75 text-[0.88em]'));
        }

        if (isEmptyRadicand) {
          const slotPos = hasParens ? innerStart : contentStart;
          const showSlotCaret = showCaret && clampedCursor === slotPos;
          if (showSlotCaret) {
            caretRenderedAtPos = slotPos;
          }
          innerNodes.push(
            <span
              key={`${keyPrefix}_slot_${i}`}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                moveCursorTo(slotPos);
              }}
              className="inline-flex items-center justify-center min-w-[1.25em] h-[1.3em] px-1 rounded border border-dashed border-blue-400/85 bg-blue-50/70 align-middle mx-[1px]"
            >
              {showSlotCaret ? <Caret /> : null}
            </span>
          );
        } else {
          for (let k = innerStart; k < innerEnd; k++) {
            if (showCaret && clampedCursor === k) {
              innerNodes.push(<Caret key={`${keyPrefix}_caret_in_${k}`} />);
              caretRenderedAtPos = k;
            }
            innerNodes.push(renderCharNode(value[k], k));
          }
          // Caret at end of radicand (inside root before closing paren, or after digits when no parens)
          if (showCaret && clampedCursor === innerEnd) {
            innerNodes.push(<Caret key={`${keyPrefix}_caret_in_end_${innerEnd}`} />);
            caretRenderedAtPos = innerEnd;
          }
        }

        if (closeParenIdx !== -1) {
          innerNodes.push(renderCharNode(')', closeParenIdx, 'text-slate-400/75 text-[0.88em]'));
        }

        nodes.push(
          <span
            key={`${keyPrefix}_sqrt_${i}_${kIdx++}`}
            className="relative inline-flex items-center pl-[0.72em] pr-[0.26em] pt-[5px] pb-[1px] mx-[1px] leading-tight align-baseline"
          >
            <svg
              viewBox="0 0 12 24"
              preserveAspectRatio="none"
              className="absolute left-0 top-[2px] w-[0.72em] h-[calc(100%-3px)] overflow-visible pointer-events-none select-none"
              aria-hidden="true"
            >
              <path
                d="M 0.5 14 L 3.2 12.5 L 6.5 23 L 12 0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <span
              aria-hidden="true"
              className="absolute left-[0.72em] right-0 top-[2px] h-[1.5px] bg-current -translate-y-1/2 pointer-events-none"
            />
            <span className="inline-flex items-center">{innerNodes}</span>
          </span>
        );

        i = nextI;
        continue;
      }

      if (showCaret && clampedCursor === i && caretRenderedAtPos !== i) {
        nodes.push(<Caret key={`${keyPrefix}_caret_${i}`} />);
        caretRenderedAtPos = i;
      }

      nodes.push(renderCharNode(ch, i));
      i++;
    }

    if (showCaret && clampedCursor === end && caretRenderedAtPos !== end) {
      nodes.push(<Caret key={`${keyPrefix}_caret_end`} />);
    }

    return nodes;
  };

  return (
    <div
      onMouseDown={handleContainerMouseDown}
      className={`relative flex-1 min-h-[56px] px-4 py-2.5 text-lg sm:text-xl font-mono-tabular rounded-xl border transition-colors flex items-center flex-wrap cursor-text ${
        disabled
          ? wasCorrect
            ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
            : 'bg-red-50 border-red-600 text-red-950'
          : isFocused
          ? 'bg-white border-blue-700 ring-2 ring-blue-700/15 text-slate-900'
          : 'bg-white border-slate-300 text-slate-900 hover:border-slate-400'
      }`}
    >
      {/* Hidden native input handles keyboard typing, shortcuts, IME, and form Enter submit */}
      <input
        ref={inputRef}
        id={id}
        type="text"
        value={value}
        disabled={disabled}
        autoComplete="off"
        aria-label="答えを入力してください"
        onChange={handleNativeChange}
        onSelect={syncSelectionFromNative}
        onKeyUp={syncSelectionFromNative}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onCompositionStart={() => {
          isComposingRef.current = true;
        }}
        onCompositionEnd={(e) => {
          isComposingRef.current = false;
          handleNativeChange(e as unknown as React.ChangeEvent<HTMLInputElement>);
        }}
        className="absolute inset-0 w-full h-full opacity-0 pointer-events-none"
      />

      {value.length === 0 ? (
        <div className="flex items-center w-full min-h-[30px]">
          {showCaret && <Caret />}
          <span className="text-slate-400 text-base sm:text-lg font-normal select-none pointer-events-none">
            ここに答えを入力（例: 12, 3/4, <MathText text="$2\sqrt{3}$" />）
          </span>
        </div>
      ) : (
        <div className="flex items-center flex-wrap w-full min-h-[30px] leading-relaxed">
          {renderRange(0, value.length, 'mi')}
        </div>
      )}
    </div>
  );
};
