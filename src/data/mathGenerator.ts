import { Difficulty, DifficultyFilter, MathProblem, UnitFilter, UnitId } from '../types/math';

const randInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pick = <T>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];

const gcd = (a: number, b: number): number => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
};

const formatFracLatex = (num: number, den: number): string => {
  if (den === 0) return '0';
  const sign = (num < 0) !== (den < 0) ? '-' : '';
  const a = Math.abs(num);
  const b = Math.abs(den);
  const g = gcd(a, b);
  const rn = a / g;
  const rd = b / g;
  if (rd === 1) return `${sign}${rn}`;
  return `${sign}\\frac{${rn}}{${rd}}`;
};

const formatFracPlain = (num: number, den: number): string => {
  if (den === 0) return '0';
  const sign = (num < 0) !== (den < 0) ? '-' : '';
  const a = Math.abs(num);
  const b = Math.abs(den);
  const g = gcd(a, b);
  const rn = a / g;
  const rd = b / g;
  if (rd === 1) return `${sign}${rn}`;
  return `${sign}${rn}/${rd}`;
};

const formatSignedTerm = (coeff: number, variable = '', isFirst = false): string => {
  if (coeff === 0) return '';
  const abs = Math.abs(coeff);
  const sign = coeff < 0 ? (isFirst ? '-' : ' - ') : isFirst ? '' : ' + ';
  const numPart = variable && abs === 1 ? '' : `${abs}`;
  return `${sign}${numPart}${variable}`;
};

const isSquareFree = (n: number): boolean => {
  if (n <= 1) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % (i * i) === 0) return false;
  }
  return true;
};

const makeId = (prefix: string): string =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

export const UNIT_META: Record<UnitId, { label: string; shortLabel: string }> = {
  arithmetic: { label: '四則演算', shortLabel: '四則演算' },
  numbers: { label: '数と式・計算', shortLabel: '数と式' },
  equations: { label: '方程式・連立・二次', shortLabel: '方程式' },
};

// ============================================================================
// 0. 四則演算 (Simple Arithmetic: +, -, ×, ÷)
// ============================================================================

function genArithBasicAddSub(): MathProblem {
  const isAdd = Math.random() > 0.5;
  if (isAdd) {
    const a = randInt(14, 88);
    const b = randInt(13, 87);
    const ans = a + b;
    const onesSum = (a % 10) + (b % 10);
    return {
      id: makeId('ar_add'),
      unit: 'arithmetic',
      unitLabel: UNIT_META.arithmetic.label,
      topicLabel: '2けたのたし算',
      difficulty: 'basic',
      points: 60,
      question: `次の計算をせよ。\n$${a} + ${b}$`,
      answerDisplay: `$${ans}$`,
      acceptedAnswers: [`${ans}`],
      answerHint: '整数で入力（例: 85）',
      explanation: {
        formula: `十の位と一の位を分けて考える`,
        steps: [
          `一の位を足すと $${a % 10} + ${b % 10} = ${onesSum}$`,
          `十の位どうし $${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10} = ${(Math.floor(a / 10) + Math.floor(b / 10)) * 10}$ に合わせると、$${ans}$`,
        ],
        keyPoint: onesSum >= 10 ? `一の位の和が ${onesSum} なので、十の位への繰り上がり（+10）を忘れないようにしましょう。` : `位をそろえて正確に足し算します。`,
      },
    };
  }

  const b = randInt(14, 68);
  const ans = randInt(13, 76);
  const a = b + ans;
  return {
    id: makeId('ar_sub'),
    unit: 'arithmetic',
    unitLabel: UNIT_META.arithmetic.label,
    topicLabel: '2けたのひき算',
    difficulty: 'basic',
    points: 60,
    question: `次の計算をせよ。\n$${a} - ${b}$`,
    answerDisplay: `$${ans}$`,
    acceptedAnswers: [`${ans}`],
    answerHint: '整数で入力（例: 42）',
    explanation: {
      formula: `ひく数を「キリのよい数」と端数に分けて引く`,
      steps: [
        `ひく数 $${b}$ を $${Math.floor(b / 10) * 10}$ と $${b % 10}$ に分ける。`,
        `まず $${a} - ${Math.floor(b / 10) * 10} = ${a - Math.floor(b / 10) * 10}$`,
        `さらに $${b % 10}$ を引くと、$${a - Math.floor(b / 10) * 10} - ${b % 10} = ${ans}$`,
      ],
      keyPoint: `繰り下がりがあるときは、十の位から順に引くと暗算しやすくなります。`,
    },
  };
}

function genArithBasicMulDiv(): MathProblem {
  const isMul = Math.random() > 0.5;
  if (isMul) {
    const a = randInt(12, 29);
    const b = randInt(3, 9);
    const ans = a * b;
    const tens = Math.floor(a / 10) * 10;
    const ones = a % 10;
    return {
      id: makeId('ar_mul'),
      unit: 'arithmetic',
      unitLabel: UNIT_META.arithmetic.label,
      topicLabel: 'かけ算（2けた×1けた）',
      difficulty: 'basic',
      points: 60,
      question: `次の計算をせよ。\n$${a} \\times ${b}$`,
      answerDisplay: `$${ans}$`,
      acceptedAnswers: [`${ans}`],
      answerHint: '整数で入力（例: 96）',
      explanation: {
        formula: `$(${tens} + ${ones}) \\times ${b} = ${tens} \\times ${b} + ${ones} \\times ${b}$`,
        steps: [
          `十の位をかける：$${tens} \\times ${b} = ${tens * b}$`,
          `一の位をかける：$${ones} \\times ${b} = ${ones * b}$`,
          `2つを足し合わせると、$${tens * b} + ${ones * b} = ${ans}$`,
        ],
        keyPoint: `2けたのかけ算は十の位と一の位に分けて掛けると暗算が正確になります。`,
      },
    };
  }

  const b = randInt(3, 9);
  const ans = randInt(11, 24);
  const a = b * ans;
  return {
    id: makeId('ar_div'),
    unit: 'arithmetic',
    unitLabel: UNIT_META.arithmetic.label,
    topicLabel: 'わり算（整数）',
    difficulty: 'basic',
    points: 60,
    question: `次の計算をせよ。\n$${a} \\div ${b}$`,
    answerDisplay: `$${ans}$`,
    acceptedAnswers: [`${ans}`],
    answerHint: '整数で入力（例: 14）',
    explanation: {
      formula: `$a \\div b = c \\iff b \\times c = a$`,
      steps: [
        `$${a}$ を $${b}$ で割れる大きなまとまりに分ける：$${a} = ${b * 10} + ${a - b * 10}$`,
        `それぞれ $${b}$ で割ると、$${b * 10} \\div ${b} = 10$、$${a - b * 10} \\div ${b} = ${ans - 10}$`,
        `合わせて $10 + ${ans - 10} = ${ans}$`,
      ],
      keyPoint: `答えに $${b}$ を掛けて元の数 $${a}$ に戻るか検算する習慣をつけましょう。`,
    },
  };
}

function genArithBasicOrderOps(): MathProblem {
  const useDiv = Math.random() > 0.5;
  if (useDiv) {
    const c = randInt(2, 6);
    const q = randInt(2, 8);
    const d = c * q;
    const a = randInt(q + 6, 45);
    const ans = a - q;

    return {
      id: makeId('ar_ord_div'),
      unit: 'arithmetic',
      unitLabel: UNIT_META.arithmetic.label,
      topicLabel: '四則混合計算（わり算優先）',
      difficulty: 'basic',
      points: 70,
      question: `次の計算をせよ。\n$${a} - ${d} \\div ${c}$`,
      answerDisplay: `$${ans}$`,
      acceptedAnswers: [`${ans}`],
      answerHint: '整数で入力（例: 25）',
      explanation: {
        formula: `わり算（$\\div$）をたし算・ひき算より先に計算する`,
        steps: [
          `先にわり算の部分 $${d} \\div ${c} = ${q}$ を計算する。`,
          `元の式に当てはめて、$${a} - ${q} = ${ans}$`,
        ],
        keyPoint: `左から順に $${a} - ${d}$ をしてしまわないよう、常に「×・÷」を先に丸で囲んでから計算します。`,
      },
    };
  }

  const a = randInt(8, 35);
  const b = randInt(3, 8);
  const c = randInt(2, 7);
  const prod = b * c;
  const ans = a + prod;

  return {
    id: makeId('ar_ord_mul'),
    unit: 'arithmetic',
    unitLabel: UNIT_META.arithmetic.label,
    topicLabel: '四則混合計算（かけ算優先）',
    difficulty: 'basic',
    points: 70,
    question: `次の計算をせよ。\n$${a} + ${b} \\times ${c}$`,
    answerDisplay: `$${ans}$`,
    acceptedAnswers: [`${ans}`],
    answerHint: '整数で入力（例: 39）',
    explanation: {
      formula: `かけ算（$\\times$）をたし算・ひき算より先に計算する`,
      steps: [
        `先にかける部分 $${b} \\times ${c} = ${prod}$ を計算する。`,
        `元の式に当てはめて、$${a} + ${prod} = ${ans}$`,
      ],
      keyPoint: `たし算よりもかけ算を先に計算するのが四則演算の決まりです。`,
    },
  };
}

function genArithStandard(): MathProblem {
  const useFraction = Math.random() > 0.5;
  if (useFraction) {
    const den1 = pick([2, 3, 4, 5]);
    const den2 = pick([2, 3, 4, 5, 6].filter((d) => d !== den1));
    const num1 = randInt(1, den1 - 1);
    const num2 = randInt(1, den2 - 1);
    const isSub = num1 * den2 > num2 * den1 && Math.random() > 0.45;
    const resNum = isSub ? num1 * den2 - num2 * den1 : num1 * den2 + num2 * den1;
    const resDen = den1 * den2;
    const lcm = (den1 * den2) / gcd(den1, den2);
    const opStr = isSub ? '-' : '+';

    return {
      id: makeId('ar_std_frac'),
      unit: 'arithmetic',
      unitLabel: UNIT_META.arithmetic.label,
      topicLabel: '分数のたし算・ひき算',
      difficulty: 'standard',
      points: 90,
      question: `次の計算をせよ。\n$\\frac{${num1}}{${den1}} ${opStr} \\frac{${num2}}{${den2}}$`,
      answerDisplay: `$${formatFracLatex(resNum, resDen)}$`,
      acceptedAnswers: [formatFracPlain(resNum, resDen)],
      answerHint: '分数なら a/b の形で入力（例: 5/6）',
      explanation: {
        formula: `分母の最小公倍数 $${lcm}$ で通分してから分子を計算する`,
        steps: [
          `分母を $${lcm}$ に通分すると、$\\frac{${(num1 * lcm) / den1}}{${lcm}} ${opStr} \\frac{${(num2 * lcm) / den2}}{${lcm}}$`,
          `分子を計算して約分すると、$${formatFracLatex(resNum, resDen)}$`,
        ],
        keyPoint: `計算したあと、分母と分子を同じ数で割れる（約分できる）か必ず確認しましょう。`,
      },
    };
  }

  // Parentheses + 4 operations
  const p = randInt(4, 12);
  const q = randInt(2, 5);
  const r = randInt(2, 4);
  const inner = p + q * r;
  const m = randInt(inner + 5, inner + 35);
  const ans = m - inner;

  return {
    id: makeId('ar_std_paren'),
    unit: 'arithmetic',
    unitLabel: UNIT_META.arithmetic.label,
    topicLabel: 'かっこを含む四則計算',
    difficulty: 'standard',
    points: 90,
    question: `次の計算をせよ。\n$${m} - (${p} + ${q} \\times ${r})$`,
    answerDisplay: `$${ans}$`,
    acceptedAnswers: [`${ans}`],
    answerHint: '整数で入力',
    explanation: {
      formula: `かっこ $(\\;)$ の中を最優先し、その中でかけ算を先に行う`,
      steps: [
        `かっこの中のかけ算を先に計算：$${q} \\times ${r} = ${q * r}$`,
        `かっこの中をまとめる：$${p} + ${q * r} = ${inner}$`,
        `最後に引き算をする：$${m} - ${inner} = ${ans}$`,
      ],
      keyPoint: `計算の優先順位は「かっこ内 → ×・÷ → ＋・−」の順です。`,
    },
  };
}

function genArithAdvanced(): MathProblem {
  const base = pick([-3, -2]);
  const exp = 3;
  const powVal = Math.pow(base, exp); // -27 or -8
  const k = randInt(2, 5);
  const m = pick([-4, -3, -2]);
  const prod = k * m;
  const isSub = Math.random() > 0.5;
  const ans = isSub ? powVal - prod : powVal + prod;
  const opStr = isSub ? '-' : '+';

  return {
    id: makeId('ar_adv_pow'),
    unit: 'arithmetic',
    unitLabel: UNIT_META.arithmetic.label,
    topicLabel: '累乗を含む正負の四則計算',
    difficulty: 'advanced',
    points: 110,
    question: `次の計算をせよ。\n$(${base})^${exp} ${opStr} ${k} \\times (${m})$`,
    answerDisplay: `$${ans}$`,
    acceptedAnswers: [`${ans}`],
    answerHint: '整数で入力（負の数は - を先頭につける）',
    explanation: {
      formula: `累乗 $(a)^n$ を最初に計算し、次にかけ算・わり算を行う`,
      steps: [
        `累乗を計算する：$(${base})^${exp} = (${base}) \\times (${base}) \\times (${base}) = ${powVal}$`,
        `かけ算を計算する：$${k} \\times (${m}) = ${prod}$`,
        `元の式に当てはめると、$${powVal} ${opStr} (${prod}) = ${ans}$`,
      ],
      keyPoint: `負の数を3回掛けるとマイナスになります。符号ミスに気をつけましょう。`,
    },
  };
}

// ============================================================================
// 1. 数と式・計算 (Numbers & Algebraic Expressions)
// ============================================================================

function genSqrtCalc(difficulty: Difficulty): MathProblem {
  const basePrime = pick([2, 3, 5]);
  const m = pick([2, 3, 4]);
  const n = pick([2, 3, 4].filter((v) => v !== m));
  const a = difficulty === 'advanced' ? randInt(2, 3) : 1;
  const c = randInt(1, 3);
  const r = randInt(1, 4);

  const b = m * m * basePrime;
  const d = n * n * basePrime;
  const k = r * basePrime;

  const signOp = a * m + c * n - r >= 2 ? -1 : 1;
  const netCoeff = a * m + c * n + signOp * r;

  const term1 = a === 1 ? `\\sqrt{${b}}` : `${a}\\sqrt{${b}}`;
  const term2 = c === 1 ? `\\sqrt{${d}}` : `${c}\\sqrt{${d}}`;
  const term3 = `\\frac{${k}}{\\sqrt{${basePrime}}}`;
  const opStr = signOp === -1 ? '-' : '+';

  return {
    id: makeId('num_sqrt'),
    unit: 'numbers',
    unitLabel: UNIT_META.numbers.label,
    topicLabel: '平方根の計算と有理化',
    difficulty,
    points: difficulty === 'advanced' ? 120 : 100,
    question: `次の式を計算せよ。\n$${term1} + ${term2} ${opStr} ${term3}$`,
    answerDisplay: `$${netCoeff}\\sqrt{${basePrime}}$`,
    acceptedAnswers: [`${netCoeff}√${basePrime}`],
    answerHint: `例: $5\\sqrt{2}$（下の √ ボタンが使えます）`,
    explanation: {
      formula: `$\\sqrt{a^2 b} = a\\sqrt{b} \\quad / \\quad \\frac{k}{\\sqrt{p}} = \\frac{k\\sqrt{p}}{p}$`,
      steps: [
        `根号の中を簡単にする：$${term1} = ${a === 1 ? '' : `${a} \\times `}${m}\\sqrt{${basePrime}} = ${a * m}\\sqrt{${basePrime}}$、$${term2} = ${c === 1 ? '' : `${c} \\times `}${n}\\sqrt{${basePrime}} = ${c * n}\\sqrt{${basePrime}}$`,
        `分母を有理化する：$\\frac{${k}}{\\sqrt{${basePrime}}} = \\frac{${k}\\sqrt{${basePrime}}}{${basePrime}} = ${r === 1 ? '' : r}\\sqrt{${basePrime}}$`,
        `同類項をまとめる：$(${a * m} + ${c * n} ${opStr} ${r})\\sqrt{${basePrime}} = ${netCoeff}\\sqrt{${basePrime}}$`,
      ],
      keyPoint: `分母の有理化では、分母と分子に同じ $\\sqrt{${basePrime}}$ を掛けて整数 ${basePrime} で約分することを忘れないようにしましょう。`,
    },
  };
}

function genExprValueSqrt(difficulty: Difficulty): MathProblem {
  const a = randInt(2, 5);
  const b = pick([2, 3, 5, 6, 7]);
  const c = difficulty === 'advanced' ? randInt(-6, 8) : randInt(1, 6);
  const signA = difficulty === 'advanced' ? pick([1, -1]) : 1;

  const k = signA * a;
  const twoK = -2 * k;
  const ans = b - k * k + c;

  const xStr = `${k} + \\sqrt{${b}}`;
  const exprStr = `x^2 ${formatSignedTerm(twoK, 'x')} ${formatSignedTerm(c)}`.replace(/\s+/g, ' ').trim();

  return {
    id: makeId('num_expr'),
    unit: 'numbers',
    unitLabel: UNIT_META.numbers.label,
    topicLabel: '式の値（工夫して代入）',
    difficulty,
    points: difficulty === 'advanced' ? 120 : 100,
    question: `$x = ${xStr}$ のとき、$${exprStr}$ の値を求めよ。`,
    answerDisplay: `$${ans}$`,
    acceptedAnswers: [`${ans}`],
    answerHint: '整数で入力',
    explanation: {
      formula: `$x - k = \\sqrt{b} \\implies (x - k)^2 = b$`,
      steps: [
        `そのまま代入せず、有理数部分 $${k}$ を左辺へ移項して $x ${k > 0 ? `- ${k}` : `+ ${Math.abs(k)}`} = \\sqrt{${b}}$ とする。`,
        `両辺を2乗すると、$(x ${k > 0 ? `- ${k}` : `+ ${Math.abs(k)}`})^2 = ${b}$ すなわち $x^2 ${formatSignedTerm(twoK, 'x')} + ${k * k} = ${b}$`,
        `よって $x^2 ${formatSignedTerm(twoK, 'x')} = ${b - k * k}$ となる。`,
        `求める式に代入すると、$(${b - k * k}) ${formatSignedTerm(c)} = ${ans}$`,
      ],
      keyPoint: `ルートを含む式の値は「ルートだけを片側に残して2乗する」ことで計算ミスを劇的に減らせます。`,
    },
  };
}

function genFactoringIdentity(difficulty: Difficulty): MathProblem {
  const s = randInt(5, 10);
  const p = randInt(2, 5);
  const askDiffSq = difficulty === 'advanced';
  const ans = askDiffSq ? s * s - 4 * p : s * s - 2 * p;
  const targetExpr = askDiffSq ? '(x - y)^2' : 'x^2 + y^2';

  return {
    id: makeId('num_fact'),
    unit: 'numbers',
    unitLabel: UNIT_META.numbers.label,
    topicLabel: '乗法公式・対称式の値',
    difficulty,
    points: difficulty === 'advanced' ? 120 : 100,
    question: `$x + y = ${s}$、$xy = ${p}$ のとき、$${targetExpr}$ の値を求めよ。`,
    answerDisplay: `$${ans}$`,
    acceptedAnswers: [`${ans}`],
    answerHint: '整数で入力',
    explanation: {
      formula: askDiffSq
        ? `$(x - y)^2 = (x + y)^2 - 4xy$`
        : `$x^2 + y^2 = (x + y)^2 - 2xy$`,
      steps: askDiffSq
        ? [
            `展開公式より $(x - y)^2 = x^2 - 2xy + y^2$、また $(x + y)^2 = x^2 + 2xy + y^2$`,
            `差をとると $(x - y)^2 = (x + y)^2 - 4xy$ と変形できる。`,
            `$x + y = ${s}$、$xy = ${p}$ を代入すると、$${s}^2 - 4 \\times ${p} = ${s * s} - ${4 * p} = ${ans}$`,
          ]
        : [
            `$(x + y)^2 = x^2 + 2xy + y^2$ を変形すると、$x^2 + y^2 = (x + y)^2 - 2xy$`,
            `$x + y = ${s}$、$xy = ${p}$ を代入すると、$${s}^2 - 2 \\times ${p} = ${s * s} - ${2 * p} = ${ans}$`,
          ],
      keyPoint: `$x + y$ と $xy$ が与えられたら、$(x + y)^2$ の展開公式から余分な $2xy$ や $4xy$ を引き算して作ります。`,
    },
  };
}

function genPrimeSqrtNatural(difficulty: Difficulty): MathProblem {
  const primes = [2, 3, 5, 7];
  const p1 = pick(primes);
  const p2 = difficulty === 'advanced' ? pick(primes.filter((v) => v !== p1)) : 1;
  const k = randInt(2, 4);
  const A = k * k * p1 * p2;
  const ans = p1 * p2;
  const isDivision = difficulty === 'advanced' && Math.random() > 0.5;
  const factorStr =
    p2 === 1 ? `${k}^2 \\times ${p1}` : `${k}^2 \\times ${p1} \\times ${p2}`;

  return {
    id: makeId('num_prime'),
    unit: 'numbers',
    unitLabel: UNIT_META.numbers.label,
    topicLabel: '素因数分解と平方根',
    difficulty,
    points: difficulty === 'advanced' ? 120 : 100,
    question: isDivision
      ? `$\\sqrt{\\frac{${A}}{n}}$ が自然数となるような自然数 $n$ のうち、最も小さい値を求めよ。`
      : `$\\sqrt{${A}n}$ が自然数となるような自然数 $n$ のうち、最も小さい値を求めよ。`,
    answerDisplay: `$${ans}$`,
    acceptedAnswers: [`${ans}`, `n=${ans}`],
    answerHint: '自然数で入力',
    explanation: {
      formula: `素因数分解してすべての素因数の指数を偶数にする`,
      steps: [
        `$${A}$ を素因数分解すると、$${A} = ${factorStr}$ となる。`,
        isDivision
          ? `ルートが自然数になるには、約分後に残る素因数の指数がすべて偶数（2乗）になる必要がある。`
          : `ルートが自然数になるには、すべての素因数の指数が偶数（2乗）になる必要がある。`,
        `2乗のペアになっていない素因数は ${p2 === 1 ? `$${p1}$` : `$${p1}$ と $${p2}$`} なので、最小の自然数 $n$ は $${p2 === 1 ? p1 : `${p1} \\times ${p2} = ${ans}`}$ となる。`,
      ],
      keyPoint: `素因数分解で「ペアにならずに余った素因数」をすべて掛け合わせた数が最小の $n$ です。`,
    },
  };
}

function genFactoringNumericTrick(difficulty: Difficulty): MathProblem {
  const base = difficulty === 'advanced' ? pick([50, 100, 200]) : pick([50, 100]);
  const delta = randInt(2, 7);
  const a = base + delta;
  const b = base - delta;
  const ans = a * a - b * b;

  return {
    id: makeId('num_trick'),
    unit: 'numbers',
    unitLabel: UNIT_META.numbers.label,
    topicLabel: '因数分解を使った計算の工夫',
    difficulty,
    points: difficulty === 'advanced' ? 110 : 100,
    question: `因数分解の公式を利用して、次の計算をせよ。\n$${a}^2 - ${b}^2$`,
    answerDisplay: `$${ans}$`,
    acceptedAnswers: [`${ans}`],
    answerHint: '整数で入力',
    explanation: {
      formula: `$a^2 - b^2 = (a + b)(a - b)$`,
      steps: [
        `2乗の差の公式を使うと、$${a}^2 - ${b}^2 = (${a} + ${b})(${a} - ${b})$`,
        `かっこ内をそれぞれ計算すると、$(${a + b}) \\times (${a - b})$`,
        `掛け算を実行して、$${a + b} \\times ${a - b} = ${ans}$`,
      ],
      keyPoint: `大きな数の2乗をそのまま計算せず、$(a+b)(a-b)$ に直すとキリのよい数（$${a + b}$）が現れます。`,
    },
  };
}

// ============================================================================
// 2. 方程式・連立・二次 (Equations)
// ============================================================================

function genSystemWordTickets(difficulty: Difficulty): MathProblem {
  const adultPrice = randInt(5, 11) * 100;
  const childPrice = adultPrice - randInt(2, 4) * 100;
  const m = randInt(3, 5);
  const n = randInt(1, 3);
  const p = randInt(1, m - 1);
  const q = randInt(n + 1, n + 4);

  const total1 = m * adultPrice + n * childPrice;
  const total2 = p * adultPrice + q * childPrice;

  const askBoth = difficulty === 'advanced';
  const ans = askBoth ? adultPrice + childPrice : adultPrice;

  return {
    id: makeId('eq_sys'),
    unit: 'equations',
    unitLabel: UNIT_META.equations.label,
    topicLabel: '連立方程式の文章題',
    difficulty,
    points: difficulty === 'advanced' ? 120 : 100,
    question: `ある美術館の入館料は、大人 $${m}$ 人と子ども $${n}$ 人の合計が $${total1}$ 円、大人 $${p}$ 人と子ども $${q}$ 人の合計が $${total2}$ 円である。\n${askBoth ? '大人1人と子ども1人の入館料の合計' : '大人1人の入館料'}を求めよ。`,
    answerDisplay: `$${ans}$円`,
    acceptedAnswers: [`${ans}`, `${ans}円`],
    answerHint: '金額を数値で入力（例: 800）',
    explanation: {
      formula: `$\\sys{${m}x + ${n}y = ${total1}}{${p}x + ${q}y = ${total2}}$`,
      steps: [
        `大人1人を $x$ 円、子ども1人を $y$ 円として連立方程式を立てる：$${m}x + ${n}y = ${total1}$ …①、$${p}x + ${q}y = ${total2}$ …②`,
        `$y$ の係数をそろえるため、①$\\times ${q} -$ ②$\\times ${n}$ を計算すると、$(${m * q} - ${p * n})x = ${total1 * q} - ${total2 * n}$`,
        `よって $${m * q - p * n}x = ${total1 * q - total2 * n}$ より $x = ${adultPrice}$、①に代入して $y = ${childPrice}$`,
        askBoth
          ? `求める合計は $x + y = ${adultPrice} + ${childPrice} = ${ans}$ 円。`
          : `よって大人1人の入館料は $${adultPrice}$ 円。`,
      ],
      keyPoint: `求めたい対象を文字 $(x, y)$ で置き、問題文の「〜円」という等式をそのまま2本立てるのが基本です。`,
    },
  };
}

function genSystemSharedSolution(difficulty: Difficulty): MathProblem {
  const x0 = randInt(2, 5);
  const y0 = randInt(1, 4);
  const a = randInt(2, 5);
  const b = randInt(-4, -1);
  const k = randInt(2, 3);

  const c1 = k * x0 + y0;
  const c2 = a * x0 + b * y0;
  const d1 = x0 - y0;
  const c3 = b * x0 - a * y0;

  const askB = difficulty === 'advanced';
  const ans = askB ? b : a;
  const varName = askB ? 'b' : 'a';

  return {
    id: makeId('eq_share'),
    unit: 'equations',
    unitLabel: UNIT_META.equations.label,
    topicLabel: '同じ解をもつ連立方程式',
    difficulty,
    points: difficulty === 'advanced' ? 130 : 110,
    question: `2つの連立方程式 $\\sys{${k}x + y = ${c1}}{ax ${formatSignedTerm(b, 'y')} = ${c2}}$ と $\\sys{x - y = ${d1}}{bx - ay = ${c3}}$ が同じ解をもつとき、$${varName}$ の値を求めよ。`,
    answerDisplay: `$${ans}$`,
    acceptedAnswers: [`${ans}`, `${varName}=${ans}`],
    answerHint: `整数で入力（負の数は - をつける）`,
    explanation: {
      formula: `文字 $a, b$ を含まない2式から先に $(x, y)$ を求める`,
      steps: [
        `同じ解をもつので、$a, b$ を含まない2式 $\\sys{${k}x + y = ${c1}}{x - y = ${d1}}$ を先に解く。`,
        `2式を足すと $${k + 1}x = ${c1 + d1}$ より $x = ${x0}$、よって $y = ${x0} - ${d1} = ${y0}$`,
        `$(x, y) = (${x0}, ${y0})$ を残りの2式に代入すると、$${x0}a + ${y0}b = ${c2}$、$-${y0}a + ${x0}b = ${c3}$`,
        `この $a, b$ の連立方程式を解くと、$a = ${a}$、$b = ${b}$ となる。`,
      ],
      keyPoint: `4つの式のうち「未知定数 $a, b$ が入っていない2式」を組み合わせて、先に $(x, y)$ を確定させるのが定石です。`,
    },
  };
}

function genQuadraticFormula(difficulty: Difficulty): MathProblem {
  if (difficulty === 'standard') {
    const r1 = randInt(2, 6);
    const r2 = randInt(-5, -1);
    const b = -(r1 + r2);
    const c = r1 * r2;
    const eqStr = `x^2 ${formatSignedTerm(b, 'x')} ${formatSignedTerm(c)} = 0`.replace(/\s+/g, ' ').trim();

    return {
      id: makeId('eq_quad_other'),
      unit: 'equations',
      unitLabel: UNIT_META.equations.label,
      topicLabel: '二次方程式の解と係数',
      difficulty,
      points: 100,
      question: `二次方程式 $x^2 + ax ${formatSignedTerm(c)} = 0$ の解の1つが $x = ${r1}$ であるとき、もう1つの解を求めよ。`,
      answerDisplay: `$x = ${r2}$`,
      acceptedAnswers: [`x=${r2}`, `${r2}`],
      answerHint: '数値または x=数値 で入力（例: -3）',
      explanation: {
        formula: `解を代入して定数 $a$ を求め、因数分解する`,
        steps: [
          `解の1つが $x = ${r1}$ なので、元の式に代入する：$${r1}^2 + ${r1}a ${formatSignedTerm(c)} = 0$`,
          `$${r1}a = ${-(r1 * r1 + c)}$ より $a = ${b}$ が求まる。`,
          `元の式は $${eqStr}$ となり、因数分解すると $(x - ${r1})(x + ${Math.abs(r2)}) = 0$`,
          `よって、もう1つの解は $x = ${r2}$ となる。`,
        ],
        keyPoint: `「解が $x = ${r1}$」と言われたら、まず代入して未知数 $a$ を決定するのが確実です。`,
      },
    };
  }

  const candidates: Array<{ b: number; c: number; D: number }> = [];
  for (const b of [-5, -3, -1, 1, 3, 5]) {
    for (let c = -6; c <= 4; c++) {
      if (c === 0) continue;
      const D = b * b - 4 * c;
      if (D > 1 && D <= 41 && isSquareFree(D)) {
        candidates.push({ b, c, D });
      }
    }
  }
  const { b, c, D } = pick(candidates);
  const eqStr = `x^2 ${formatSignedTerm(b, 'x')} ${formatSignedTerm(c)} = 0`.replace(/\s+/g, ' ').trim();

  return {
    id: makeId('eq_quad_f'),
    unit: 'equations',
    unitLabel: UNIT_META.equations.label,
    topicLabel: '二次方程式の解の公式',
    difficulty,
    points: 120,
    question: `二次方程式 $${eqStr}$ を解け。`,
    answerDisplay: `$x = \\frac{${-b} \\pm \\sqrt{${D}}}{2}$`,
    acceptedAnswers: [`x=(${-b}±√${D})/2`, `(${-b}±√${D})/2`],
    answerHint: `例: $(-3\\pm\\sqrt{13})/2$（± と √ ボタンが使えます）`,
    explanation: {
      formula: `$ax^2 + bx + c = 0 \\implies x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$`,
      steps: [
        `各係数は $a = 1$、$b = ${b}$、$c = ${c}$ である。`,
        `根号の中 $b^2 - 4ac$ を計算すると、$(${b})^2 - 4 \\times 1 \\times (${c}) = ${b * b} ${-4 * c >= 0 ? `+ ${-4 * c}` : `- ${Math.abs(-4 * c)}`} = ${D}$`,
        `解の公式に代入して、$x = \\frac{-(${b}) \\pm \\sqrt{${D}}}{2 \\times 1} = \\frac{${-b} \\pm \\sqrt{${D}}}{2}$`,
      ],
      keyPoint: `公式の分子の先頭は $-b$（符号反転）、根号の中は $b^2 - 4ac$（$c$ が負なら $+4|c|$ になる）に注意しましょう。`,
    },
  };
}

function genQuadraticBorderPath(difficulty: Difficulty): MathProblem {
  const x = randInt(2, 4);
  const wInner = randInt(5, 9);
  const hInner = randInt(4, wInner - 1);
  const W = wInner + x;
  const H = hInner + x;
  const S = wInner * hInner;
  const sumWH = W + H;
  const constTerm = W * H - S;
  const otherRoot = sumWH - x;

  return {
    id: makeId('eq_path'),
    unit: 'equations',
    unitLabel: UNIT_META.equations.label,
    topicLabel: '二次方程式の応用（道幅）',
    difficulty,
    points: difficulty === 'advanced' ? 130 : 110,
    question: `縦 $${H}$ m、横 $${W}$ mの長方形の土地に、右の図のように縦と横に同じ幅 $x$ mの通路を作ったところ、残りの花だんの面積が $${S}$ m²になった。通路の幅 $x$ を求めよ。`,
    answerDisplay: `$${x}$m`,
    acceptedAnswers: [`${x}`, `${x}m`, `x=${x}`],
    answerHint: '幅を数値で入力（例: 2）',
    diagram: {
      type: 'rectangle_path',
      width: W,
      height: H,
      pathWidth: x,
    },
    explanation: {
      formula: `花だんを寄せて1つの長方形として面積を表す：$(${H} - x)(${W} - x) = ${S}$`,
      steps: [
        `通路を端に寄せて考えると、花だんの部分は縦 $(${H} - x)$ m、横 $(${W} - x)$ mの長方形になる。`,
        `面積の式は $(${H} - x)(${W} - x) = ${S}$、展開して整理すると $x^2 - ${sumWH}x + ${constTerm} = 0$`,
        `因数分解すると $(x - ${x})(x - ${otherRoot}) = 0$ より、$x = ${x}, ${otherRoot}$`,
        `通路の幅は $0 < x < ${H}$ を満たす必要があるため、$x = ${otherRoot}$ は問題に適さない。よって $x = ${x}$ m。`,
      ],
      keyPoint: `二次方程式の文章題では、求めた2つの解が「長さや範囲の条件（$0 < x < ${H}$）」に適するかを必ず確認します。`,
    },
  };
}

function genConsecutiveIntegersQuadratic(difficulty: Difficulty): MathProblem {
  const n = difficulty === 'advanced' ? randInt(7, 13) : randInt(3, 8);
  const sumSq = n * n + (n + 1) * (n + 1);
  const constC = (1 - sumSq) / 2;
  const negRoot = -(n + 1);

  return {
    id: makeId('eq_consec'),
    unit: 'equations',
    unitLabel: UNIT_META.equations.label,
    topicLabel: '二次方程式の応用（連続する自然数）',
    difficulty,
    points: difficulty === 'advanced' ? 120 : 100,
    question: `連続する2つの自然数があり、それぞれの数の2乗の和が $${sumSq}$ になるという。この2つの自然数を求めよ。`,
    answerDisplay: `$${n}$ と $${n + 1}$`,
    acceptedAnswers: [`${n},${n + 1}`, `${n}と${n + 1}`, `${n + 1}と${n}`],
    allowUnorderedComma: true,
    answerHint: `コンマ区切りで2つ入力（例: ${n}, ${n + 1}）`,
    explanation: {
      formula: `小さい方の自然数を $n$ とおくと、次の自然数は $n + 1$ と表せる`,
      steps: [
        `題意より $n^2 + (n + 1)^2 = ${sumSq}$`,
        `展開して整理すると $2n^2 + 2n + 1 = ${sumSq}$、両辺を $2$ で割ると $n^2 + n ${formatSignedTerm(constC)} = 0$`,
        `因数分解すると $(n - ${n})(n + ${Math.abs(negRoot)}) = 0$ より $n = ${n}, ${negRoot}$`,
        `$n$ は自然数（正の整数）なので $n = ${n}$。よって2つの数は $${n}$ と $${n + 1}$。`,
      ],
      keyPoint: `二次方程式では負の解が出ることが多いため、「自然数なので $n > 0$」という吟味を必ず行います。`,
    },
  };
}

// ============================================================================
// Basic Level Generators for 数と式・方程式 (基礎・入門レベル)
// ============================================================================

function genBasicSignedArithmetic(): MathProblem {
  const a = pick([-8, -6, -5, -4, -3, 4, 6, 7, 9, 12]);
  const b = randInt(2, 5);
  const c = pick([-4, -3, -2, 2, 3, 4]);
  const useMinus = Math.random() > 0.5;
  const prod = b * c;
  const ans = useMinus ? a - prod : a + prod;

  const cStr = c < 0 ? `(${c})` : `${c}`;
  const opStr = useMinus ? '-' : '+';

  return {
    id: makeId('num_b_sign'),
    unit: 'numbers',
    unitLabel: UNIT_META.numbers.label,
    topicLabel: '正負の数の四則計算',
    difficulty: 'basic',
    points: 80,
    question: `次の計算をせよ。\n$${a} ${opStr} ${b} \\times ${cStr}$`,
    answerDisplay: `$${ans}$`,
    acceptedAnswers: [`${ans}`],
    answerHint: '整数で入力（負の数は - をつける）',
    explanation: {
      formula: `かけ算・わり算を、たし算・ひき算より先に計算する`,
      steps: [
        `先にかける部分 $${b} \\times ${cStr} = ${prod}$ を計算する。`,
        `元の式に当てはめると、$${a} ${opStr} ${prod < 0 ? `(${prod})` : prod}$`,
        useMinus
          ? `ひき算をたし算に直すと $${a} + (${-prod}) = ${ans}$`
          : `計算すると $${a} + ${prod} = ${ans}$`,
      ],
      keyPoint: `左から順に計算せず、必ず「乗法（×）・除法（÷）」を先にまとめるのが正負の計算の基本です。`,
    },
  };
}

function genBasicLinearSimplify(): MathProblem {
  const p = randInt(2, 4);
  const q = randInt(2, 3);
  const a = randInt(2, 3);
  const c = randInt(1, a);
  const b = pick([-4, -3, -2, 2, 3, 4]);
  const d = pick([-4, -3, -2, 2, 3, 4]);

  const nx = p * a - q * c;
  const safeA = nx === 0 ? a + 1 : a;
  const netX = p * safeA - q * c;
  const nc = p * b - q * d;
  const safeD = nc === 0 ? d + 1 : d;
  const netC = p * b - q * safeD;

  const fmtAxB = (coeff: number, cst: number) =>
    `${coeff === 1 ? '' : coeff}x ${cst >= 0 ? `+ ${cst}` : `- ${Math.abs(cst)}`}`;
  const fmtAns = (kx: number, kc: number) =>
    `${kx === 1 ? 'x' : `${kx}x`} ${kc >= 0 ? `+ ${kc}` : `- ${Math.abs(kc)}`}`;
  const ansLatex = fmtAns(netX, netC);
  const ansPlain = ansLatex.replace(/\s+/g, '');

  return {
    id: makeId('num_b_lin'),
    unit: 'numbers',
    unitLabel: UNIT_META.numbers.label,
    topicLabel: '1次式の加法・減法（かっこ外し）',
    difficulty: 'basic',
    points: 80,
    question: `次の式を計算せよ。\n$${p}(${fmtAxB(safeA, b)}) - ${q}(${fmtAxB(c, safeD)})$`,
    answerDisplay: `$${ansLatex}$`,
    acceptedAnswers: [ansPlain],
    answerHint: '文字式で入力（例: 4x+5）',
    explanation: {
      formula: `分配法則：$m(a + b) = ma + mb$（後ろのマイナス符号に注意）`,
      steps: [
        `前のかっこを外すと、$${p * safeA}x ${formatSignedTerm(p * b)}$`,
        `後ろのかっこは $-${q}$ を両方にかけるので、$-${q * c}x ${formatSignedTerm(-q * safeD)}$`,
        `同類項をまとめると、$(${p * safeA} - ${q * c})x + (${p * b} ${formatSignedTerm(-q * safeD)}) = ${ansLatex}$`,
      ],
      keyPoint: `「$-${q}(\\dots)$」を展開するとき、後ろの定数項にもマイナスを掛け忘れないよう注意しましょう。`,
    },
  };
}

function genBasicExpandOrFactor(): MathProblem {
  const u = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
  const vPool = [-5, -4, -3, -2, 2, 3, 4, 5].filter((val) => val !== u && val !== -u);
  const v = pick(vPool);
  const low = Math.min(u, v);
  const high = Math.max(u, v);

  const b = low + high;
  const c = low * high;
  const expanded = `x^2 ${formatSignedTerm(b, 'x')} ${formatSignedTerm(c)}`.replace(/\s+/g, ' ').trim();
  const fmtParen = (k1: number, k2: number) =>
    `(x ${k1 >= 0 ? `+ ${k1}` : `- ${Math.abs(k1)}`})(x ${k2 >= 0 ? `+ ${k2}` : `- ${Math.abs(k2)}`})`;

  const askFactor = Math.random() > 0.5;

  if (askFactor) {
    const p1 = fmtParen(low, high);
    const p2 = fmtParen(high, low);
    return {
      id: makeId('num_b_fac'),
      unit: 'numbers',
      unitLabel: UNIT_META.numbers.label,
      topicLabel: '因数分解の基本',
      difficulty: 'basic',
      points: 80,
      question: `次の式を因数分解せよ。\n$${expanded}$`,
      answerDisplay: `$${p1}$`,
      acceptedAnswers: [p1.replace(/\s+/g, ''), p2.replace(/\s+/g, '')],
      answerHint: '例: (x+2)(x-3)',
      explanation: {
        formula: `$x^2 + (a + b)x + ab = (x + a)(x + b)$`,
        steps: [
          `かけて $${c}$、たして $${b}$ になる2つの整数を探す。`,
          `$${low} \\times (${high}) = ${c}$、$${low} + (${high}) = ${b}$ より、2つの数は $${low}$ と $${high}$`,
          `よって $${p1}$ となる。`,
        ],
        keyPoint: `「積が定数項 $${c}$、和が $x$ の係数 $${b}$」の順番で数のペアを探すと見つけやすいです。`,
      },
    };
  }

  return {
    id: makeId('num_b_exp'),
    unit: 'numbers',
    unitLabel: UNIT_META.numbers.label,
    topicLabel: '乗法公式による展開',
    difficulty: 'basic',
    points: 80,
    question: `次の式を展開せよ。\n$${fmtParen(low, high)}$`,
    answerDisplay: `$${expanded}$`,
    acceptedAnswers: [expanded.replace(/\s+/g, '')],
    answerHint: '例: x²+5x+6（² ボタンが使えます）',
    explanation: {
      formula: `$(x + a)(x + b) = x^2 + (a + b)x + ab$`,
      steps: [
        `$x$ の係数は2数の和：$${low} + (${high}) = ${b}$`,
        `定数項は2数の積：$${low} \\times (${high}) = ${c}$`,
        `よって展開すると $${expanded}$`,
      ],
      keyPoint: `「真ん中はたし算、後ろはかけ算」と覚えると一瞬で展開できます。`,
    },
  };
}

function genBasicSqrtSimple(): MathProblem {
  const p = pick([2, 3, 5]);
  const m = randInt(2, 4);
  const n = randInt(1, 3);
  const a = m * m * p;
  const b = n * n * p;
  const ansCoeff = m + n;
  const bTerm = n === 1 ? `\\sqrt{${p}}` : `\\sqrt{${b}}`;

  return {
    id: makeId('num_b_sqrt'),
    unit: 'numbers',
    unitLabel: UNIT_META.numbers.label,
    topicLabel: '平方根のたし算（基礎）',
    difficulty: 'basic',
    points: 80,
    question: `次の計算をせよ。\n$\\sqrt{${a}} + ${bTerm}$`,
    answerDisplay: `$${ansCoeff}\\sqrt{${p}}$`,
    acceptedAnswers: [`${ansCoeff}√${p}`],
    answerHint: `例: $5\\sqrt{2}$（下の √ ボタンが使えます）`,
    explanation: {
      formula: `$\\sqrt{a^2 b} = a\\sqrt{b}$ に直してから同類項をまとめる`,
      steps: [
        `$\\sqrt{${a}} = \\sqrt{${m}^2 \\times ${p}} = ${m}\\sqrt{${p}}$`,
        n === 1
          ? `後ろの項はそのまま $\\sqrt{${p}}$（係数は $1$）`
          : `$\\sqrt{${b}} = \\sqrt{${n}^2 \\times ${p}} = ${n}\\sqrt{${p}}$`,
        `ルートの中が $\\sqrt{${p}}$ でそろったので、$(${m} + ${n})\\sqrt{${p}} = ${ansCoeff}\\sqrt{${p}}$`,
      ],
      keyPoint: `$\\sqrt{${a}} + \\sqrt{${b}}$ をそのまま $\\sqrt{${a + b}}$ にしてしまわないように注意！必ず「$a\\sqrt{b}$」の形に直してから足します。`,
    },
  };
}

function genBasicLinearEquation(): MathProblem {
  const x0 = pick([-4, -3, -2, 2, 3, 4, 5, 6]);
  const a = randInt(3, 6);
  const c = randInt(1, a - 1);
  const b = pick([-7, -5, -4, -3, -2, 2, 3, 5, 7]);
  const d = (a - c) * x0 + b;

  const lhs = `${a}x ${formatSignedTerm(b)}`;
  const rhs = `${c === 1 ? '' : c}x ${formatSignedTerm(d)}`;

  return {
    id: makeId('eq_b_lin'),
    unit: 'equations',
    unitLabel: UNIT_META.equations.label,
    topicLabel: '1次方程式の解き方',
    difficulty: 'basic',
    points: 80,
    question: `次の方程式を解け。\n$${lhs} = ${rhs}$`,
    answerDisplay: `$x = ${x0}$`,
    acceptedAnswers: [`x=${x0}`, `${x0}`],
    answerHint: '数値または x=数値 で入力（例: 4）',
    explanation: {
      formula: `文字の項を左辺に、数の項を右辺に移項して $ax = b$ の形にする`,
      steps: [
        `$x$ の項を左辺へ、定数項を右辺へ移項すると、$${a}x - ${c === 1 ? '' : c}x = ${d} ${formatSignedTerm(-b)}$`,
        `両辺を整理すると、$${a - c}x = ${d - b}$`,
        `両辺を $${a - c}$ で割って、$x = ${x0}$`,
      ],
      keyPoint: `移項するときは必ず「符号（＋と−）を逆にする」ことを意識しましょう。`,
    },
  };
}

function genBasicProportion(): MathProblem {
  const a = pick([2, 3, 4, 5]);
  const b = pick([2, 3, 4, 5, 7].filter((v) => v !== a));
  const m = randInt(2, 5);
  const c = b * m;
  const x0 = a * m;

  return {
    id: makeId('eq_b_prop'),
    unit: 'equations',
    unitLabel: UNIT_META.equations.label,
    topicLabel: '比例式の計算',
    difficulty: 'basic',
    points: 80,
    question: `次の比例式で、$x$ の値を求めよ。\n$${a} : ${b} = x : ${c}$`,
    answerDisplay: `$x = ${x0}$`,
    acceptedAnswers: [`x=${x0}`, `${x0}`],
    answerHint: '数値で入力（例: 12）',
    explanation: {
      formula: `$a : b = c : d \\implies ad = bc$（外項の積＝内項の積）`,
      steps: [
        `「外側の積＝内側の積」を使うと、$${b} \\times x = ${a} \\times ${c}$`,
        `すなわち $${b}x = ${a * c}$`,
        `両辺を $${b}$ で割ると、$x = ${x0}$`,
      ],
      keyPoint: `右辺の $${c}$ が左辺の $${b}$ の $${m}$ 倍になっていることに気づけば、$x = ${a} \\times ${m} = ${x0}$ と暗算でも解けます。`,
    },
  };
}

function genBasicSystemSimple(): MathProblem {
  const x0 = randInt(2, 7);
  const y0 = randInt(1, 6);
  const safeY = y0 === x0 ? y0 + 1 : y0;
  const k = randInt(2, 3);
  const c1 = k * x0 + safeY;
  const c2 = x0 + safeY;

  return {
    id: makeId('eq_b_sys'),
    unit: 'equations',
    unitLabel: UNIT_META.equations.label,
    topicLabel: '連立方程式の基本（加減法）',
    difficulty: 'basic',
    points: 80,
    question: `次の連立方程式を解け。\n$\\sys{${k}x + y = ${c1}}{x + y = ${c2}}$`,
    answerDisplay: `$x = ${x0}, \\; y = ${safeY}$`,
    acceptedAnswers: [`x=${x0},y=${safeY}`, `(${x0},${safeY})`, `${x0},${safeY}`],
    answerHint: `xとyの順にコンマ区切りで入力（例: ${x0}, ${safeY}）`,
    explanation: {
      formula: `同じ係数の文字（今回は $y$）をひき算で消去する`,
      steps: [
        `上の式から下の式をそのまま引くと $y$ が消える：$(${k}x + y) - (x + y) = ${c1} - ${c2}$`,
        `$${k - 1}x = ${c1 - c2}$ より $x = ${x0}$`,
        `下の式 $x + y = ${c2}$ に $x = ${x0}$ を代入すると、$${x0} + y = ${c2}$ より $y = ${safeY}$`,
      ],
      keyPoint: `2つの式の $y$ の係数が同じ $+1$ なので、そのまま「上の式 − 下の式」をするだけで $x$ が求まります。`,
    },
  };
}

function genBasicQuadraticSimple(): MathProblem {
  const usePlusMinus = Math.random() > 0.5;

  if (usePlusMinus) {
    const k = randInt(2, 9);
    return {
      id: makeId('eq_b_qpm'),
      unit: 'equations',
      unitLabel: UNIT_META.equations.label,
      topicLabel: '2乗の平方根を使う二次方程式',
      difficulty: 'basic',
      points: 80,
      question: `次の二次方程式を解け。\n$x^2 - ${k * k} = 0$`,
      answerDisplay: `$x = \\pm ${k}$`,
      acceptedAnswers: [`x=±${k}`, `±${k}`, `${k},-${k}`, `-${k},${k}`],
      allowUnorderedComma: true,
      answerHint: `例: ±${k} または ${k}, -${k}`,
      explanation: {
        formula: `$x^2 = a \\; (a > 0) \\implies x = \\pm\\sqrt{a}$`,
        steps: [
          `定数項を右辺に移項すると、$x^2 = ${k * k}$`,
          `2乗して $${k * k}$ になる数は正と負の2つあるので、$x = \\pm ${k}$`,
        ],
        keyPoint: `二次方程式では、プラスだけでなく「マイナス（$\\pm$）」を忘れずに書くのがポイントです。`,
      },
    };
  }

  const r1 = pick([-5, -4, -3, -2, 1, 2, 3]);
  const r2 = pick([-4, -3, -2, 2, 3, 4, 5, 6].filter((v) => v !== r1 && v !== -r1));
  const low = Math.min(r1, r2);
  const high = Math.max(r1, r2);
  const b = -(low + high);
  const c = low * high;
  const eqStr = `x^2 ${formatSignedTerm(b, 'x')} ${formatSignedTerm(c)} = 0`.replace(/\s+/g, ' ').trim();
  const fac1 = -low >= 0 ? `+ ${-low}` : `- ${Math.abs(-low)}`;
  const fac2 = -high >= 0 ? `+ ${-high}` : `- ${Math.abs(-high)}`;

  return {
    id: makeId('eq_b_qfac'),
    unit: 'equations',
    unitLabel: UNIT_META.equations.label,
    topicLabel: '因数分解による二次方程式',
    difficulty: 'basic',
    points: 80,
    question: `次の二次方程式を解け。\n$${eqStr}$`,
    answerDisplay: `$x = ${low}, \\; ${high}$`,
    acceptedAnswers: [`x=${low},${high}`, `${low},${high}`],
    allowUnorderedComma: true,
    answerHint: `2つの解をコンマ区切りで入力（例: ${low}, ${high}）`,
    explanation: {
      formula: `$(x - a)(x - b) = 0 \\implies x = a, \\; b$`,
      steps: [
        `左辺を因数分解すると、$(x ${fac1})(x ${fac2}) = 0$`,
        `それぞれのかっこが $0$ になる値を求めると、$x = ${low}, \\; ${high}$`,
      ],
      keyPoint: `$(x + m)(x + n) = 0$ の解は「かっこ内の数の符号を逆にしたもの」になります。`,
    },
  };
}

// ============================================================================
// Master Generator API
// ============================================================================

type GeneratorFn = (difficulty: Difficulty) => MathProblem;

const BASIC_UNIT_GENERATORS: Record<UnitId, Array<() => MathProblem>> = {
  arithmetic: [genArithBasicAddSub, genArithBasicMulDiv, genArithBasicOrderOps],
  numbers: [
    genBasicSignedArithmetic,
    genBasicLinearSimplify,
    genBasicExpandOrFactor,
    genBasicSqrtSimple,
  ],
  equations: [
    genBasicLinearEquation,
    genBasicProportion,
    genBasicSystemSimple,
    genBasicQuadraticSimple,
  ],
};

const UNIT_GENERATORS: Record<UnitId, GeneratorFn[]> = {
  arithmetic: [
    (diff) => (diff === 'advanced' ? genArithAdvanced() : genArithStandard()),
  ],
  numbers: [
    genSqrtCalc,
    genExprValueSqrt,
    genFactoringIdentity,
    genPrimeSqrtNatural,
    genFactoringNumericTrick,
  ],
  equations: [
    genSystemWordTickets,
    genSystemSharedSolution,
    genQuadraticFormula,
    genQuadraticBorderPath,
    genConsecutiveIntegersQuadratic,
  ],
};

export function generateProblem(
  unitFilter: UnitFilter = 'all',
  difficultyFilter: DifficultyFilter = 'mix',
  recentTopics: string[] = []
): MathProblem {
  const unit: UnitId =
    unitFilter === 'all' ? pick(['arithmetic', 'numbers', 'equations'] as const) : unitFilter;

  const difficulty: Difficulty =
    difficultyFilter === 'mix'
      ? pick(['basic', 'standard', 'advanced'] as const)
      : difficultyFilter;

  if (difficulty === 'basic') {
    const basicGens = BASIC_UNIT_GENERATORS[unit];
    for (let attempt = 0; attempt < 4; attempt++) {
      const problem = pick(basicGens)();
      if (!recentTopics.includes(problem.topicLabel) || attempt === 3) {
        return problem;
      }
    }
    return pick(basicGens)();
  }

  const generators = UNIT_GENERATORS[unit];

  for (let attempt = 0; attempt < 4; attempt++) {
    const gen = pick(generators);
    const problem = gen(difficulty);
    if (!recentTopics.includes(problem.topicLabel) || attempt === 3) {
      return problem;
    }
  }
  return pick(generators)(difficulty);
}

export function generateProblemSet(
  count: number,
  unitFilter: UnitFilter,
  difficultyFilter: DifficultyFilter
): MathProblem[] {
  const problems: MathProblem[] = [];
  const recentTopics: string[] = [];

  for (let i = 0; i < count; i++) {
    const unitForIndex: UnitFilter =
      unitFilter === 'all'
        ? (['arithmetic', 'numbers', 'equations'] as const)[(i + randInt(0, 2)) % 3]
        : unitFilter;

    const p = generateProblem(unitForIndex, difficultyFilter, recentTopics.slice(-2));
    recentTopics.push(p.topicLabel);
    problems.push(p);
  }
  return problems;
}
