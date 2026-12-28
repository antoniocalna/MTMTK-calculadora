import React from 'react';
import {
  AngleUnit,
  AppId,
  BaseMode,
  CalcSettings,
} from '../engine/types';
import {
  IneqOp,
  binomialCD,
  binomialPD,
  computeLinearRegression,
  computeOneVarStats,
  evalSpreadsheetCell,
  formatBaseN,
  formatRootList,
  inverseNormal,
  matAdd,
  matDet,
  matInverse,
  matMul,
  matSub,
  matTranspose,
  normalCDF,
  normalPDF,
  parseBaseN,
  poissonPD,
  solveCubic,
  solveLinearSystem,
  solvePolynomialInequality,
  solveQuadratic,
  vecAngleDeg,
  vecCross,
  vecDot,
  vecNorm,
} from '../engine/appsEngine';
import {
  EvalContext,
  evaluateComplexExpression,
  evaluateRaw,
  formatComplex,
  formatDecimal,
} from '../engine/mathEngine';

export interface AppStates {
  // Statistics
  statMode: '1VAR' | 'REG';
  statRows: Array<{ x: string; y: string }>;
  statShowResults: boolean;

  // Distribution
  distType: 'NORM_PD' | 'NORM_CD' | 'INV_NORM' | 'BINOM_PD' | 'BINOM_CD' | 'POISSON_PD';
  distParams: { x: string; lower: string; upper: string; mu: string; sigma: string; area: string; n: string; p: string; lambda: string };

  // Spreadsheet
  sheetCells: Record<string, string>;
  sheetSelected: string;

  // Table
  tableStart: string;
  tableEnd: string;
  tableStep: string;
  tableOffset: number;

  // Equation
  eqType: 'SIM2' | 'SIM3' | 'POLY2' | 'POLY3';
  eqSim2: number[][];
  eqSim3: number[][];
  eqPoly2: number[];
  eqPoly3: number[];
  eqSolved: boolean;

  // Inequality
  ineqDeg: 2 | 3;
  ineqOp: IneqOp;
  ineqCoeffs: number[];

  // Complex
  complexInput: string;
  complexResult: string;
  complexPolar: boolean;
  complexError: string | null;

  // Base-N
  baseMode: BaseMode;
  baseValue: number;
  baseInput: string;
  basePendingOp: 'ADD' | 'SUB' | 'MUL' | 'AND' | 'OR' | 'XOR' | null;
  baseAcc: number;

  // Matrix
  matSize: 2 | 3;
  matA: number[][];
  matB: number[][];
  matOp: 'A+B' | 'A-B' | 'A×B' | 'Det(A)' | 'A⁻¹' | 'Aᵀ';
  matTab: 'A' | 'B' | 'RES';

  // Vector
  vecDim: 2 | 3;
  vecA: number[];
  vecB: number[];
  vecOp: 'A+B' | 'A-B' | 'A·B' | 'A×B' | '|A|' | '∠(A,B)';

  // Ratio / Math Box
  ratioTab: 'RATIO' | 'DICE' | 'COIN';
  ratioMode: 'X_LEFT' | 'X_RIGHT';
  ratioVals: { a: string; b: string; c: string; d: string };
  diceCount: number;
  diceResults: number[];
  coinCount: number;
  coinHeads: number;
  coinTails: number;
}

export const INITIAL_APP_STATES: AppStates = {
  statMode: '1VAR',
  statRows: [
    { x: '12', y: '25' },
    { x: '15', y: '31' },
    { x: '18', y: '36' },
    { x: '21', y: '43' },
    { x: '24', y: '49' },
  ],
  statShowResults: false,

  distType: 'NORM_CD',
  distParams: { x: '1.96', lower: '-1', upper: '1', mu: '0', sigma: '1', area: '0.95', n: '10', p: '0.5', lambda: '3' },

  sheetCells: {
    A1: '10', B1: '2', C1: '=A1*B1',
    A2: '15', B2: '3', C2: '=A2*B2',
    A3: '20', B3: '4', C3: '=A3*B3',
    A4: '=SUM(A1:A3)', B4: '=MEAN(B1:B3)', C4: '=SUM(C1:C3)',
  },
  sheetSelected: 'C4',

  tableStart: '-2',
  tableEnd: '4',
  tableStep: '1',
  tableOffset: 0,

  eqType: 'POLY2',
  eqSim2: [
    [2, 3, 8],
    [1, -1, -1],
  ],
  eqSim3: [
    [1, 1, 1, 6],
    [2, -1, 1, 3],
    [1, 2, -1, 2],
  ],
  eqPoly2: [1, -5, 6],
  eqPoly3: [1, -6, 11, -6],
  eqSolved: true,

  ineqDeg: 2,
  ineqOp: '>',
  ineqCoeffs: [1, -3, -4, 0],

  complexInput: '(3+4i)×(1-2i)',
  complexResult: '11-2i',
  complexPolar: false,
  complexError: null,

  baseMode: 'DEC',
  baseValue: 255,
  baseInput: '255',
  basePendingOp: null,
  baseAcc: 0,

  matSize: 2,
  matA: [
    [2, 1, 0],
    [1, 3, 0],
    [0, 0, 1],
  ],
  matB: [
    [1, 2, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  matOp: 'A×B',
  matTab: 'RES',

  vecDim: 3,
  vecA: [2, -1, 3],
  vecB: [1, 4, -2],
  vecOp: 'A×B',

  ratioTab: 'RATIO',
  ratioMode: 'X_LEFT',
  ratioVals: { a: '3', b: '4', c: '9', d: '12' },
  diceCount: 20,
  diceResults: [3, 4, 2, 5, 3, 3],
  coinCount: 20,
  coinHeads: 11,
  coinTails: 9,
};

interface AppViewProps {
  appId: AppId;
  state: AppStates;
  setState: React.Dispatch<React.SetStateAction<AppStates>>;
  settings: CalcSettings;
  evalCtx: EvalContext;
  onOpenFxEditor: () => void;
}

const fmtNum = (n: number): string => {
  if (!Number.isFinite(n)) return 'Error';
  if (Math.abs(n) < 1e-11) return '0';
  return parseFloat(n.toPrecision(6)).toString();
};

export const AppViews: React.FC<AppViewProps> = ({
  appId,
  state,
  setState,
  settings,
  evalCtx,
  onOpenFxEditor,
}) => {
  // 1. STATISTICS
  if (appId === 'statistics') {
    const xs = state.statRows.map((r) => parseFloat(r.x)).filter((v) => !Number.isNaN(v));
    const ys = state.statRows.map((r) => parseFloat(r.y)).filter((v) => !Number.isNaN(v));
    const oneVar = computeOneVarStats(xs);
    const reg = computeLinearRegression(xs, ys);

    return (
      <div className="flex flex-col h-full font-lcd text-[10.5px] text-[#141d18] leading-tight">
        <div className="flex items-center justify-between border-b border-[#141d18]/30 pb-0.5 mb-1">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, statMode: '1VAR', statShowResults: false }))}
              className={`px-1.5 py-[1px] ${state.statMode === '1VAR' ? 'bg-[#141d18] text-[#cdd7ce]' : 'border border-[#141d18]/40'}`}
            >
              1-Var
            </button>
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, statMode: 'REG', statShowResults: false }))}
              className={`px-1.5 py-[1px] ${state.statMode === 'REG' ? 'bg-[#141d18] text-[#cdd7ce]' : 'border border-[#141d18]/40'}`}
            >
              y=a+bx
            </button>
          </div>
          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, statShowResults: !s.statShowResults }))}
            className="px-1.5 py-[1px] bg-[#141d18] text-[#cdd7ce] font-semibold"
          >
            {state.statShowResults ? 'Datos' : 'Cálc [EXE]'}
          </button>
        </div>

        {!state.statShowResults ? (
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            <div className="grid grid-cols-[20px_1fr_1fr] gap-x-1 gap-y-[2px] items-center">
              <span className="opacity-60">#</span>
              <span className="font-bold border-b border-[#141d18]/30">x</span>
              <span className="font-bold border-b border-[#141d18]/30">{state.statMode === 'REG' ? 'y' : ''}</span>
              {state.statRows.slice(0, 5).map((row, idx) => (
                <React.Fragment key={idx}>
                  <span className="opacity-60">{idx + 1}</span>
                  <input
                    value={row.x}
                    onChange={(e) => {
                      const val = e.target.value;
                      setState((s) => {
                        const rows = [...s.statRows];
                        rows[idx] = { ...rows[idx], x: val };
                        return { ...s, statRows: rows };
                      });
                    }}
                    className="w-full bg-[#b7c4ba]/70 border border-[#141d18]/30 px-1 py-[0.5px] text-[10px] outline-none focus:bg-[#141d18] focus:text-[#cdd7ce]"
                  />
                  {state.statMode === 'REG' ? (
                    <input
                      value={row.y}
                      onChange={(e) => {
                        const val = e.target.value;
                        setState((s) => {
                          const rows = [...s.statRows];
                          rows[idx] = { ...rows[idx], y: val };
                          return { ...s, statRows: rows };
                        });
                      }}
                      className="w-full bg-[#b7c4ba]/70 border border-[#141d18]/30 px-1 py-[0.5px] text-[10px] outline-none focus:bg-[#141d18] focus:text-[#cdd7ce]"
                    />
                  ) : (
                    <span />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        ) : state.statMode === '1VAR' && oneVar ? (
          <div className="grid grid-cols-2 gap-x-2 gap-y-[2px] text-[10px]">
            <div>x̄ = <b>{fmtNum(oneVar.mean)}</b></div>
            <div>n = <b>{oneVar.n}</b></div>
            <div>Σx = <b>{fmtNum(oneVar.sumX)}</b></div>
            <div>Σx² = <b>{fmtNum(oneVar.sumX2)}</b></div>
            <div>σx = <b>{fmtNum(oneVar.sigmaX)}</b></div>
            <div>sx = <b>{fmtNum(oneVar.sX)}</b></div>
            <div>Mín = <b>{fmtNum(oneVar.min)}</b></div>
            <div>Q1 = <b>{fmtNum(oneVar.q1)}</b></div>
            <div>Med = <b>{fmtNum(oneVar.med)}</b></div>
            <div>Q3 = <b>{fmtNum(oneVar.q3)}</b></div>
            <div>Máx = <b>{fmtNum(oneVar.max)}</b></div>
          </div>
        ) : reg ? (
          <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10.5px] pt-1">
            <div>a = <b>{fmtNum(reg.a)}</b></div>
            <div>b = <b>{fmtNum(reg.b)}</b></div>
            <div>r = <b>{fmtNum(reg.r)}</b></div>
            <div>r² = <b>{fmtNum(reg.r2)}</b></div>
            <div>x̄ = <b>{fmtNum(reg.meanX)}</b></div>
            <div>ȳ = <b>{fmtNum(reg.meanY)}</b></div>
          </div>
        ) : (
          <div className="py-3 text-center">Introduce ≥ 2 datos</div>
        )}
      </div>
    );
  }

  // 2. DISTRIBUTION
  if (appId === 'distribution') {
    const p = state.distParams;
    const setP = (k: keyof typeof p, v: string) =>
      setState((s) => ({ ...s, distParams: { ...s.distParams, [k]: v } }));

    let out = 'Error';
    try {
      if (state.distType === 'NORM_PD') {
        out = `p = ${fmtNum(normalPDF(parseFloat(p.x), parseFloat(p.mu), parseFloat(p.sigma)))}`;
      } else if (state.distType === 'NORM_CD') {
        out = `P = ${fmtNum(normalCDF(parseFloat(p.lower), parseFloat(p.upper), parseFloat(p.mu), parseFloat(p.sigma)))}`;
      } else if (state.distType === 'INV_NORM') {
        out = `x = ${fmtNum(inverseNormal(parseFloat(p.area), parseFloat(p.mu), parseFloat(p.sigma)))}`;
      } else if (state.distType === 'BINOM_PD') {
        out = `P = ${fmtNum(binomialPD(parseFloat(p.x), parseFloat(p.n), parseFloat(p.p)))}`;
      } else if (state.distType === 'BINOM_CD') {
        out = `P(≤x) = ${fmtNum(binomialCD(parseFloat(p.x), parseFloat(p.n), parseFloat(p.p)))}`;
      } else {
        out = `P = ${fmtNum(poissonPD(parseFloat(p.x), parseFloat(p.lambda)))}`;
      }
    } catch {
      out = 'Error Matemát.';
    }

    const distTabs: Array<{ id: AppStates['distType']; label: string }> = [
      { id: 'NORM_CD', label: 'NormCD' },
      { id: 'NORM_PD', label: 'NormPD' },
      { id: 'INV_NORM', label: 'InvN' },
      { id: 'BINOM_PD', label: 'BinPD' },
      { id: 'BINOM_CD', label: 'BinCD' },
      { id: 'POISSON_PD', label: 'Pois' },
    ];

    return (
      <div className="flex flex-col h-full justify-between font-lcd text-[10px] text-[#141d18]">
        <div className="flex flex-wrap gap-0.5 border-b border-[#141d18]/30 pb-0.5">
          {distTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setState((s) => ({ ...s, distType: t.id }))}
              className={`px-1 py-[1px] text-[9px] ${state.distType === t.id ? 'bg-[#141d18] text-[#cdd7ce]' : 'border border-[#141d18]/35'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-x-2 gap-y-1 my-1">
          {state.distType === 'NORM_CD' && (
            <>
              <FieldInline label="Inf" val={p.lower} onChange={(v) => setP('lower', v)} />
              <FieldInline label="Sup" val={p.upper} onChange={(v) => setP('upper', v)} />
              <FieldInline label="μ" val={p.mu} onChange={(v) => setP('mu', v)} />
              <FieldInline label="σ" val={p.sigma} onChange={(v) => setP('sigma', v)} />
            </>
          )}
          {state.distType === 'NORM_PD' && (
            <>
              <FieldInline label="x" val={p.x} onChange={(v) => setP('x', v)} />
              <FieldInline label="μ" val={p.mu} onChange={(v) => setP('mu', v)} />
              <FieldInline label="σ" val={p.sigma} onChange={(v) => setP('sigma', v)} />
            </>
          )}
          {state.distType === 'INV_NORM' && (
            <>
              <FieldInline label="Área" val={p.area} onChange={(v) => setP('area', v)} />
              <FieldInline label="μ" val={p.mu} onChange={(v) => setP('mu', v)} />
              <FieldInline label="σ" val={p.sigma} onChange={(v) => setP('sigma', v)} />
            </>
          )}
          {(state.distType === 'BINOM_PD' || state.distType === 'BINOM_CD') && (
            <>
              <FieldInline label="x" val={p.x} onChange={(v) => setP('x', v)} />
              <FieldInline label="N" val={p.n} onChange={(v) => setP('n', v)} />
              <FieldInline label="p" val={p.p} onChange={(v) => setP('p', v)} />
            </>
          )}
          {state.distType === 'POISSON_PD' && (
            <>
              <FieldInline label="x" val={p.x} onChange={(v) => setP('x', v)} />
              <FieldInline label="λ" val={p.lambda} onChange={(v) => setP('lambda', v)} />
            </>
          )}
        </div>

        <div className="border-t border-[#141d18]/35 pt-0.5 text-right text-[13px] font-bold">
          {out}
        </div>
      </div>
    );
  }

  // 3. SPREADSHEET
  if (appId === 'spreadsheet') {
    const cols = ['A', 'B', 'C'];
    const rows = [1, 2, 3, 4];
    const sel = state.sheetSelected;
    const rawVal = state.sheetCells[sel] ?? '';

    return (
      <div className="flex flex-col h-full justify-between font-lcd text-[10px] text-[#141d18]">
        <div className="grid grid-cols-[16px_1fr_1fr_1fr] gap-[1px] bg-[#141d18]/25 border border-[#141d18]/30">
          <div className="bg-[#b7c4ba] text-center font-bold"></div>
          {cols.map((c) => (
            <div key={c} className="bg-[#b7c4ba] text-center font-bold">
              {c}
            </div>
          ))}
          {rows.map((r) => (
            <React.Fragment key={r}>
              <div className="bg-[#b7c4ba] text-center font-bold">{r}</div>
              {cols.map((c) => {
                const ref = `${c}${r}`;
                const val = evalSpreadsheetCell(state.sheetCells[ref] ?? '', state.sheetCells);
                const isSel = ref === sel;
                return (
                  <button
                    key={ref}
                    type="button"
                    onClick={() => setState((s) => ({ ...s, sheetSelected: ref }))}
                    className={`px-1 py-[1px] text-right truncate ${
                      isSel ? 'bg-[#141d18] text-[#cdd7ce] font-bold' : 'bg-[#cdd7ce]'
                    }`}
                  >
                    {state.sheetCells[ref] ? fmtNum(val) : ''}
                  </button>
                );
              })}
            </React.Fragment>
          ))}
        </div>
        <div className="flex items-center gap-1 pt-0.5 border-t border-[#141d18]/30">
          <span className="font-bold bg-[#141d18] text-[#cdd7ce] px-1">{sel}</span>
          <input
            value={rawVal}
            onChange={(e) => {
              const v = e.target.value;
              setState((s) => ({
                ...s,
                sheetCells: { ...s.sheetCells, [sel]: v },
              }));
            }}
            placeholder="Valor o =SUM(A1:A3)"
            className="flex-1 bg-[#b7c4ba]/70 border border-[#141d18]/30 px-1 py-[0.5px] text-[10px] outline-none"
          />
        </div>
      </div>
    );
  }

  // 4. TABLE
  if (appId === 'table') {
    const start = parseFloat(state.tableStart);
    const end = parseFloat(state.tableEnd);
    const step = parseFloat(state.tableStep);
    const points: Array<{ x: number; fx: string; gx: string }> = [];

    if (!Number.isNaN(start) && !Number.isNaN(end) && !Number.isNaN(step) && step > 0) {
      let count = 0;
      for (let x = start; x <= end + 1e-9 && count < 45; x += step, count++) {
        const cleanX = Math.abs(x) < 1e-12 ? 0 : parseFloat(x.toPrecision(7));
        let fx = '—';
        let gx = '—';
        try {
          if (evalCtx.fxExpr.trim()) {
            fx = formatDecimal(evaluateRaw(evalCtx.fxExpr, { ...evalCtx, overrideX: cleanX }), settings);
          }
        } catch {
          fx = 'Err';
        }
        try {
          if (evalCtx.gxExpr.trim()) {
            gx = formatDecimal(evaluateRaw(evalCtx.gxExpr, { ...evalCtx, overrideX: cleanX }), settings);
          }
        } catch {
          gx = 'Err';
        }
        points.push({ x: cleanX, fx, gx });
      }
    }

    const visible = points.slice(state.tableOffset, state.tableOffset + 4);

    return (
      <div className="flex flex-col h-full justify-between font-lcd text-[10px] text-[#141d18]">
        <div className="flex items-center justify-between gap-1 border-b border-[#141d18]/30 pb-0.5">
          <div className="flex items-center gap-1">
            <span>Ini:</span>
            <input
              value={state.tableStart}
              onChange={(e) => setState((s) => ({ ...s, tableStart: e.target.value, tableOffset: 0 }))}
              className="w-8 bg-[#b7c4ba]/70 border border-[#141d18]/30 px-0.5 text-center outline-none"
            />
            <span>Fin:</span>
            <input
              value={state.tableEnd}
              onChange={(e) => setState((s) => ({ ...s, tableEnd: e.target.value, tableOffset: 0 }))}
              className="w-8 bg-[#b7c4ba]/70 border border-[#141d18]/30 px-0.5 text-center outline-none"
            />
            <span>Paso:</span>
            <input
              value={state.tableStep}
              onChange={(e) => setState((s) => ({ ...s, tableStep: e.target.value, tableOffset: 0 }))}
              className="w-7 bg-[#b7c4ba]/70 border border-[#141d18]/30 px-0.5 text-center outline-none"
            />
          </div>
          <button
            type="button"
            onClick={onOpenFxEditor}
            className="px-1 bg-[#141d18] text-[#cdd7ce] text-[9px]"
          >
            f(x)
          </button>
        </div>

        <div className="grid grid-cols-3 gap-x-1 border-b border-[#141d18]/25 font-bold text-[9.5px] py-[1px]">
          <span>x</span>
          <span className="text-right">f(x)</span>
          <span className="text-right">g(x)</span>
        </div>

        <div className="flex-1 flex flex-col justify-start gap-[1px]">
          {visible.map((row, i) => (
            <div key={i} className="grid grid-cols-3 gap-x-1 text-[10px]">
              <span className="font-semibold">{row.x}</span>
              <span className="text-right truncate">{row.fx}</span>
              <span className="text-right truncate">{row.gx}</span>
            </div>
          ))}
        </div>

        <div className="flex justify-between text-[8.5px] opacity-75">
          <span>f(x)={evalCtx.fxExpr || '—'}</span>
          <span>
            {points.length > 4
              ? `${state.tableOffset + 1}-${Math.min(state.tableOffset + 4, points.length)}/${points.length} [▲▼]`
              : `${points.length} filas`}
          </span>
        </div>
      </div>
    );
  }

  // 5. EQUATION
  if (appId === 'equation') {
    const updateArr = (arr: number[], idx: number, val: string) => {
      const next = [...arr];
      next[idx] = parseFloat(val) || 0;
      return next;
    };
    const updateMat = (mat: number[][], r: number, c: number, val: string) => {
      const next = mat.map((row) => [...row]);
      next[r][c] = parseFloat(val) || 0;
      return next;
    };

    let resultLines: string[] = [];
    if (state.eqType === 'POLY2') {
      const [a, b, c] = state.eqPoly2;
      const { roots, vertex } = solveQuadratic(a, b, c);
      resultLines = formatRootList(roots).map((r, i) => `x${i + 1} = ${r}`);
      if (vertex) {
        resultLines.push(`${vertex.type}(${fmtNum(vertex.x)}, ${fmtNum(vertex.y)})`);
      }
    } else if (state.eqType === 'POLY3') {
      const [a, b, c, d] = state.eqPoly3;
      const roots = solveCubic(a, b, c, d);
      resultLines = formatRootList(roots).map((r, i) => `x${i + 1} = ${r}`);
    } else if (state.eqType === 'SIM2') {
      const res = solveLinearSystem(
        state.eqSim2.map((r) => r.slice(0, 2)),
        state.eqSim2.map((r) => r[2])
      );
      if (res.status === 'UNIQUE' && res.solution) {
        resultLines = [`x = ${fmtNum(res.solution[0])}`, `y = ${fmtNum(res.solution[1])}`];
      } else {
        resultLines = [res.status === 'INFINITE' ? 'Infinitas soluciones' : 'Sin solución'];
      }
    } else {
      const res = solveLinearSystem(
        state.eqSim3.map((r) => r.slice(0, 3)),
        state.eqSim3.map((r) => r[3])
      );
      if (res.status === 'UNIQUE' && res.solution) {
        resultLines = [
          `x = ${fmtNum(res.solution[0])}`,
          `y = ${fmtNum(res.solution[1])}`,
          `z = ${fmtNum(res.solution[2])}`,
        ];
      } else {
        resultLines = [res.status === 'INFINITE' ? 'Infinitas soluciones' : 'Sin solución'];
      }
    }

    return (
      <div className="flex flex-col h-full justify-between font-lcd text-[10px] text-[#141d18]">
        <div className="flex gap-1 border-b border-[#141d18]/30 pb-0.5">
          {(
            [
              ['POLY2', 'ax²+bx+c'],
              ['POLY3', 'Grado 3'],
              ['SIM2', 'Sist 2×2'],
              ['SIM3', 'Sist 3×3'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setState((s) => ({ ...s, eqType: id }))}
              className={`px-1 py-[1px] text-[9px] ${state.eqType === id ? 'bg-[#141d18] text-[#cdd7ce]' : 'border border-[#141d18]/35'}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="my-0.5">
          {state.eqType === 'POLY2' && (
            <div className="flex items-center gap-1">
              {['a', 'b', 'c'].map((lbl, i) => (
                <FieldInline
                  key={lbl}
                  label={lbl}
                  val={String(state.eqPoly2[i])}
                  onChange={(v) => setState((s) => ({ ...s, eqPoly2: updateArr(s.eqPoly2, i, v) }))}
                />
              ))}
            </div>
          )}
          {state.eqType === 'POLY3' && (
            <div className="grid grid-cols-4 gap-1">
              {['a', 'b', 'c', 'd'].map((lbl, i) => (
                <FieldInline
                  key={lbl}
                  label={lbl}
                  val={String(state.eqPoly3[i])}
                  onChange={(v) => setState((s) => ({ ...s, eqPoly3: updateArr(s.eqPoly3, i, v) }))}
                />
              ))}
            </div>
          )}
          {state.eqType === 'SIM2' && (
            <div className="flex flex-col gap-0.5">
              {state.eqSim2.map((row, r) => (
                <div key={r} className="flex items-center gap-1 text-[9.5px]">
                  <input
                    defaultValue={row[0]}
                    onBlur={(e) => setState((s) => ({ ...s, eqSim2: updateMat(s.eqSim2, r, 0, e.target.value) }))}
                    className="w-8 bg-[#b7c4ba]/70 border border-[#141d18]/30 px-0.5 text-center"
                  />
                  <span>x +</span>
                  <input
                    defaultValue={row[1]}
                    onBlur={(e) => setState((s) => ({ ...s, eqSim2: updateMat(s.eqSim2, r, 1, e.target.value) }))}
                    className="w-8 bg-[#b7c4ba]/70 border border-[#141d18]/30 px-0.5 text-center"
                  />
                  <span>y =</span>
                  <input
                    defaultValue={row[2]}
                    onBlur={(e) => setState((s) => ({ ...s, eqSim2: updateMat(s.eqSim2, r, 2, e.target.value) }))}
                    className="w-8 bg-[#b7c4ba]/70 border border-[#141d18]/30 px-0.5 text-center"
                  />
                </div>
              ))}
            </div>
          )}
          {state.eqType === 'SIM3' && (
            <div className="flex flex-col gap-[1px]">
              {state.eqSim3.map((row, r) => (
                <div key={r} className="grid grid-cols-4 gap-1 text-[9px]">
                  {[0, 1, 2, 3].map((c) => (
                    <input
                      key={c}
                      defaultValue={row[c]}
                      onBlur={(e) => setState((s) => ({ ...s, eqSim3: updateMat(s.eqSim3, r, c, e.target.value) }))}
                      className="w-full bg-[#b7c4ba]/70 border border-[#141d18]/30 px-0.5 text-center"
                    />
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-[#141d18]/35 pt-0.5 flex flex-wrap gap-x-3 gap-y-[1px] font-bold text-[10.5px]">
          {resultLines.map((line, i) => (
            <span key={i}>{line}</span>
          ))}
        </div>
      </div>
    );
  }

  // 6. INEQUALITY
  if (appId === 'inequality') {
    const coeffs = state.ineqDeg === 2 ? state.ineqCoeffs.slice(0, 3) : state.ineqCoeffs.slice(0, 4);
    const sol = solvePolynomialInequality(coeffs, state.ineqOp);

    return (
      <div className="flex flex-col h-full justify-between font-lcd text-[10px] text-[#141d18]">
        <div className="flex items-center justify-between border-b border-[#141d18]/30 pb-0.5">
          <div className="flex gap-1">
            {([2, 3] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setState((s) => ({ ...s, ineqDeg: d }))}
                className={`px-1.5 ${state.ineqDeg === d ? 'bg-[#141d18] text-[#cdd7ce]' : 'border border-[#141d18]/35'}`}
              >
                Gr.{d}
              </button>
            ))}
          </div>
          <div className="flex gap-0.5">
            {(['>', '<', '>=', '<='] as IneqOp[]).map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => setState((s) => ({ ...s, ineqOp: op }))}
                className={`px-1.5 ${state.ineqOp === op ? 'bg-[#141d18] text-[#cdd7ce]' : 'border border-[#141d18]/35'}`}
              >
                {op === '>=' ? '≥' : op === '<=' ? '≤' : op}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1 my-1">
          {(state.ineqDeg === 2 ? ['a', 'b', 'c'] : ['a', 'b', 'c', 'd']).map((lbl, idx) => (
            <FieldInline
              key={lbl}
              label={lbl}
              val={String(state.ineqCoeffs[idx])}
              onChange={(v) =>
                setState((s) => {
                  const next = [...s.ineqCoeffs];
                  next[idx] = parseFloat(v) || 0;
                  return { ...s, ineqCoeffs: next };
                })
              }
            />
          ))}
        </div>

        <div className="border-t border-[#141d18]/35 pt-1 text-[11px] font-bold text-right">
          {sol}
        </div>
      </div>
    );
  }

  // 7. COMPLEX
  if (appId === 'complex') {
    const runComplex = (expr: string, polar: boolean) => {
      try {
        const res = evaluateComplexExpression(expr, settings.angleUnit as AngleUnit);
        setState((s) => ({
          ...s,
          complexInput: expr,
          complexPolar: polar,
          complexResult: formatComplex(res, polar, settings.angleUnit),
          complexError: null,
        }));
      } catch {
        setState((s) => ({ ...s, complexInput: expr, complexPolar: polar, complexError: 'Error Sintaxis' }));
      }
    };

    return (
      <div className="flex flex-col h-full justify-between font-lcd text-[#141d18]">
        <div className="flex items-center justify-between text-[9.5px] border-b border-[#141d18]/30 pb-0.5">
          <span>a+bi / r∠θ</span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => runComplex(state.complexInput, false)}
              className={`px-1.5 ${!state.complexPolar ? 'bg-[#141d18] text-[#cdd7ce]' : 'border border-[#141d18]/35'}`}
            >
              a+bi
            </button>
            <button
              type="button"
              onClick={() => runComplex(state.complexInput, true)}
              className={`px-1.5 ${state.complexPolar ? 'bg-[#141d18] text-[#cdd7ce]' : 'border border-[#141d18]/35'}`}
            >
              r∠θ
            </button>
          </div>
        </div>
        <div className="py-1">
          <input
            value={state.complexInput}
            onChange={(e) => runComplex(e.target.value, state.complexPolar)}
            className="w-full bg-transparent text-[14px] font-medium outline-none border-b border-dashed border-[#141d18]/35"
            placeholder="(3+4i)×(1-2i)"
          />
        </div>
        <div className="text-right text-[16px] font-bold">
          {state.complexError ?? state.complexResult}
        </div>
      </div>
    );
  }

  // 8. BASE-N
  if (appId === 'baseN') {
    const switchBase = (b: BaseMode) => {
      setState((s) => ({
        ...s,
        baseMode: b,
        baseInput: formatBaseN(s.baseValue, b),
      }));
    };

    const handleBaseInput = (raw: string) => {
      try {
        const val = parseBaseN(raw || '0', state.baseMode);
        setState((s) => ({ ...s, baseInput: raw.toUpperCase(), baseValue: val }));
      } catch {
        setState((s) => ({ ...s, baseInput: raw.toUpperCase() }));
      }
    };

    const applyBitOp = (op: 'NOT' | 'SHL' | 'SHR') => {
      setState((s) => {
        const next = op === 'NOT' ? ~s.baseValue : op === 'SHL' ? s.baseValue << 1 : s.baseValue >> 1;
        return { ...s, baseValue: next, baseInput: formatBaseN(next, s.baseMode) };
      });
    };

    return (
      <div className="flex flex-col h-full justify-between font-lcd text-[10px] text-[#141d18]">
        <div className="flex items-center justify-between border-b border-[#141d18]/30 pb-0.5">
          <div className="flex gap-1">
            {(['DEC', 'HEX', 'BIN', 'OCT'] as BaseMode[]).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => switchBase(b)}
                className={`px-1.5 ${state.baseMode === b ? 'bg-[#141d18] text-[#cdd7ce] font-bold' : 'border border-[#141d18]/35'}`}
              >
                {b}
              </button>
            ))}
          </div>
          <div className="flex gap-1 text-[9px]">
            <button type="button" onClick={() => applyBitOp('NOT')} className="px-1 border border-[#141d18]/40">
              NOT
            </button>
            <button type="button" onClick={() => applyBitOp('SHL')} className="px-1 border border-[#141d18]/40">
              &lt;&lt;
            </button>
            <button type="button" onClick={() => applyBitOp('SHR')} className="px-1 border border-[#141d18]/40">
              &gt;&gt;
            </button>
          </div>
        </div>

        <input
          value={state.baseInput}
          onChange={(e) => handleBaseInput(e.target.value)}
          className="w-full bg-[#b7c4ba]/65 border border-[#141d18]/35 px-1.5 py-0.5 text-[13px] font-bold text-right outline-none"
        />

        <div className="grid grid-cols-2 gap-x-2 text-[9.5px]">
          <div>DEC: <b>{formatBaseN(state.baseValue, 'DEC')}</b></div>
          <div>HEX: <b>{formatBaseN(state.baseValue, 'HEX')}</b></div>
          <div>OCT: <b>{formatBaseN(state.baseValue, 'OCT')}</b></div>
          <div className="truncate">BIN: <b>{formatBaseN(state.baseValue, 'BIN')}</b></div>
        </div>
      </div>
    );
  }

  // 9. MATRIX
  if (appId === 'matrix') {
    const n = state.matSize;
    const subA = state.matA.slice(0, n).map((r) => r.slice(0, n));
    const subB = state.matB.slice(0, n).map((r) => r.slice(0, n));

    let resMatrix: number[][] | null = null;
    let resScalar: number | null = null;
    let err: string | null = null;

    try {
      if (state.matOp === 'A+B') resMatrix = matAdd(subA, subB);
      else if (state.matOp === 'A-B') resMatrix = matSub(subA, subB);
      else if (state.matOp === 'A×B') resMatrix = matMul(subA, subB);
      else if (state.matOp === 'Det(A)') resScalar = matDet(subA);
      else if (state.matOp === 'A⁻¹') resMatrix = matInverse(subA);
      else resMatrix = matTranspose(subA);
    } catch {
      err = 'Matriz singular';
    }

    const editCell = (which: 'A' | 'B', r: number, c: number, val: string) => {
      setState((s) => {
        const key = which === 'A' ? 'matA' : 'matB';
        const copy = s[key].map((row) => [...row]);
        copy[r][c] = parseFloat(val) || 0;
        return { ...s, [key]: copy };
      });
    };

    return (
      <div className="flex flex-col h-full justify-between font-lcd text-[9.5px] text-[#141d18]">
        <div className="flex items-center justify-between border-b border-[#141d18]/30 pb-0.5">
          <div className="flex gap-0.5">
            {(['A', 'B', 'RES'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setState((s) => ({ ...s, matTab: tab }))}
                className={`px-1.5 ${state.matTab === tab ? 'bg-[#141d18] text-[#cdd7ce]' : 'border border-[#141d18]/35'}`}
              >
                {tab === 'RES' ? 'Result' : `Mat${tab}`}
              </button>
            ))}
          </div>
          <div className="flex gap-0.5">
            {([2, 3] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setState((s) => ({ ...s, matSize: sz }))}
                className={`px-1 ${state.matSize === sz ? 'bg-[#141d18] text-[#cdd7ce]' : 'border border-[#141d18]/35'}`}
              >
                {sz}×{sz}
              </button>
            ))}
          </div>
        </div>

        {state.matTab !== 'RES' ? (
          <div className="flex-1 flex items-center justify-center">
            <div
              className="grid gap-1 px-2 border-x-2 border-[#141d18]"
              style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
            >
              {(state.matTab === 'A' ? subA : subB).map((row, r) =>
                row.map((val, c) => (
                  <input
                    key={`${r}-${c}`}
                    defaultValue={val}
                    onBlur={(e) => editCell(state.matTab as 'A' | 'B', r, c, e.target.value)}
                    className="w-10 bg-[#b7c4ba]/75 border border-[#141d18]/35 text-center py-[1px] outline-none"
                  />
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between pt-0.5">
            <div className="flex flex-wrap gap-0.5">
              {(['A+B', 'A-B', 'A×B', 'Det(A)', 'A⁻¹', 'Aᵀ'] as const).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setState((s) => ({ ...s, matOp: op }))}
                  className={`px-1 text-[8.5px] ${state.matOp === op ? 'bg-[#141d18] text-[#cdd7ce]' : 'border border-[#141d18]/35'}`}
                >
                  {op}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-center py-0.5">
              {err ? (
                <span className="font-bold">{err}</span>
              ) : resScalar !== null ? (
                <span className="text-[13px] font-bold">Det(A) = {fmtNum(resScalar)}</span>
              ) : (
                resMatrix && (
                  <div
                    className="grid gap-x-2 gap-y-[1px] px-2 border-x-2 border-[#141d18] font-bold text-[10px]"
                    style={{ gridTemplateColumns: `repeat(${n}, auto)` }}
                  >
                    {resMatrix.flat().map((v, i) => (
                      <span key={i} className="text-right">
                        {fmtNum(v)}
                      </span>
                    ))}
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // 10. VECTOR
  if (appId === 'vector') {
    const a = state.vecA.slice(0, state.vecDim);
    const b = state.vecB.slice(0, state.vecDim);

    let out = '';
    try {
      if (state.vecOp === 'A+B') out = `[${a.map((v, i) => fmtNum(v + b[i])).join(', ')}]`;
      else if (state.vecOp === 'A-B') out = `[${a.map((v, i) => fmtNum(v - b[i])).join(', ')}]`;
      else if (state.vecOp === 'A·B') out = `A·B = ${fmtNum(vecDot(a, b))}`;
      else if (state.vecOp === 'A×B') out = `[${vecCross(a, b).map(fmtNum).join(', ')}]`;
      else if (state.vecOp === '|A|') out = `|A| = ${fmtNum(vecNorm(a))}`;
      else out = `∠ = ${fmtNum(vecAngleDeg(a, b))}°`;
    } catch {
      out = 'Error Matemát.';
    }

    const editVec = (which: 'vecA' | 'vecB', idx: number, val: string) => {
      setState((s) => {
        const next = [...s[which]];
        next[idx] = parseFloat(val) || 0;
        return { ...s, [which]: next };
      });
    };

    return (
      <div className="flex flex-col h-full justify-between font-lcd text-[9.5px] text-[#141d18]">
        <div className="flex items-center justify-between border-b border-[#141d18]/30 pb-0.5">
          <div className="flex gap-0.5">
            {(['A+B', 'A-B', 'A·B', 'A×B', '|A|', '∠(A,B)'] as const).map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => setState((s) => ({ ...s, vecOp: op }))}
                className={`px-1 text-[8.5px] ${state.vecOp === op ? 'bg-[#141d18] text-[#cdd7ce]' : 'border border-[#141d18]/35'}`}
              >
                {op}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, vecDim: s.vecDim === 3 ? 2 : 3 }))}
            className="px-1 bg-[#141d18] text-[#cdd7ce]"
          >
            {state.vecDim}D
          </button>
        </div>

        <div className="flex flex-col gap-1 my-0.5">
          <div className="flex items-center gap-1">
            <span className="font-bold w-8">VctA:</span>
            {a.map((v, i) => (
              <input
                key={i}
                defaultValue={v}
                onBlur={(e) => editVec('vecA', i, e.target.value)}
                className="w-11 bg-[#b7c4ba]/75 border border-[#141d18]/35 text-center"
              />
            ))}
          </div>
          <div className="flex items-center gap-1">
            <span className="font-bold w-8">VctB:</span>
            {b.map((v, i) => (
              <input
                key={i}
                defaultValue={v}
                onBlur={(e) => editVec('vecB', i, e.target.value)}
                className="w-11 bg-[#b7c4ba]/75 border border-[#141d18]/35 text-center"
              />
            ))}
          </div>
        </div>

        <div className="border-t border-[#141d18]/35 pt-0.5 text-right text-[12px] font-bold">
          {out}
        </div>
      </div>
    );
  }

  // 11. RATIO / MATH BOX
  if (appId === 'ratio') {
    const rv = state.ratioVals;
    const setRv = (k: keyof typeof rv, v: string) =>
      setState((s) => ({ ...s, ratioVals: { ...s.ratioVals, [k]: v } }));

    const a = parseFloat(rv.a);
    const b = parseFloat(rv.b);
    const c = parseFloat(rv.c);
    const d = parseFloat(rv.d);
    const xVal =
      state.ratioMode === 'X_LEFT'
        ? b !== 0
          ? (a * d) / b
          : NaN
        : a !== 0
          ? (b * c) / a
          : NaN;

    const rollDice = () => {
      const counts = [0, 0, 0, 0, 0, 0];
      const n = Math.max(1, Math.min(250, state.diceCount));
      for (let i = 0; i < n; i++) counts[Math.floor(Math.random() * 6)]++;
      setState((s) => ({ ...s, diceResults: counts }));
    };

    const tossCoins = () => {
      let h = 0;
      const n = Math.max(1, Math.min(250, state.coinCount));
      for (let i = 0; i < n; i++) if (Math.random() < 0.5) h++;
      setState((s) => ({ ...s, coinHeads: h, coinTails: n - h }));
    };

    return (
      <div className="flex flex-col h-full justify-between font-lcd text-[10px] text-[#141d18]">
        <div className="flex gap-1 border-b border-[#141d18]/30 pb-0.5">
          {(
            [
              ['RATIO', 'Razón'],
              ['DICE', 'Caja: Dado'],
              ['COIN', 'Caja: Moneda'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setState((s) => ({ ...s, ratioTab: id }))}
              className={`px-1.5 ${state.ratioTab === id ? 'bg-[#141d18] text-[#cdd7ce]' : 'border border-[#141d18]/35'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {state.ratioTab === 'RATIO' && (
          <>
            <div className="flex items-center justify-between text-[9.5px]">
              <button
                type="button"
                onClick={() =>
                  setState((s) => ({
                    ...s,
                    ratioMode: s.ratioMode === 'X_LEFT' ? 'X_RIGHT' : 'X_LEFT',
                  }))
                }
                className="underline"
              >
                {state.ratioMode === 'X_LEFT' ? 'A : B = X : D' : 'A : B = C : X'}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <FieldInline label="A" val={rv.a} onChange={(v) => setRv('a', v)} />
              <FieldInline label="B" val={rv.b} onChange={(v) => setRv('b', v)} />
              {state.ratioMode === 'X_LEFT' ? (
                <FieldInline label="D" val={rv.d} onChange={(v) => setRv('d', v)} />
              ) : (
                <FieldInline label="C" val={rv.c} onChange={(v) => setRv('c', v)} />
              )}
            </div>
            <div className="border-t border-[#141d18]/35 pt-0.5 text-right text-[13px] font-bold">
              X = {fmtNum(xVal)}
            </div>
          </>
        )}

        {state.ratioTab === 'DICE' && (
          <>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1">
                <span>Tiradas:</span>
                <input
                  type="number"
                  value={state.diceCount}
                  onChange={(e) => setState((s) => ({ ...s, diceCount: parseInt(e.target.value, 10) || 10 }))}
                  className="w-10 bg-[#b7c4ba]/75 border border-[#141d18]/35 text-center"
                />
              </label>
              <button
                type="button"
                onClick={rollDice}
                className="px-2 py-0.5 bg-[#141d18] text-[#cdd7ce] font-bold"
              >
                Lanzar
              </button>
            </div>
            <div className="grid grid-cols-6 gap-1 text-center pt-1">
              {state.diceResults.map((cnt, i) => (
                <div key={i} className="border border-[#141d18]/35 py-0.5">
                  <div className="font-bold border-b border-[#141d18]/25">{'⚀⚁⚂⚃⚄⚅'[i] ?? i + 1}</div>
                  <div>{cnt}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {state.ratioTab === 'COIN' && (
          <>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1">
                <span>Tiradas:</span>
                <input
                  type="number"
                  value={state.coinCount}
                  onChange={(e) => setState((s) => ({ ...s, coinCount: parseInt(e.target.value, 10) || 10 }))}
                  className="w-10 bg-[#b7c4ba]/75 border border-[#141d18]/35 text-center"
                />
              </label>
              <button
                type="button"
                onClick={tossCoins}
                className="px-2 py-0.5 bg-[#141d18] text-[#cdd7ce] font-bold"
              >
                Lanzar
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center py-1">
              <div className="border border-[#141d18]/40 p-1">
                <div>Cara</div>
                <div className="text-[13px] font-bold">
                  {state.coinHeads} ({Math.round((state.coinHeads / Math.max(1, state.coinHeads + state.coinTails)) * 100)}%)
                </div>
              </div>
              <div className="border border-[#141d18]/40 p-1">
                <div>Cruz</div>
                <div className="text-[13px] font-bold">
                  {state.coinTails} ({Math.round((state.coinTails / Math.max(1, state.coinHeads + state.coinTails)) * 100)}%)
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  return null;
};

const FieldInline: React.FC<{ label: string; val: string; onChange: (v: string) => void }> = ({
  label,
  val,
  onChange,
}) => (
  <label className="flex items-center gap-1">
    <span className="font-semibold">{label}:</span>
    <input
      value={val}
      onChange={(e) => onChange(e.target.value)}
      className="w-full min-w-0 bg-[#b7c4ba]/75 border border-[#141d18]/35 px-1 py-[0.5px] text-[10px] outline-none focus:bg-[#141d18] focus:text-[#cdd7ce]"
    />
  </label>
);
