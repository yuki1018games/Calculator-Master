import { UnitId } from '../types/math';

export interface UnitGuideItem {
  id: UnitId;
  title: string;
  subtitle: string;
  examFrequency: string;
  summary: string;
  formulas: Array<{
    name: string;
    expression: string;
    note: string;
  }>;
}

export const UNIT_GUIDE_ITEMS: UnitGuideItem[] = [
  {
    id: 'arithmetic',
    title: '四則演算',
    subtitle: 'たし算・ひき算・かけ算・わり算・計算の順序',
    examFrequency: 'すべての計算問題の土台（基礎〜標準）',
    summary:
      '暗算の正確さとスピードを鍛える基本の四則演算です。かっこやかけ算・わり算を先に計算するルールを徹底しましょう。',
    formulas: [
      {
        name: '四則計算の順序',
        expression: '$\\text{かっこ } (\\;) \\to \\text{かけ算・わり算 } (\\times, \\div) \\to \\text{たし算・ひき算 } (+, -)$',
        note: '左から順に計算せず、必ず「×・÷」のまとまりを先に計算します。',
      },
      {
        name: '分数のわり算',
        expression: '$\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c}$',
        note: '割る数の分母と分子をひっくり返して（逆数にして）かけ算に直します。',
      },
    ],
  },
  {
    id: 'numbers',
    title: '数と式・計算',
    subtitle: '平方根・展開と因数分解・素因数分解',
    examFrequency: '大問1で必出（配点 約20〜25%）',
    summary:
      '計算の正確さとスピードが合否を分けます。平方根の有理化や、乗法公式を使った式の値の工夫が頻出です。',
    formulas: [
      {
        name: '分母の有理化と根号の変形',
        expression: '$\\sqrt{a^2 b} = a\\sqrt{b} \\quad / \\quad \\frac{k}{\\sqrt{p}} = \\frac{k\\sqrt{p}}{p}$',
        note: '計算前にまずルートの中をできるだけ小さくするのが鉄則です。',
      },
      {
        name: '対称式の変形',
        expression: '$x^2 + y^2 = (x + y)^2 - 2xy$',
        note: '和 $x+y$ と積 $xy$ から2乗の和や差の2乗を導きます。',
      },
      {
        name: '素因数分解と平方数',
        expression: '$\\sqrt{A n} \\text{ が自然数} \\iff \\text{すべての素因数の指数が偶数}$',
        note: '素因数分解して「2乗のペアにならなかった数」を掛けます。',
      },
    ],
  },
  {
    id: 'equations',
    title: '方程式・連立・二次',
    subtitle: '連立方程式文章題・解の公式・図形応用',
    examFrequency: '大問1〜2で頻出（配点 約15〜20%）',
    summary:
      '連立方程式の文章題と二次方程式の解法・文章題が中心です。解が条件（正の数・範囲）に適するか必ず吟味しましょう。',
    formulas: [
      {
        name: '二次方程式の解の公式',
        expression: '$ax^2 + bx + c = 0 \\implies x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$',
        note: '因数分解できないときは迷わず解の公式を使い、約分忘れに注意します。',
      },
      {
        name: '道幅・図形の文章題',
        expression: '$(H - x)(W - x) = S$',
        note: '道を端に寄せて1つの長方形として面積を表すと考えやすくなります。',
      },
    ],
  },
];
