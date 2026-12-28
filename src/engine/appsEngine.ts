import { BaseMode, ComplexNumber } from './types';
import { formatComplex, nCr } from './mathEngine';

// ---------- Equation Solvers ----------

export function solveLinearSystem(matrix: number[][], rhs: number[]): { status: 'UNIQUE' | 'NONE' | 'INFINITE'; solution?: number[] } {
  const n = rhs.length;
  const aug = matrix.map((row, i) => [...row, rhs[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(aug[r][col]) > Math.abs(aug[pivotRow][col])) pivotRow = r;
    }
    if (Math.abs(aug[pivotRow][col]) < 1e-12) continue;
    [aug[col], aug[pivotRow]] = [aug[pivotRow], aug[col]];

    const pivot = aug[col][col];
    for (let j = col; j <= n; j++) aug[col][j] /= pivot;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = aug[r][col];
      for (let j = col; j <= n; j++) aug[r][j] -= factor * aug[col][j];
    }
  }

  for (let r = 0; r < n; r++) {
    const allZero = aug[r].slice(0, n).every((v) => Math.abs(v) < 1e-10);
    if (allZero && Math.abs(aug[r][n]) > 1e-10) return { status: 'NONE' };
    if (allZero) return { status: 'INFINITE' };
  }

  return {
    status: 'UNIQUE',
    solution: aug.map((row) => (Math.abs(row[n]) < 1e-12 ? 0 : row[n])),
  };
}

export function solveQuadratic(a: number, b: number, c: number): {
  roots: ComplexNumber[];
  vertex?: { x: number; y: number; type: 'Mín' | 'Máx' };
} {
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) < 1e-12) return { roots: [] };
    return { roots: [{ re: -c / b, im: 0 }] };
  }
  const disc = b * b - 4 * a * c;
  const vx = -b / (2 * a);
  const vy = a * vx * vx + b * vx + c;
  const vertex = { x: vx, y: vy, type: a > 0 ? ('Mín' as const) : ('Máx' as const) };

  if (disc >= 0) {
    const s = Math.sqrt(disc);
    return {
      roots: [
        { re: (-b + s) / (2 * a), im: 0 },
        { re: (-b - s) / (2 * a), im: 0 },
      ],
      vertex,
    };
  }
  const s = Math.sqrt(-disc);
  return {
    roots: [
      { re: -b / (2 * a), im: s / (2 * a) },
      { re: -b / (2 * a), im: -s / (2 * a) },
    ],
    vertex,
  };
}

export function solveCubic(a: number, b: number, c: number, d: number): ComplexNumber[] {
  if (Math.abs(a) < 1e-12) return solveQuadratic(b, c, d).roots;
  const p = (3 * a * c - b * b) / (3 * a * a);
  const q = (2 * b * b * b - 9 * a * b * c + 27 * a * a * d) / (27 * a * a * a);
  const shift = -b / (3 * a);
  const disc = (q * q) / 4 + (p * p * p) / 27;

  if (disc > 1e-12) {
    const s = Math.sqrt(disc);
    const u = Math.cbrt(-q / 2 + s);
    const v = Math.cbrt(-q / 2 - s);
    const x1 = u + v + shift;
    const re = -(u + v) / 2 + shift;
    const im = (Math.sqrt(3) * (u - v)) / 2;
    return [
      { re: x1, im: 0 },
      { re, im },
      { re, im: -im },
    ];
  }

  if (Math.abs(disc) <= 1e-12) {
    const u = Math.cbrt(-q / 2);
    return [
      { re: 2 * u + shift, im: 0 },
      { re: -u + shift, im: 0 },
      { re: -u + shift, im: 0 },
    ];
  }

  // Three distinct real roots (Casus irreducibilis)
  const r = Math.sqrt((-p * p * p) / 27);
  const phi = Math.acos(Math.max(-1, Math.min(1, -q / (2 * r))));
  const m = 2 * Math.cbrt(r);
  return [
    { re: m * Math.cos(phi / 3) + shift, im: 0 },
    { re: m * Math.cos((phi + 2 * Math.PI) / 3) + shift, im: 0 },
    { re: m * Math.cos((phi + 4 * Math.PI) / 3) + shift, im: 0 },
  ];
}

export function formatRootList(roots: ComplexNumber[]): string[] {
  return roots.map((r) => formatComplex(r, false, 'DEG'));
}

// ---------- Inequality Solver ----------

export type IneqOp = '>' | '<' | '>=' | '<=';

export function solvePolynomialInequality(
  coeffs: number[], // [a,b,c] or [a,b,c,d]
  op: IneqOp
): string {
  const evalPoly = (x: number) =>
    coeffs.reduce((acc, c, idx) => acc + c * Math.pow(x, coeffs.length - 1 - idx), 0);

  const rawRoots =
    coeffs.length === 3
      ? solveQuadratic(coeffs[0], coeffs[1], coeffs[2]).roots
      : solveCubic(coeffs[0], coeffs[1], coeffs[2], coeffs[3]);

  const realRoots = rawRoots
    .filter((r) => Math.abs(r.im) < 1e-9)
    .map((r) => parseFloat(r.re.toPrecision(7)))
    .sort((x, y) => x - y);

  // Deduplicate close roots
  const uniqueRoots: number[] = [];
  for (const r of realRoots) {
    if (uniqueRoots.length === 0 || Math.abs(r - uniqueRoots[uniqueRoots.length - 1]) > 1e-7) {
      uniqueRoots.push(r);
    }
  }

  const strict = op === '>' || op === '<';
  const wantPositive = op === '>' || op === '>=';
  const check = (val: number) => (wantPositive ? val > 0 : val < 0);

  const testPoints: Array<{ from: number | null; to: number | null; sample: number }> = [];
  if (uniqueRoots.length === 0) {
    return check(evalPoly(0)) ? 'Todos los reales (ℝ)' : 'Sin solución (∅)';
  }

  testPoints.push({ from: null, to: uniqueRoots[0], sample: uniqueRoots[0] - 1 });
  for (let i = 0; i < uniqueRoots.length - 1; i++) {
    testPoints.push({
      from: uniqueRoots[i],
      to: uniqueRoots[i + 1],
      sample: (uniqueRoots[i] + uniqueRoots[i + 1]) / 2,
    });
  }
  const last = uniqueRoots[uniqueRoots.length - 1];
  testPoints.push({ from: last, to: null, sample: last + 1 });

  const intervals = testPoints.filter((seg) => check(evalPoly(seg.sample)));
  if (intervals.length === testPoints.length && !strict) {
    return 'Todos los reales (ℝ)';
  }

  const lt = strict ? '<' : '≤';
  const gt = strict ? '>' : '≥';

  if (intervals.length === 0) {
    if (!strict && uniqueRoots.length > 0) {
      return uniqueRoots.map((r) => `x = ${r}`).join(', ');
    }
    return 'Sin solución (∅)';
  }

  return intervals
    .map((seg) => {
      if (seg.from === null) return `x ${lt} ${seg.to}`;
      if (seg.to === null) return `x ${gt} ${seg.from}`;
      return `${seg.from} ${lt} x ${lt} ${seg.to}`;
    })
    .join('  ∪  ');
}

// ---------- Statistics Engine ----------

export interface OneVarStats {
  n: number;
  mean: number;
  sumX: number;
  sumX2: number;
  sigmaX: number;
  sX: number;
  min: number;
  q1: number;
  med: number;
  q3: number;
  max: number;
}

function medianOfSorted(arr: number[]): number {
  const m = Math.floor(arr.length / 2);
  return arr.length % 2 === 0 ? (arr[m - 1] + arr[m]) / 2 : arr[m];
}

export function computeOneVarStats(values: number[]): OneVarStats | null {
  if (values.length === 0) return null;
  const n = values.length;
  const sumX = values.reduce((a, b) => a + b, 0);
  const sumX2 = values.reduce((a, b) => a + b * b, 0);
  const mean = sumX / n;
  const variancePop = Math.max(0, sumX2 / n - mean * mean);
  const varianceSample = n > 1 ? Math.max(0, (sumX2 - (sumX * sumX) / n) / (n - 1)) : 0;
  const sorted = [...values].sort((a, b) => a - b);
  const med = medianOfSorted(sorted);
  const mid = Math.floor(n / 2);
  const lower = sorted.slice(0, mid);
  const upper = n % 2 === 0 ? sorted.slice(mid) : sorted.slice(mid + 1);
  const q1 = lower.length > 0 ? medianOfSorted(lower) : sorted[0];
  const q3 = upper.length > 0 ? medianOfSorted(upper) : sorted[n - 1];

  return {
    n,
    mean,
    sumX,
    sumX2,
    sigmaX: Math.sqrt(variancePop),
    sX: Math.sqrt(varianceSample),
    min: sorted[0],
    q1,
    med,
    q3,
    max: sorted[n - 1],
  };
}

export interface LinearRegStats {
  n: number;
  a: number;
  b: number;
  r: number;
  r2: number;
  meanX: number;
  meanY: number;
}

export function computeLinearRegression(xs: number[], ys: number[]): LinearRegStats | null {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return null;
  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    sx += xs[i];
    sy += ys[i];
    sxx += xs[i] * xs[i];
    syy += ys[i] * ys[i];
    sxy += xs[i] * ys[i];
  }
  const denomX = n * sxx - sx * sx;
  const denomY = n * syy - sy * sy;
  if (Math.abs(denomX) < 1e-12) return null;
  const b = (n * sxy - sx * sy) / denomX;
  const a = (sy - b * sx) / n;
  const r = denomY > 1e-12 ? (n * sxy - sx * sy) / Math.sqrt(denomX * denomY) : 0;
  return { n, a, b, r, r2: r * r, meanX: sx / n, meanY: sy / n };
}

// ---------- Probability Distributions ----------

function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t) *
      Math.exp(-ax * ax);
  return sign * y;
}

export function normalPDF(x: number, mu: number, sigma: number): number {
  if (sigma <= 0) throw new Error('MATH');
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

export function normalCDF(lower: number, upper: number, mu: number, sigma: number): number {
  if (sigma <= 0) throw new Error('MATH');
  const phi = (v: number) => 0.5 * (1 + erf((v - mu) / (sigma * Math.SQRT2)));
  return phi(upper) - phi(lower);
}

// Acklam inverse standard normal approximation
export function inverseNormal(area: number, mu: number, sigma: number): number {
  if (area <= 0 || area >= 1 || sigma <= 0) throw new Error('MATH');
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const pLow = 0.02425;
  const pHigh = 1 - pLow;
  let z = 0;

  if (area < pLow) {
    const q = Math.sqrt(-2 * Math.log(area));
    z =
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (area <= pHigh) {
    const q = area - 0.5;
    const r = q * q;
    z =
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - area));
    z =
      -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  return mu + sigma * z;
}

export function binomialPD(x: number, n: number, p: number): number {
  const k = Math.round(x);
  const N = Math.round(n);
  if (k < 0 || k > N || p < 0 || p > 1) throw new Error('MATH');
  return nCr(N, k) * Math.pow(p, k) * Math.pow(1 - p, N - k);
}

export function binomialCD(x: number, n: number, p: number): number {
  const k = Math.round(x);
  const N = Math.round(n);
  if (k < 0 || k > N || p < 0 || p > 1) throw new Error('MATH');
  let sum = 0;
  for (let i = 0; i <= k; i++) sum += binomialPD(i, N, p);
  return sum;
}

export function poissonPD(x: number, lambda: number): number {
  const k = Math.round(x);
  if (k < 0 || lambda <= 0) throw new Error('MATH');
  let fact = 1;
  for (let i = 2; i <= k; i++) fact *= i;
  return (Math.pow(lambda, k) * Math.exp(-lambda)) / fact;
}

// ---------- Matrix Algebra (2x2 & 3x3) ----------

export function matAdd(a: number[][], b: number[][]): number[][] {
  return a.map((row, r) => row.map((v, c) => v + b[r][c]));
}

export function matSub(a: number[][], b: number[][]): number[][] {
  return a.map((row, r) => row.map((v, c) => v - b[r][c]));
}

export function matMul(a: number[][], b: number[][]): number[][] {
  const rows = a.length;
  const cols = b[0].length;
  const inner = b.length;
  const out = Array.from({ length: rows }, () => Array(cols).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let s = 0;
      for (let k = 0; k < inner; k++) s += a[r][k] * b[k][c];
      out[r][c] = Math.abs(s) < 1e-12 ? 0 : s;
    }
  }
  return out;
}

export function matDet(m: number[][]): number {
  if (m.length === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  if (m.length === 3) {
    return (
      m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
      m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
      m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    );
  }
  throw new Error('MATH');
}

export function matTranspose(m: number[][]): number[][] {
  return m[0].map((_, c) => m.map((row) => row[c]));
}

export function matInverse(m: number[][]): number[][] {
  const det = matDet(m);
  if (Math.abs(det) < 1e-12) throw new Error('MATH');
  if (m.length === 2) {
    return [
      [m[1][1] / det, -m[0][1] / det],
      [-m[1][0] / det, m[0][0] / det],
    ];
  }
  // 3x3 adjugate / det
  const cof = (r: number, c: number) => {
    const sub: number[][] = [];
    for (let i = 0; i < 3; i++) {
      if (i === r) continue;
      const row: number[] = [];
      for (let j = 0; j < 3; j++) {
        if (j === c) continue;
        row.push(m[i][j]);
      }
      sub.push(row);
    }
    return ((r + c) % 2 === 0 ? 1 : -1) * matDet(sub);
  };
  const inv: number[][] = Array.from({ length: 3 }, () => [0, 0, 0]);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      inv[c][r] = cof(r, c) / det;
    }
  }
  return inv;
}

// ---------- Vector Algebra (2D / 3D) ----------

export function vecDot(a: number[], b: number[]): number {
  return a.reduce((acc, v, i) => acc + v * (b[i] ?? 0), 0);
}

export function vecCross(a: number[], b: number[]): number[] {
  const ax = a[0] ?? 0, ay = a[1] ?? 0, az = a[2] ?? 0;
  const bx = b[0] ?? 0, by = b[1] ?? 0, bz = b[2] ?? 0;
  return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
}

export function vecNorm(a: number[]): number {
  return Math.sqrt(a.reduce((acc, v) => acc + v * v, 0));
}

export function vecAngleDeg(a: number[], b: number[]): number {
  const n = vecNorm(a) * vecNorm(b);
  if (n < 1e-12) throw new Error('MATH');
  const cos = Math.max(-1, Math.min(1, vecDot(a, b) / n));
  return (Math.acos(cos) * 180) / Math.PI;
}

// ---------- Base-N Engine (32-bit Integer) ----------

export function parseBaseN(str: string, base: BaseMode): number {
  const clean = str.trim().toUpperCase();
  if (!clean) return 0;
  const radix = base === 'DEC' ? 10 : base === 'HEX' ? 16 : base === 'OCT' ? 8 : 2;
  const val = parseInt(clean, radix);
  if (Number.isNaN(val)) throw new Error('SYNTAX');
  return val | 0;
}

export function formatBaseN(val: number, base: BaseMode): string {
  const intVal = val | 0;
  if (base === 'DEC') return intVal.toString(10);
  const unsigned = intVal >>> 0;
  if (base === 'HEX') return unsigned.toString(16).toUpperCase();
  if (base === 'OCT') return unsigned.toString(8);
  const bin = unsigned.toString(2);
  // Group binary cleanly into nibbles if long
  return bin.length > 16 ? bin.slice(-16) : bin;
}

// ---------- Spreadsheet Evaluator ----------

export function evalSpreadsheetCell(
  raw: string,
  grid: Record<string, string>,
  visited = new Set<string>()
): number {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  if (!trimmed.startsWith('=')) {
    const n = parseFloat(trimmed.replace(',', '.'));
    return Number.isNaN(n) ? 0 : n;
  }

  let formula = trimmed.slice(1).toUpperCase().replace(/\s+/g, '');

  const getCell = (ref: string): number => {
    if (visited.has(ref)) return 0;
    const nextVisited = new Set(visited);
    nextVisited.add(ref);
    return evalSpreadsheetCell(grid[ref] ?? '0', grid, nextVisited);
  };

  // Expand range helpers SUM(A1:A5), MEAN(A1:A5), MIN, MAX
  formula = formula.replace(/(SUM|MEAN|MIN|MAX)\(([A-C])([1-6]):([A-C])([1-6])\)/g, (_, fn, c1, r1, c2, r2) => {
    const cols = ['A', 'B', 'C'];
    const ci1 = cols.indexOf(c1);
    const ci2 = cols.indexOf(c2);
    const ri1 = parseInt(r1, 10);
    const ri2 = parseInt(r2, 10);
    const vals: number[] = [];
    for (let c = Math.min(ci1, ci2); c <= Math.max(ci1, ci2); c++) {
      for (let r = Math.min(ri1, ri2); r <= Math.max(ri1, ri2); r++) {
        vals.push(getCell(`${cols[c]}${r}`));
      }
    }
    if (vals.length === 0) return '0';
    if (fn === 'SUM') return String(vals.reduce((a, b) => a + b, 0));
    if (fn === 'MEAN') return String(vals.reduce((a, b) => a + b, 0) / vals.length);
    if (fn === 'MIN') return String(Math.min(...vals));
    return String(Math.max(...vals));
  });

  // Replace individual cell references A1..C6
  formula = formula.replace(/([A-C][1-6])/g, (ref) => `(${getCell(ref)})`);

  // Safe arithmetic evaluation without eval()
  const safeChars = /^[0-9+\-*/().\s]+$/;
  if (!safeChars.test(formula)) return NaN;
  try {
    return evalSimpleArithmetic(formula);
  } catch {
    return NaN;
  }
}

function evalSimpleArithmetic(expr: string): number {
  let i = 0;
  const skip = () => {
    while (i < expr.length && expr[i] === ' ') i++;
  };
  const parseAdd = (): number => {
    let v = parseMul();
    skip();
    while (expr[i] === '+' || expr[i] === '-') {
      const op = expr[i++];
      const r = parseMul();
      v = op === '+' ? v + r : v - r;
      skip();
    }
    return v;
  };
  const parseMul = (): number => {
    let v = parseUnary();
    skip();
    while (expr[i] === '*' || expr[i] === '/') {
      const op = expr[i++];
      const r = parseUnary();
      v = op === '*' ? v * r : v / r;
      skip();
    }
    return v;
  };
  const parseUnary = (): number => {
    skip();
    if (expr[i] === '-') {
      i++;
      return -parseUnary();
    }
    if (expr[i] === '+') {
      i++;
      return parseUnary();
    }
    return parseAtom();
  };
  const parseAtom = (): number => {
    skip();
    if (expr[i] === '(') {
      i++;
      const v = parseAdd();
      skip();
      if (expr[i] === ')') i++;
      return v;
    }
    let num = '';
    while (i < expr.length && /[0-9.]/.test(expr[i])) num += expr[i++];
    if (!num) throw new Error('SYNTAX');
    return parseFloat(num);
  };
  return parseAdd();
}
