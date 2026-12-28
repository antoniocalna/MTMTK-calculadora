import {
  AngleUnit,
  CalcSettings,
  CalculationResult,
  CatalogCategory,
  ComplexNumber,
  VariablesMap,
} from './types';

export interface EvalContext {
  settings: CalcSettings;
  variables: VariablesMap;
  ans: number;
  preAns: number;
  fxExpr: string;
  gxExpr: string;
  overrideX?: number;
  depth?: number;
}

export const SCIENTIFIC_CONSTANTS: Record<string, { value: number; label: string; unit: string }> = {
  _c: { value: 299792458, label: 'c (vel. luz)', unit: 'm/s' },
  _g: { value: 9.80665, label: 'g (gravedad)', unit: 'm/s²' },
  _G: { value: 6.6743e-11, label: 'G (gravit.)', unit: 'm³/kg·s²' },
  _h: { value: 6.62607015e-34, label: 'h (Planck)', unit: 'J·s' },
  _NA: { value: 6.02214076e23, label: 'NA (Avogadro)', unit: 'mol⁻¹' },
  _R: { value: 8.314462618, label: 'R (gases)', unit: 'J/mol·K' },
  _ec: { value: 1.602176634e-19, label: 'e⁻ (carga)', unit: 'C' },
  _me: { value: 9.1093837015e-31, label: 'me (masa e⁻)', unit: 'kg' },
  _kB: { value: 1.380649e-23, label: 'k (Boltzmann)', unit: 'J/K' },
  _e0: { value: 8.8541878128e-12, label: 'ε₀ (permit.)', unit: 'F/m' },
};

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  {
    id: 'funcAnalysis',
    titleKey: 'funcAnalysis',
    items: [
      { label: 'd/dx(f(x), a)', insert: 'deriv(,)', cursorBack: 2, description: 'Derivada numérica' },
      { label: '∫(f(x), a, b)', insert: 'integ(,,)', cursorBack: 3, description: 'Integral definida' },
      { label: 'Σ(f(x), a, b)', insert: 'sum(,,)', cursorBack: 3, description: 'Sumatorio' },
      { label: '∏(f(x), a, b)', insert: 'prod(,,)', cursorBack: 3, description: 'Productorio' },
      { label: 'log_b(base, x)', insert: 'logb(,)', cursorBack: 2, description: 'Logaritmo base b' },
      { label: 'ⁿ√(n, x)', insert: 'nroot(,)', cursorBack: 2, description: 'Raíz enésima' },
    ],
  },
  {
    id: 'probability',
    titleKey: 'probability',
    items: [
      { label: 'x! (Factorial)', insert: '!', description: 'Factorial' },
      { label: 'nPr (Permut.)', insert: 'P', description: 'Permutaciones' },
      { label: 'nCr (Combin.)', insert: 'C', description: 'Combinaciones' },
      { label: '% (Porcentaje)', insert: '%', description: 'Porcentaje' },
      { label: 'Ran# (Aleatorio)', insert: 'Ran#', description: 'Número 0..1' },
      { label: 'RanInt(a, b)', insert: 'RanInt(,)', cursorBack: 2, description: 'Entero aleatorio' },
    ],
  },
  {
    id: 'numericCalc',
    titleKey: 'numericCalc',
    items: [
      { label: 'Abs(x)', insert: 'Abs(', description: 'Valor absoluto' },
      { label: 'MCD(a, b)', insert: 'MCD(,)', cursorBack: 2, description: 'Máximo común divisor' },
      { label: 'MCM(a, b)', insert: 'MCM(,)', cursorBack: 2, description: 'Mínimo común múltiplo' },
      { label: 'Ent(x)', insert: 'Ent(', description: 'Parte entera' },
      { label: 'Redond(x, n)', insert: 'Redond(,)', cursorBack: 2, description: 'Redondear a n dec.' },
      { label: 'Pol(x, y)', insert: 'Pol(,)', cursorBack: 2, description: 'Cartesiana → Polar (r)' },
      { label: 'Rec(r, θ)', insert: 'Rec(,)', cursorBack: 2, description: 'Polar → Cartesiana (x)' },
    ],
  },
  {
    id: 'hyperbolic',
    titleKey: 'hyperbolic',
    items: [
      { label: 'sinh(x)', insert: 'sinh(', description: 'Seno hiperbólico' },
      { label: 'cosh(x)', insert: 'cosh(', description: 'Coseno hiperbólico' },
      { label: 'tanh(x)', insert: 'tanh(', description: 'Tangente hiperbólica' },
      { label: 'sinh⁻¹(x)', insert: 'asinh(', description: 'Arg. seno hiperb.' },
      { label: 'cosh⁻¹(x)', insert: 'acosh(', description: 'Arg. coseno hiperb.' },
      { label: 'tanh⁻¹(x)', insert: 'atanh(', description: 'Arg. tang. hiperb.' },
      { label: '° (Grados)', insert: '°', description: 'Unidad grados' },
      { label: 'ʳ (Radianes)', insert: 'ʳ', description: 'Unidad radianes' },
      { label: 'ᵍ (Gradianes)', insert: 'ᵍ', description: 'Unidad gradianes' },
    ],
  },
  {
    id: 'constants',
    titleKey: 'constants',
    items: Object.entries(SCIENTIFIC_CONSTANTS).map(([key, c]) => ({
      label: `${c.label}`,
      insert: key,
      description: `${c.value.toExponential(3)} ${c.unit}`,
    })),
  },
  {
    id: 'conversions',
    titleKey: 'conversions',
    items: [
      { label: 'in → cm (×2.54)', insert: '×2.54', description: 'Pulgadas a cm' },
      { label: 'cm → in (÷2.54)', insert: '÷2.54', description: 'cm a pulgadas' },
      { label: 'ft → m (×0.3048)', insert: '×0.3048', description: 'Pies a metros' },
      { label: 'km/h → m/s (÷3.6)', insert: '÷3.6', description: 'Velocidad' },
      { label: 'm/s → km/h (×3.6)', insert: '×3.6', description: 'Velocidad' },
      { label: 'atm → Pa (×101325)', insert: '×101325', description: 'Presión' },
      { label: 'cal → J (×4.184)', insert: '×4.184', description: 'Energía' },
      { label: 'hp → W (×745.7)', insert: '×745.7', description: 'Potencia' },
    ],
  },
];

// Lanczos approximation for Gamma(z)
function gamma(z: number): number {
  if (z < 0.5) {
    return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
  }
  const g = 7;
  const p = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7,
  ];
  const zn = z - 1;
  let x = p[0];
  for (let i = 1; i < g + 2; i++) {
    x += p[i] / (zn + i);
  }
  const t = zn + g + 0.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, zn + 0.5) * Math.exp(-t) * x;
}

export function factorial(n: number): number {
  if (!Number.isFinite(n)) throw new Error('MATH');
  if (n < 0 && Number.isInteger(n)) throw new Error('MATH');
  if (n > 170) throw new Error('MATH');
  if (Number.isInteger(n) && n >= 0) {
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }
  return gamma(n + 1);
}

export function nPr(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error('MATH');
  }
  let res = 1;
  for (let i = 0; i < r; i++) res *= n - i;
  if (!Number.isFinite(res)) throw new Error('MATH');
  return res;
}

export function nCr(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error('MATH');
  }
  const k = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - k + i)) / i;
  }
  if (!Number.isFinite(res)) throw new Error('MATH');
  return Math.round(res);
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(Math.round(a) * Math.round(b)) / gcd(a, b);
}

function toRad(val: number, unit: AngleUnit): number {
  if (unit === 'DEG') return (val * Math.PI) / 180;
  if (unit === 'GRAD') return (val * Math.PI) / 200;
  return val;
}

function fromRad(val: number, unit: AngleUnit): number {
  if (unit === 'DEG') return (val * 180) / Math.PI;
  if (unit === 'GRAD') return (val * 200) / Math.PI;
  return val;
}

function cleanTrig(v: number): number {
  if (Math.abs(v) < 1e-14) return 0;
  if (Math.abs(v - 1) < 1e-14) return 1;
  if (Math.abs(v + 1) < 1e-14) return -1;
  return v;
}

type TokenType =
  | 'NUMBER'
  | 'IDENT'
  | 'OP'
  | 'LPAREN'
  | 'RPAREN'
  | 'COMMA'
  | 'POSTFIX';

interface Token {
  type: TokenType;
  value: string;
}

const MULTI_CHAR_IDENTS = [
  'PreAns',
  'RanInt',
  'Redond',
  'asinh',
  'acosh',
  'atanh',
  'sen⁻¹',
  'sin⁻¹',
  'cos⁻¹',
  'tan⁻¹',
  'nroot',
  'deriv',
  'integ',
  'Ran#',
  'sinh',
  'cosh',
  'tanh',
  'asin',
  'acos',
  'atan',
  'sqrt',
  'cbrt',
  'logb',
  'prod',
  'Ans',
  'Abs',
  'MCD',
  'MCM',
  'Ent',
  'Pol',
  'Rec',
  'sen',
  'sin',
  'cos',
  'tan',
  'log',
  'sum',
  'abs',
  'gcd',
  'lcm',
  'exp',
  'ln',
  'pi',
  '_NA',
  '_ec',
  '_me',
  '_kB',
  '_e0',
  '_c',
  '_g',
  '_G',
  '_h',
  '_R',
];

function normalizeInput(expr: string): string {
  return expr
    .replace(/×10\^/g, 'E')
    .replace(/×10ˣ/g, 'E')
    .replace(/−/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/√/g, 'sqrt')
    .replace(/∛/g, 'cbrt')
    .replace(/⁻¹/g, '^-1')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3');
}

// Parse special calculus / aggregate call arguments as raw strings so expression isn't eagerly evaluated
function extractRawCallArgs(source: string, startParenIdx: number): { args: string[]; endIdx: number } {
  let depth = 0;
  let current = '';
  const args: string[] = [];
  for (let i = startParenIdx; i < source.length; i++) {
    const ch = source[i];
    if (ch === '(') {
      if (depth > 0) current += ch;
      depth++;
    } else if (ch === ')') {
      depth--;
      if (depth === 0) {
        args.push(current.trim());
        return { args, endIdx: i };
      }
      current += ch;
    } else if (ch === ',' && depth === 1) {
      args.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  // Auto-close missing parenthesis
  if (current.trim().length > 0) args.push(current.trim());
  return { args, endIdx: source.length - 1 };
}

function preprocessCalculus(rawExpr: string, ctx: EvalContext): string {
  const depth = ctx.depth ?? 0;
  if (depth > 8) throw new Error('MATH');
  let expr = rawExpr;
  const targets = ['deriv(', 'integ(', 'sum(', 'prod('];
  let safety = 0;
  while (safety++ < 20) {
    let foundIdx = -1;
    let foundName = '';
    for (const t of targets) {
      const idx = expr.indexOf(t);
      if (idx !== -1 && (foundIdx === -1 || idx < foundIdx)) {
        foundIdx = idx;
        foundName = t.slice(0, -1);
      }
    }
    if (foundIdx === -1) break;
    const parenIdx = foundIdx + foundName.length;
    const { args, endIdx } = extractRawCallArgs(expr, parenIdx);
    let numericVal = 0;

    if (foundName === 'deriv') {
      if (args.length < 2) throw new Error('SYNTAX');
      const body = args[0];
      const x0 = evaluateRaw(args[1], { ...ctx, depth: depth + 1 });
      const h = Math.max(1e-6, Math.abs(x0) * 1e-6);
      const f = (xv: number) => evaluateRaw(body, { ...ctx, overrideX: xv, depth: depth + 1 });
      // 5-point central difference for high accuracy
      numericVal = (-f(x0 + 2 * h) + 8 * f(x0 + h) - 8 * f(x0 - h) + f(x0 - 2 * h)) / (12 * h);
    } else if (foundName === 'integ') {
      if (args.length < 3) throw new Error('SYNTAX');
      const body = args[0];
      const a = evaluateRaw(args[1], { ...ctx, depth: depth + 1 });
      const b = evaluateRaw(args[2], { ...ctx, depth: depth + 1 });
      const f = (xv: number) => evaluateRaw(body, { ...ctx, overrideX: xv, depth: depth + 1 });
      numericVal = simpsonIntegrate(f, a, b, 128);
    } else if (foundName === 'sum') {
      if (args.length < 3) throw new Error('SYNTAX');
      const body = args[0];
      const a = Math.round(evaluateRaw(args[1], { ...ctx, depth: depth + 1 }));
      const b = Math.round(evaluateRaw(args[2], { ...ctx, depth: depth + 1 }));
      if (b - a > 10000 || b < a) throw new Error('MATH');
      let acc = 0;
      for (let k = a; k <= b; k++) {
        acc += evaluateRaw(body, { ...ctx, overrideX: k, depth: depth + 1 });
      }
      numericVal = acc;
    } else if (foundName === 'prod') {
      if (args.length < 3) throw new Error('SYNTAX');
      const body = args[0];
      const a = Math.round(evaluateRaw(args[1], { ...ctx, depth: depth + 1 }));
      const b = Math.round(evaluateRaw(args[2], { ...ctx, depth: depth + 1 }));
      if (b - a > 5000 || b < a) throw new Error('MATH');
      let acc = 1;
      for (let k = a; k <= b; k++) {
        acc *= evaluateRaw(body, { ...ctx, overrideX: k, depth: depth + 1 });
      }
      numericVal = acc;
    }

    if (!Number.isFinite(numericVal)) throw new Error('MATH');
    const replacement = `(${numericVal})`;
    expr = expr.slice(0, foundIdx) + replacement + expr.slice(endIdx + 1);
  }
  return expr;
}

function simpsonIntegrate(f: (x: number) => number, a: number, b: number, n: number): number {
  if (a === b) return 0;
  const steps = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / steps;
  let sum = f(a) + f(b);
  for (let i = 1; i < steps; i++) {
    sum += (i % 2 === 0 ? 2 : 4) * f(a + i * h);
  }
  return (sum * h) / 3;
}

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = input;

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Number literal (including decimal & scientific E notation)
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let hasDot = false;
      while (i < s.length && (/[0-9]/.test(s[i]) || (s[i] === '.' && !hasDot))) {
        if (s[i] === '.') hasDot = true;
        numStr += s[i++];
      }
      if (i < s.length && s[i] === 'E') {
        const save = i;
        let expStr = 'E';
        i++;
        if (i < s.length && (s[i] === '+' || s[i] === '-')) {
          expStr += s[i++];
        }
        let expDigits = '';
        while (i < s.length && /[0-9]/.test(s[i])) {
          expDigits += s[i++];
        }
        if (expDigits.length > 0) {
          numStr += expStr + expDigits;
        } else {
          i = save;
        }
      }
      tokens.push({ type: 'NUMBER', value: numStr });
      continue;
    }

    // Check multi-character identifiers first
    let matchedIdent = '';
    for (const id of MULTI_CHAR_IDENTS) {
      if (s.startsWith(id, i)) {
        // Ensure boundary doesn't split a longer ASCII word
        const nextCh = s[i + id.length];
        if (!/[a-z]/.test(id[id.length - 1]) || !nextCh || !/[a-z]/.test(nextCh)) {
          matchedIdent = id;
          break;
        }
      }
    }
    if (matchedIdent) {
      tokens.push({ type: 'IDENT', value: matchedIdent });
      i += matchedIdent.length;
      continue;
    }

    // Single-char special constants/vars/functions
    if (ch === 'π' || ch === 'e' || ch === 'f' || ch === 'g' || /^[A-Fxyz]$/.test(ch)) {
      tokens.push({ type: 'IDENT', value: ch });
      i++;
      continue;
    }

    // Operators
    if (ch === 'P' || ch === 'C') {
      tokens.push({ type: 'OP', value: ch });
      i++;
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^' || ch === 'E') {
      tokens.push({ type: 'OP', value: ch });
      i++;
      continue;
    }

    if (ch === '!' || ch === '%' || ch === '°' || ch === 'ʳ' || ch === 'ᵍ' || ch === "'" || ch === '"') {
      tokens.push({ type: 'POSTFIX', value: ch });
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'LPAREN', value: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'RPAREN', value: ')' });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'COMMA', value: ',' });
      i++;
      continue;
    }

    throw new Error('SYNTAX');
  }

  // Insert implicit multiplication tokens where appropriate
  const out: Token[] = [];
  const isValueEnd = (t: Token) =>
    t.type === 'NUMBER' ||
    t.type === 'RPAREN' ||
    t.type === 'POSTFIX' ||
    (t.type === 'IDENT' && !isFunctionName(t.value));
  const isValueStart = (t: Token) =>
    t.type === 'NUMBER' || t.type === 'LPAREN' || t.type === 'IDENT';

  for (let idx = 0; idx < tokens.length; idx++) {
    const cur = tokens[idx];
    if (out.length > 0) {
      const prev = out[out.length - 1];
      // Do not insert * between DMS parts like 30° 15' 20"
      const isDmsContinuation =
        prev.type === 'POSTFIX' &&
        (prev.value === '°' || prev.value === "'") &&
        cur.type === 'NUMBER';
      if (isValueEnd(prev) && isValueStart(cur) && !isDmsContinuation) {
        out.push({ type: 'OP', value: '*' });
      }
    }
    out.push(cur);
  }
  return out;
}

const FUNCTION_NAMES = new Set([
  'sen',
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'sen⁻¹',
  'sin⁻¹',
  'cos⁻¹',
  'tan⁻¹',
  'sinh',
  'cosh',
  'tanh',
  'asinh',
  'acosh',
  'atanh',
  'log',
  'ln',
  'logb',
  'sqrt',
  'cbrt',
  'nroot',
  'Abs',
  'abs',
  'Ent',
  'Redond',
  'MCD',
  'MCM',
  'gcd',
  'lcm',
  'Pol',
  'Rec',
  'RanInt',
  'exp',
  'f',
  'g',
]);

function isFunctionName(name: string): boolean {
  return FUNCTION_NAMES.has(name);
}

class Parser {
  private pos = 0;
  constructor(
    private tokens: Token[],
    private ctx: EvalContext
  ) {}

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    return this.tokens[this.pos++];
  }

  parse(): number {
    if (this.tokens.length === 0) return 0;
    const val = this.parseAddSub();
    if (this.pos < this.tokens.length) {
      throw new Error('SYNTAX');
    }
    return val;
  }

  private parseAddSub(): number {
    let left = this.parseMulDiv();
    while (this.peek()?.type === 'OP' && (this.peek()!.value === '+' || this.peek()!.value === '-')) {
      const op = this.consume().value;
      const right = this.parseMulDiv();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  private parseMulDiv(): number {
    let left = this.parseCombPerm();
    while (this.peek()?.type === 'OP' && (this.peek()!.value === '*' || this.peek()!.value === '/')) {
      const op = this.consume().value;
      const right = this.parseCombPerm();
      if (op === '/') {
        if (right === 0) throw new Error('MATH');
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  private parseCombPerm(): number {
    let left = this.parseUnary();
    while (this.peek()?.type === 'OP' && (this.peek()!.value === 'P' || this.peek()!.value === 'C' || this.peek()!.value === 'E')) {
      const op = this.consume().value;
      const right = this.parseUnary();
      if (op === 'P') left = nPr(left, right);
      else if (op === 'C') left = nCr(left, right);
      else left = left * Math.pow(10, right);
    }
    return left;
  }

  private parseUnary(): number {
    if (this.peek()?.type === 'OP' && (this.peek()!.value === '+' || this.peek()!.value === '-')) {
      const op = this.consume().value;
      const val = this.parseUnary();
      return op === '-' ? -val : val;
    }
    return this.parsePower();
  }

  private parsePower(): number {
    let base = this.parsePostfix();
    if (this.peek()?.type === 'OP' && this.peek()!.value === '^') {
      this.consume();
      const exp = this.parseUnary();
      if (base < 0 && !Number.isInteger(exp)) {
        // Handle odd integer denominator roots like (-8)^(1/3)
        const inv = 1 / exp;
        if (Math.abs(inv - Math.round(inv)) < 1e-10 && Math.round(inv) % 2 !== 0) {
          return -Math.pow(-base, exp);
        }
        throw new Error('MATH');
      }
      base = Math.pow(base, exp);
    }
    return base;
  }

  private parsePostfix(): number {
    let val = this.parsePrimary();
    while (this.peek()?.type === 'POSTFIX') {
      const pf = this.consume().value;
      if (pf === '!') {
        val = factorial(val);
      } else if (pf === '%') {
        val = val / 100;
      } else if (pf === '°') {
        // Check for DMS continuation: dd° mm' ss"
        let totalDeg = val;
        if (this.peek()?.type === 'NUMBER') {
          const mins = parseFloat(this.consume().value);
          if (this.peek()?.type === 'POSTFIX' && (this.peek()!.value === "'" || this.peek()!.value === '°')) {
            this.consume();
          }
          totalDeg += (val < 0 ? -1 : 1) * (mins / 60);
          if (this.peek()?.type === 'NUMBER') {
            const secs = parseFloat(this.consume().value);
            if (this.peek()?.type === 'POSTFIX' && (this.peek()!.value === '"' || this.peek()!.value === '°')) {
              this.consume();
            }
            totalDeg += (val < 0 ? -1 : 1) * (secs / 3600);
          }
          val = totalDeg;
        } else {
          // Convert degrees into active angle unit
          const u = this.ctx.settings.angleUnit;
          if (u === 'RAD') val = (val * Math.PI) / 180;
          else if (u === 'GRAD') val = (val * 200) / 180;
        }
      } else if (pf === 'ʳ') {
        const u = this.ctx.settings.angleUnit;
        if (u === 'DEG') val = (val * 180) / Math.PI;
        else if (u === 'GRAD') val = (val * 200) / Math.PI;
      } else if (pf === 'ᵍ') {
        const u = this.ctx.settings.angleUnit;
        if (u === 'DEG') val = (val * 180) / 200;
        else if (u === 'RAD') val = (val * Math.PI) / 200;
      }
    }
    return val;
  }

  private parsePrimary(): number {
    const tok = this.peek();
    if (!tok) throw new Error('SYNTAX');

    if (tok.type === 'NUMBER') {
      this.consume();
      const v = parseFloat(tok.value);
      if (Number.isNaN(v)) throw new Error('SYNTAX');
      return v;
    }

    if (tok.type === 'LPAREN') {
      this.consume();
      const v = this.parseAddSub();
      if (this.peek()?.type === 'RPAREN') {
        this.consume();
      }
      return v;
    }

    if (tok.type === 'IDENT') {
      const name = this.consume().value;

      // Built-in constants and variables
      if (name === 'π' || name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;
      if (name === 'Ans') return this.ctx.ans;
      if (name === 'PreAns') return this.ctx.preAns;
      if (name === 'Ran#') return Math.random();
      if (name in SCIENTIFIC_CONSTANTS) return SCIENTIFIC_CONSTANTS[name].value;

      if (name === 'x' && this.ctx.overrideX !== undefined) {
        return this.ctx.overrideX;
      }

      if (name in this.ctx.variables && !(this.peek()?.type === 'LPAREN' && (name === 'f' || name === 'g'))) {
        return this.ctx.variables[name as keyof VariablesMap];
      }

      // Function call
      if (isFunctionName(name)) {
        const args: number[] = [];
        if (this.peek()?.type === 'LPAREN') {
          this.consume();
          if (this.peek()?.type !== 'RPAREN') {
            args.push(this.parseAddSub());
            while (this.peek()?.type === 'COMMA') {
              this.consume();
              args.push(this.parseAddSub());
            }
          }
          if (this.peek()?.type === 'RPAREN') {
            this.consume();
          }
        } else {
          // Allow function without parens, e.g. sin 30 or √2
          args.push(this.parseUnary());
        }
        return this.evalFunction(name, args);
      }

      throw new Error('SYNTAX');
    }

    throw new Error('SYNTAX');
  }

  private evalFunction(name: string, args: number[]): number {
    const u = this.ctx.settings.angleUnit;
    const a = args[0];
    const b = args[1];

    switch (name) {
      case 'sen':
      case 'sin':
        return cleanTrig(Math.sin(toRad(a, u)));
      case 'cos':
        return cleanTrig(Math.cos(toRad(a, u)));
      case 'tan': {
        const rad = toRad(a, u);
        if (Math.abs(Math.cos(rad)) < 1e-15) throw new Error('MATH');
        return cleanTrig(Math.tan(rad));
      }
      case 'asin':
      case 'sen⁻¹':
      case 'sin⁻¹':
        if (a < -1 || a > 1) throw new Error('MATH');
        return fromRad(Math.asin(a), u);
      case 'acos':
      case 'cos⁻¹':
        if (a < -1 || a > 1) throw new Error('MATH');
        return fromRad(Math.acos(a), u);
      case 'atan':
      case 'tan⁻¹':
        return fromRad(Math.atan(a), u);
      case 'sinh':
        return Math.sinh(a);
      case 'cosh':
        return Math.cosh(a);
      case 'tanh':
        return Math.tanh(a);
      case 'asinh':
        return Math.asinh(a);
      case 'acosh':
        if (a < 1) throw new Error('MATH');
        return Math.acosh(a);
      case 'atanh':
        if (a <= -1 || a >= 1) throw new Error('MATH');
        return Math.atanh(a);
      case 'log':
        if (args.length === 2) {
          if (a <= 0 || a === 1 || b <= 0) throw new Error('MATH');
          return Math.log(b) / Math.log(a);
        }
        if (a <= 0) throw new Error('MATH');
        return Math.log10(a);
      case 'logb':
        if (args.length < 2 || a <= 0 || a === 1 || b <= 0) throw new Error('MATH');
        return Math.log(b) / Math.log(a);
      case 'ln':
        if (a <= 0) throw new Error('MATH');
        return Math.log(a);
      case 'exp':
        return Math.exp(a);
      case 'sqrt':
        if (a < 0) throw new Error('MATH');
        return Math.sqrt(a);
      case 'cbrt':
        return Math.cbrt(a);
      case 'nroot':
        if (args.length < 2 || a === 0) throw new Error('MATH');
        if (b < 0) {
          if (Number.isInteger(a) && Math.abs(a) % 2 === 1) {
            return -Math.pow(-b, 1 / a);
          }
          throw new Error('MATH');
        }
        return Math.pow(b, 1 / a);
      case 'Abs':
      case 'abs':
        return Math.abs(a);
      case 'Ent':
        return Math.trunc(a);
      case 'Redond': {
        const dec = args.length >= 2 ? Math.max(0, Math.min(10, Math.round(b))) : 0;
        const factor = Math.pow(10, dec);
        return Math.round(a * factor) / factor;
      }
      case 'MCD':
      case 'gcd':
        if (args.length < 2) throw new Error('SYNTAX');
        return gcd(a, b);
      case 'MCM':
      case 'lcm':
        if (args.length < 2) throw new Error('SYNTAX');
        return lcm(a, b);
      case 'Pol':
        if (args.length < 2) throw new Error('SYNTAX');
        return Math.hypot(a, b);
      case 'Rec':
        if (args.length < 2) throw new Error('SYNTAX');
        return a * Math.cos(toRad(b, u));
      case 'RanInt': {
        if (args.length < 2) throw new Error('SYNTAX');
        const lo = Math.ceil(Math.min(a, b));
        const hi = Math.floor(Math.max(a, b));
        return Math.floor(Math.random() * (hi - lo + 1)) + lo;
      }
      case 'f': {
        const depth = this.ctx.depth ?? 0;
        if (depth > 8 || !this.ctx.fxExpr.trim()) throw new Error('MATH');
        return evaluateRaw(this.ctx.fxExpr, { ...this.ctx, overrideX: a, depth: depth + 1 });
      }
      case 'g': {
        const depth = this.ctx.depth ?? 0;
        if (depth > 8 || !this.ctx.gxExpr.trim()) throw new Error('MATH');
        return evaluateRaw(this.ctx.gxExpr, { ...this.ctx, overrideX: a, depth: depth + 1 });
      }
      default:
        throw new Error('SYNTAX');
    }
  }
}

export function evaluateRaw(expression: string, ctx: EvalContext): number {
  if (!expression.trim()) return 0;
  const preprocessed = preprocessCalculus(expression, ctx);
  const normalized = normalizeInput(preprocessed);
  const tokens = tokenize(normalized);
  const parser = new Parser(tokens, ctx);
  const val = parser.parse();
  if (!Number.isFinite(val)) throw new Error('MATH');
  return Math.abs(val) < 1e-14 ? 0 : val;
}

// ---------- Exact Symbolic & Formatting Utilities ----------

function findRational(x: number, maxDen = 10000, tol = 1e-10): { n: number; d: number } | null {
  if (!Number.isFinite(x)) return null;
  if (Math.abs(x) > 1e11) return null;
  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x);
  if (Math.abs(absX - Math.round(absX)) < tol) {
    return { n: sign * Math.round(absX), d: 1 };
  }

  let h1 = 1;
  let h2 = 0;
  let k1 = 0;
  let k2 = 1;
  let b = absX;
  for (let i = 0; i < 32; i++) {
    const a = Math.floor(b);
    const h = a * h1 + h2;
    const k = a * k1 + k2;
    if (k > maxDen) break;
    h2 = h1;
    h1 = h;
    k2 = k1;
    k1 = k;
    if (Math.abs(absX - h1 / k1) < tol) {
      return { n: sign * h1, d: k1 };
    }
    const frac = b - a;
    if (frac < 1e-12) break;
    b = 1 / frac;
  }
  if (k1 > 0 && k1 <= maxDen && Math.abs(absX - h1 / k1) < tol) {
    return { n: sign * h1, d: k1 };
  }
  return null;
}

const SQUAREFREE_RADICANDS = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30];

function findSymbolicExact(x: number, fractionMode: 'MIXED' | 'IMPROPER'): { text: string; isExact: boolean } | null {
  if (Math.abs(x) < 1e-13) return { text: '0', isExact: true };

  // 1. Check integer or simple fraction
  const rat = findRational(x, 10000, 1e-10);
  if (rat) {
    if (rat.d === 1) return { text: `${rat.n}`, isExact: true };
    if (fractionMode === 'MIXED' && Math.abs(rat.n) > rat.d) {
      const sign = rat.n < 0 ? '-' : '';
      const whole = Math.floor(Math.abs(rat.n) / rat.d);
      const rem = Math.abs(rat.n) % rat.d;
      return { text: `${sign}${whole} ${rem}/${rat.d}`, isExact: true };
    }
    return { text: `${rat.n}/${rat.d}`, isExact: true };
  }

  // 2. Check exact multiple of π
  const piRatio = findRational(x / Math.PI, 360, 1e-9);
  if (piRatio && piRatio.n !== 0) {
    const sign = piRatio.n < 0 ? '-' : '';
    const absN = Math.abs(piRatio.n);
    const numPart = absN === 1 ? 'π' : `${absN}π`;
    return {
      text: piRatio.d === 1 ? `${sign}${numPart}` : `${sign}${numPart}/${piRatio.d}`,
      isExact: true,
    };
  }

  // 3. Check exact radical (p * √q / d)
  for (const q of SQUAREFREE_RADICANDS) {
    const radRatio = findRational(x / Math.sqrt(q), 120, 1e-9);
    if (radRatio && radRatio.n !== 0) {
      const sign = radRatio.n < 0 ? '-' : '';
      const absN = Math.abs(radRatio.n);
      const numPart = absN === 1 ? `√${q}` : `${absN}√${q}`;
      return {
        text: radRatio.d === 1 ? `${sign}${numPart}` : `${sign}${numPart}/${radRatio.d}`,
        isExact: true,
      };
    }
  }

  return null;
}

const SUPERSCRIPTS = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
function toSuperscript(n: number): string {
  return String(n)
    .split('')
    .map((c) => SUPERSCRIPTS[parseInt(c, 10)] ?? c)
    .join('');
}

export function primeFactorize(val: number): string | null {
  if (!Number.isFinite(val) || !Number.isInteger(val)) return null;
  const absN = Math.abs(val);
  if (absN < 2 || absN > 1e12) return null;
  let n = absN;
  const factors: Array<[number, number]> = [];
  for (let d = 2; d * d <= n; d += d === 2 ? 1 : 2) {
    if (n % d === 0) {
      let count = 0;
      while (n % d === 0) {
        n /= d;
        count++;
      }
      factors.push([d, count]);
    }
    if (d > 1000000) break;
  }
  if (n > 1) factors.push([n, 1]);
  const sign = val < 0 ? '-' : '';
  return (
    sign +
    factors
      .map(([p, e]) => (e === 1 ? `${p}` : `${p}${toSuperscript(e)}`))
      .join('×')
  );
}

export function formatDMS(degValue: number): string {
  const sign = degValue < 0 ? '-' : '';
  const absVal = Math.abs(degValue);
  const d = Math.floor(absVal);
  const remMin = (absVal - d) * 60;
  const m = Math.floor(remMin);
  const s = (remMin - m) * 60;
  const sRounded = Math.round(s * 100) / 100;
  return `${sign}${d}°${m}'${sRounded}"`;
}

export function formatENG(val: number, shift = 0, decimalMark: '.' | ',' = '.'): string {
  if (val === 0) return '0';
  const sign = val < 0 ? '-' : '';
  const abs = Math.abs(val);
  const exp = Math.floor(Math.log10(abs));
  const engExp = Math.floor(exp / 3) * 3 + shift * 3;
  const mantissa = abs / Math.pow(10, engExp);
  const formattedMantissa = parseFloat(mantissa.toPrecision(10)).toString();
  const res = engExp === 0 ? `${sign}${formattedMantissa}` : `${sign}${formattedMantissa}×10^${engExp}`;
  return decimalMark === ',' ? res.replace(/\./g, ',') : res;
}

export function formatDecimal(val: number, settings: CalcSettings): string {
  if (!Number.isFinite(val)) return 'Error';
  if (Math.abs(val) < 1e-14) return '0';

  let out = '';
  if (settings.numberFormat === 'FIX') {
    out = val.toFixed(settings.fixDigits);
  } else if (settings.numberFormat === 'SCI') {
    const [m, e] = val.toExponential(settings.sciDigits).split('e');
    const expNum = parseInt(e, 10);
    out = `${m}×10^${expNum}`;
  } else {
    const abs = Math.abs(val);
    const minExp = settings.numberFormat === 'NORM1' ? 1e-2 : 1e-9;
    if ((abs > 0 && abs < minExp) || abs >= 1e10) {
      const [m, e] = val.toExponential(9).split('e');
      const cleanM = parseFloat(m).toString();
      out = `${cleanM}×10^${parseInt(e, 10)}`;
    } else {
      out = parseFloat(val.toPrecision(10)).toString();
    }
  }

  return settings.decimalMark === ',' ? out.replace(/\./g, ',') : out;
}

export function evaluateExpression(expression: string, ctx: EvalContext): CalculationResult {
  // Handle authentic Euclidean remainder division: "a ÷R b"
  if (expression.includes('÷R')) {
    const parts = expression.split('÷R');
    if (parts.length !== 2) throw new Error('SYNTAX');
    const a = evaluateRaw(parts[0], ctx);
    const b = evaluateRaw(parts[1], ctx);
    if (!Number.isInteger(a) || !Number.isInteger(b) || b === 0) throw new Error('MATH');
    const q = Math.trunc(a / b);
    const r = a - q * b;
    const remText = `${q}, R=${r}`;
    return {
      raw: q,
      standardText: remText,
      decimalText: remText,
      improperText: null,
      mixedText: null,
      engText: remText,
      dmsText: remText,
      factText: null,
      isExact: true,
      engShift: 0,
    };
  }

  const raw = evaluateRaw(expression, ctx);
  const decimalText = formatDecimal(raw, ctx.settings);
  const rat = findRational(raw, 10000, 1e-10);
  let improperText: string | null = null;
  let mixedText: string | null = null;

  if (rat && rat.d > 1) {
    improperText = `${rat.n}/${rat.d}`;
    if (Math.abs(rat.n) > rat.d) {
      const sign = rat.n < 0 ? '-' : '';
      const whole = Math.floor(Math.abs(rat.n) / rat.d);
      const rem = Math.abs(rat.n) % rat.d;
      mixedText = `${sign}${whole} ${rem}/${rat.d}`;
    } else {
      mixedText = improperText;
    }
  }

  const symbolic =
    ctx.settings.ioMode === 'MATH_MATH'
      ? findSymbolicExact(raw, ctx.settings.fractionMode)
      : null;

  const standardText = symbolic ? symbolic.text : decimalText;
  const engText = formatENG(raw, 0, ctx.settings.decimalMark);
  const dmsText = formatDMS(raw);
  const factText = primeFactorize(raw);

  return {
    raw,
    standardText,
    decimalText,
    improperText,
    mixedText,
    engText,
    dmsText,
    factText,
    isExact: Boolean(symbolic?.isExact),
    engShift: 0,
  };
}

// ---------- Complex Number Engine ----------

export function complexAdd(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return { re: a.re + b.re, im: a.im + b.im };
}

export function complexSub(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return { re: a.re - b.re, im: a.im - b.im };
}

export function complexMul(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re };
}

export function complexDiv(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  const den = b.re * b.re + b.im * b.im;
  if (den === 0) throw new Error('MATH');
  return {
    re: (a.re * b.re + a.im * b.im) / den,
    im: (a.im * b.re - a.re * b.im) / den,
  };
}

export function complexPow(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  const r = Math.hypot(a.re, a.im);
  if (r === 0) return { re: b.re === 0 && b.im === 0 ? 1 : 0, im: 0 };
  const theta = Math.atan2(a.im, a.re);
  const lnR = Math.log(r);
  const expRe = b.re * lnR - b.im * theta;
  const expIm = b.re * theta + b.im * lnR;
  const mag = Math.exp(expRe);
  return { re: mag * Math.cos(expIm), im: mag * Math.sin(expIm) };
}

export function complexFromPolar(r: number, angle: number, unit: AngleUnit): ComplexNumber {
  const rad = toRad(angle, unit);
  return { re: r * Math.cos(rad), im: r * Math.sin(rad) };
}

export function formatComplex(c: ComplexNumber, polar: boolean, unit: AngleUnit): string {
  const re = Math.abs(c.re) < 1e-11 ? 0 : parseFloat(c.re.toPrecision(7));
  const im = Math.abs(c.im) < 1e-11 ? 0 : parseFloat(c.im.toPrecision(7));
  if (polar) {
    const r = parseFloat(Math.hypot(re, im).toPrecision(7));
    const ang = parseFloat(fromRad(Math.atan2(im, re), unit).toPrecision(6));
    const sym = unit === 'DEG' ? '°' : unit === 'RAD' ? ' rad' : ' g';
    return `${r}∠${ang}${sym}`;
  }
  if (im === 0) return `${re}`;
  if (re === 0) return im === 1 ? 'i' : im === -1 ? '-i' : `${im}i`;
  const sign = im >= 0 ? '+' : '-';
  const absIm = Math.abs(im);
  const imPart = absIm === 1 ? 'i' : `${absIm}i`;
  return `${re}${sign}${imPart}`;
}

export function evaluateComplexExpression(expr: string, unit: AngleUnit): ComplexNumber {
  const s = expr
    .replace(/−/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\s+/g, '');
  if (!s) return { re: 0, im: 0 };

  // Tokenize complex expression
  const tokens: Array<{ type: string; value: string }> = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < s.length && /[0-9.]/.test(s[i])) num += s[i++];
      tokens.push({ type: 'NUM', value: num });
    } else if (ch === 'i') {
      tokens.push({ type: 'I', value: 'i' });
      i++;
    } else if (ch === 'π') {
      tokens.push({ type: 'NUM', value: String(Math.PI) });
      i++;
    } else if (ch === '∠') {
      tokens.push({ type: 'OP', value: '∠' });
      i++;
    } else if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'OP', value: ch });
      i++;
    } else if (ch === '(' || ch === ')') {
      tokens.push({ type: ch, value: ch });
      i++;
    } else if (s.startsWith('conj', i)) {
      tokens.push({ type: 'FN', value: 'conj' });
      i += 4;
    } else if (s.startsWith('Abs', i)) {
      tokens.push({ type: 'FN', value: 'Abs' });
      i += 3;
    } else if (s.startsWith('arg', i)) {
      tokens.push({ type: 'FN', value: 'arg' });
      i += 3;
    } else if (ch === '√') {
      tokens.push({ type: 'FN', value: 'sqrt' });
      i++;
    } else {
      throw new Error('SYNTAX');
    }
  }

  // Insert implicit * (e.g. 3i, (1+i)(2-i))
  const t: typeof tokens = [];
  for (const cur of tokens) {
    if (t.length > 0) {
      const prev = t[t.length - 1];
      const prevEnd = prev.type === 'NUM' || prev.type === 'I' || prev.type === ')';
      const curStart = cur.type === 'I' || cur.type === '(' || cur.type === 'FN';
      if (prevEnd && curStart) t.push({ type: 'OP', value: '*' });
    }
    t.push(cur);
  }

  let pos = 0;
  const peek = () => t[pos];
  const eat = () => t[pos++];

  const parseAdd = (): ComplexNumber => {
    let left = parseMul();
    while (peek()?.type === 'OP' && (peek()!.value === '+' || peek()!.value === '-')) {
      const op = eat().value;
      const right = parseMul();
      left = op === '+' ? complexAdd(left, right) : complexSub(left, right);
    }
    return left;
  };

  const parseMul = (): ComplexNumber => {
    let left = parseUnary();
    while (peek()?.type === 'OP' && (peek()!.value === '*' || peek()!.value === '/')) {
      const op = eat().value;
      const right = parseUnary();
      left = op === '*' ? complexMul(left, right) : complexDiv(left, right);
    }
    return left;
  };

  const parseUnary = (): ComplexNumber => {
    if (peek()?.type === 'OP' && (peek()!.value === '+' || peek()!.value === '-')) {
      const op = eat().value;
      const v = parseUnary();
      return op === '-' ? { re: -v.re, im: -v.im } : v;
    }
    return parsePow();
  };

  const parsePow = (): ComplexNumber => {
    let left = parsePolar();
    if (peek()?.type === 'OP' && peek()!.value === '^') {
      eat();
      const right = parseUnary();
      left = complexPow(left, right);
    }
    return left;
  };

  const parsePolar = (): ComplexNumber => {
    let left = parsePrimary();
    if (peek()?.type === 'OP' && peek()!.value === '∠') {
      eat();
      const right = parseUnary();
      left = complexFromPolar(left.re, right.re, unit);
    }
    return left;
  };

  const parsePrimary = (): ComplexNumber => {
    const cur = peek();
    if (!cur) throw new Error('SYNTAX');
    if (cur.type === 'NUM') {
      eat();
      return { re: parseFloat(cur.value), im: 0 };
    }
    if (cur.type === 'I') {
      eat();
      return { re: 0, im: 1 };
    }
    if (cur.type === '(') {
      eat();
      const v = parseAdd();
      if (peek()?.type === ')') eat();
      return v;
    }
    if (cur.type === 'FN') {
      const fn = eat().value;
      let arg: ComplexNumber;
      if (peek()?.type === '(') {
        eat();
        arg = parseAdd();
        if (peek()?.type === ')') eat();
      } else {
        arg = parseUnary();
      }
      if (fn === 'conj') return { re: arg.re, im: -arg.im };
      if (fn === 'Abs') return { re: Math.hypot(arg.re, arg.im), im: 0 };
      if (fn === 'arg') return { re: fromRad(Math.atan2(arg.im, arg.re), unit), im: 0 };
      if (fn === 'sqrt') return complexPow(arg, { re: 0.5, im: 0 });
    }
    throw new Error('SYNTAX');
  };

  const result = parseAdd();
  if (pos < t.length) throw new Error('SYNTAX');
  return result;
}
