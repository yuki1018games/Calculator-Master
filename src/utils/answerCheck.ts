import { MathProblem } from '../types/math';

/**
 * Normalizes user-entered mathematical expressions for forgiving comparison.
 * Converts full-width characters, unicode minus/superscripts, sqrt syntax, and strips spaces/units.
 */
export function normalizeMathString(raw: string): string {
  let s = raw.trim();

  // Convert full-width ASCII (0xFF01-0xFF5E) to half-width
  s = s.replace(/[\uFF01-\uFF5E]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0xfee0)
  );

  // Convert full-width space and all whitespace
  s = s.replace(/[\s\u3000]+/g, '');

  // Normalize Japanese / Unicode symbols
  s = s
    .replace(/[−ー―‐]/g, '-')
    .replace(/＋/g, '+')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/、/g, ',')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/√\(([^()]+)\)/g, '√$1')
    .replace(/sqrt\(([^()]+)\)/gi, '√$1')
    .replace(/sqrt/gi, '√')
    .replace(/\+-|-\+/g, '±');

  // Strip common Japanese unit suffixes
  s = s.replace(/(円|m\^2|cm\^2|m|cm|°|度|匹|個|人|問)$/g, '');

  return s.toLowerCase();
}

export function checkUserAnswer(problem: MathProblem, rawInput: string): boolean {
  const normUser = normalizeMathString(rawInput);
  if (!normUser) return false;

  const normalizedAccepted = problem.acceptedAnswers.map((a) => normalizeMathString(a));

  if (normalizedAccepted.includes(normUser)) {
    return true;
  }

  // Also check if stripping leading "x=" from user input matches
  const withoutX = normUser.replace(/^x=/, '');
  if (withoutX !== normUser && normalizedAccepted.includes(withoutX)) {
    return true;
  }

  // Check if adding "x=" matches
  if (normalizedAccepted.includes(`x=${normUser}`)) {
    return true;
  }

  // Handle unordered pair answers marked with "x=" or comma-separated roots when multiple roots are listed
  if (problem.allowUnorderedComma) {
    const userParts = withoutX.split(',').filter(Boolean).sort();
    for (const acc of normalizedAccepted) {
      const accParts = acc.replace(/^x=/, '').split(',').filter(Boolean).sort();
      if (
        userParts.length > 1 &&
        userParts.length === accParts.length &&
        userParts.every((p, idx) => p === accParts[idx])
      ) {
        return true;
      }
    }
  }

  return false;
}
