/**
 * Converts a raw user answer string (e.g. "2√3", "(-3±√13)/2", "x²+5x+6")
 * into a LaTeX-like expression compatible with <MathText text={`$...$`} />.
 */
export function userAnswerToMathText(raw: string): string {
  const safe = raw.trim().replace(/[$\\{}]/g, '');
  if (!safe) return '';

  let s = safe
    .replace(/sqrt\(([^()]+)\)/gi, '\\sqrt{$1}')
    .replace(/sqrt([0-9.]+)/gi, '\\sqrt{$1}')
    .replace(/sqrt/gi, '\\sqrt{\\;}')
    .replace(/√\(([^()]+)\)/g, '\\sqrt{$1}')
    .replace(/√([0-9.]+)/g, '\\sqrt{$1}')
    .replace(/√/g, '\\sqrt{\\;}')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/±/g, '\\pm ')
    .replace(/\*/g, '\\times ');

  return `$${s}$`;
}
