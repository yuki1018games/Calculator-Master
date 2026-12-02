import React from 'react';

interface MathTextProps {
  text: string;
  className?: string;
}

function readBracedGroup(input: string, startIndex: number): { content: string; nextIndex: number } {
  if (input[startIndex] !== '{') {
    return { content: input[startIndex] || '', nextIndex: startIndex + 1 };
  }
  let depth = 0;
  let i = startIndex;
  while (i < input.length) {
    if (input[i] === '{') depth++;
    else if (input[i] === '}') {
      depth--;
      if (depth === 0) {
        return {
          content: input.slice(startIndex + 1, i),
          nextIndex: i + 1,
        };
      }
    }
    i++;
  }
  return { content: input.slice(startIndex + 1), nextIndex: input.length };
}

function renderMathExpr(expr: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let tokenIdx = 0;

  const pushNode = (node: React.ReactNode) => {
    nodes.push(<React.Fragment key={`${keyPrefix}_${tokenIdx++}`}>{node}</React.Fragment>);
  };

  while (i < expr.length) {
    const ch = expr[i];

    // Commands starting with backslash
    if (ch === '\\') {
      const rest = expr.slice(i);
      if (rest.startsWith('\\frac')) {
        const g1 = readBracedGroup(expr, i + 5);
        const g2 = readBracedGroup(expr, g1.nextIndex);
        pushNode(
          <span className="inline-flex flex-col items-center justify-center align-middle mx-0.5 leading-none text-[0.88em]">
            <span className="px-1 pb-0.5 border-b border-current">{renderMathExpr(g1.content, `${keyPrefix}_fn_${tokenIdx}`)}</span>
            <span className="px-1 pt-0.5">{renderMathExpr(g2.content, `${keyPrefix}_fd_${tokenIdx}`)}</span>
          </span>
        );
        i = g2.nextIndex;
        continue;
      }

      if (rest.startsWith('\\sqrt')) {
        const g = readBracedGroup(expr, i + 5);
        pushNode(
          <span className="relative inline-block pl-[0.72em] pr-[0.22em] pt-[4px] pb-[1px] mx-[1px] leading-tight">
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
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <span
              aria-hidden="true"
              className="absolute left-[0.72em] right-0 top-[2px] h-[1.4px] bg-current -translate-y-1/2 pointer-events-none"
            />
            {renderMathExpr(g.content, `${keyPrefix}_sq_${tokenIdx}`)}
          </span>
        );
        i = g.nextIndex;
        continue;
      }

      if (rest.startsWith('\\sys')) {
        const g1 = readBracedGroup(expr, i + 4);
        const g2 = readBracedGroup(expr, g1.nextIndex);
        pushNode(
          <span className="inline-flex items-center align-middle mx-1">
            <span className="text-[1.9em] font-light leading-none mr-1 select-none">{'{'}</span>
            <span className="inline-flex flex-col text-left leading-snug text-[0.92em]">
              <span>{renderMathExpr(g1.content, `${keyPrefix}_s1_${tokenIdx}`)}</span>
              <span>{renderMathExpr(g2.content, `${keyPrefix}_s2_${tokenIdx}`)}</span>
            </span>
          </span>
        );
        i = g2.nextIndex;
        continue;
      }

      if (rest.startsWith('\\text')) {
        const g = readBracedGroup(expr, i + 5);
        pushNode(<span className="not-italic font-sans text-[0.92em] mx-0.5">{g.content}</span>);
        i = g.nextIndex;
        continue;
      }

      const symbolMap: Array<[string, string]> = [
        ['\\triangle', '△'],
        ['\\parallel', '∥'],
        ['\\implies', '⇒'],
        ['\\iff', '⇔'],
        ['\\times', '×'],
        ['\\angle', '∠'],
        ['\\quad', '　'],
        ['\\dots', '…'],
        ['\\sim', '∽'],
        ['\\div', '÷'],
        ['\\neq', '≠'],
        ['\\leq', '≦'],
        ['\\geq', '≧'],
        ['\\pm', '±'],
        ['\\pi', 'π'],
        ['\\;', ' '],
      ];

      let matchedSymbol = false;
      for (const [cmd, sym] of symbolMap) {
        if (rest.startsWith(cmd)) {
          pushNode(<span>{sym}</span>);
          i += cmd.length;
          matchedSymbol = true;
          break;
        }
      }
      if (matchedSymbol) continue;

      i++;
      continue;
    }

    // Superscript ^2 or ^{...}
    if (ch === '^') {
      if (expr[i + 1] === '{') {
        const g = readBracedGroup(expr, i + 1);
        pushNode(<sup className="text-[0.72em] leading-none ml-[1px]">{renderMathExpr(g.content, `${keyPrefix}_sup_${tokenIdx}`)}</sup>);
        i = g.nextIndex;
      } else {
        const supChar = expr[i + 1] || '';
        pushNode(<sup className="text-[0.72em] leading-none ml-[1px]">{supChar}</sup>);
        i += 2;
      }
      continue;
    }

    // Subscript _A or _{...}
    if (ch === '_') {
      if (expr[i + 1] === '{') {
        const g = readBracedGroup(expr, i + 1);
        pushNode(<sub className="text-[0.72em] leading-none ml-[1px]">{renderMathExpr(g.content, `${keyPrefix}_sub_${tokenIdx}`)}</sub>);
        i = g.nextIndex;
      } else {
        const subChar = expr[i + 1] || '';
        pushNode(<sub className="text-[0.72em] leading-none ml-[1px]">{subChar}</sub>);
        i += 2;
      }
      continue;
    }

    // Latin letters rendered with clean math italic style
    if (/[a-zA-Z]/.test(ch)) {
      pushNode(<span className="italic font-serif px-[0.5px]">{ch}</span>);
      i++;
      continue;
    }

    pushNode(<span>{ch}</span>);
    i++;
  }

  return nodes;
}

export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const lines = text.split('\n');

  return (
    <span className={className}>
      {lines.map((line, lineIndex) => {
        const segments = line.split(/(\$[^$]+\$)/g);
        return (
          <React.Fragment key={`line_${lineIndex}`}>
            {lineIndex > 0 && <br />}
            {segments.map((seg, segIndex) => {
              if (seg.startsWith('$') && seg.endsWith('$') && seg.length >= 2) {
                const inner = seg.slice(1, -1);
                return (
                  <span
                    key={`m_${lineIndex}_${segIndex}`}
                    className="inline font-medium tracking-[0.01em] mx-[1px]"
                  >
                    {renderMathExpr(inner, `m_${lineIndex}_${segIndex}`)}
                  </span>
                );
              }
              return <React.Fragment key={`t_${lineIndex}_${segIndex}`}>{seg}</React.Fragment>;
            })}
          </React.Fragment>
        );
      })}
    </span>
  );
};
