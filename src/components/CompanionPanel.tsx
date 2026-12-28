import React, { useMemo, useState } from 'react';
import { Copy, Check, RotateCcw } from 'lucide-react';
import { CalcSettings, HistoryEntry, VariableName, VariablesMap } from '../engine/types';
import { EvalContext, evaluateRaw } from '../engine/mathEngine';
import { getFormattedResultText } from './LcdDisplay';

interface CompanionPanelProps {
  history: HistoryEntry[];
  variables: VariablesMap;
  fxExpr: string;
  gxExpr: string;
  settings: CalcSettings;
  evalCtx: EvalContext;
  onRecallExpression: (expr: string) => void;
  onInsertVariable: (v: VariableName) => void;
  onClearHistory: () => void;
}

export const CompanionPanel: React.FC<CompanionPanelProps> = ({
  history,
  variables,
  fxExpr,
  gxExpr,
  settings,
  evalCtx,
  onRecallExpression,
  onInsertVariable,
  onClearHistory,
}) => {
  const [tab, setTab] = useState<'HISTORY' | 'VARS' | 'KEYS'>('HISTORY');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1200);
  };

  // Sample f(x) and g(x) for real-time mini SVG coordinate plot
  const plotPaths = useMemo(() => {
    const buildPath = (expr: string): string => {
      if (!expr.trim()) return '';
      const pts: Array<[number, number]> = [];
      const xMin = -6;
      const xMax = 6;
      const yMin = -6;
      const yMax = 6;
      const w = 260;
      const h = 132;
      let d = '';
      let penDown = false;

      for (let i = 0; i <= 120; i++) {
        const x = xMin + ((xMax - xMin) * i) / 120;
        try {
          const y = evaluateRaw(expr, { ...evalCtx, overrideX: x });
          if (!Number.isFinite(y) || Math.abs(y) > 40) {
            penDown = false;
            continue;
          }
          const px = ((x - xMin) / (xMax - xMin)) * w;
          const py = h - ((y - yMin) / (yMax - yMin)) * h;
          if (py < -20 || py > h + 20) {
            penDown = false;
            continue;
          }
          pts.push([px, py]);
          d += `${penDown ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)} `;
          penDown = true;
        } catch {
          penDown = false;
        }
      }
      return d;
    };
    return {
      fx: buildPath(fxExpr),
      gx: buildPath(gxExpr),
    };
  }, [fxExpr, gxExpr, evalCtx]);

  return (
    <aside className="hidden lg:flex flex-col w-[320px] xl:w-[350px] h-full max-h-[760px] rounded-[20px] bg-[#14171d] border border-white/[0.07] p-5 justify-between overflow-hidden">
      {/* Header & Segmented Switcher */}
      <div className="shrink-0">
        <div className="flex items-baseline justify-between mb-3">
          <h1 className="text-[15px] font-bold tracking-tight text-slate-100">
            Panel de trabajo
          </h1>
          <span className="text-[11px] font-lcd text-slate-400">
            {settings.angleUnit} · {settings.ioMode === 'MATH_MATH' ? 'Exacto' : 'Decimal'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0d1015] border border-white/[0.05]">
          {(
            [
              ['HISTORY', 'Historial'],
              ['VARS', 'Variables'],
              ['KEYS', 'Teclado'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`py-1.5 text-[11.5px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === id
                  ? 'bg-[#252a34] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Body (strictly non-scrolling fixed capacity or contained cleanly inside panel) */}
      <div className="flex-1 min-h-0 flex flex-col justify-between py-4 overflow-hidden">
        {tab === 'HISTORY' && (
          <div className="flex flex-col h-full justify-between">
            <div className="flex flex-col gap-2 overflow-hidden">
              {history.length === 0 ? (
                <div className="py-10 text-center text-[12.5px] text-slate-500">
                  Tus cálculos aparecerán aquí. Pulsa cualquier entrada para reutilizarla.
                </div>
              ) : (
                history.slice(0, 7).map((item) => {
                  const resStr = getFormattedResultText(
                    item.result,
                    item.displayFormat,
                    settings.decimalMark
                  );
                  return (
                    <div
                      key={item.id}
                      className="group flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#1a1e26] border border-white/[0.04] hover:border-white/[0.12] transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onRecallExpression(item.expression)}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <div className="font-lcd text-[11px] text-slate-400 truncate">
                          {item.expression}
                        </div>
                        <div className="font-lcd text-[14px] font-semibold text-slate-100 truncate">
                          = {resStr}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.id, resStr)}
                        aria-label="Copiar resultado"
                        className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="flex items-center justify-center gap-1.5 py-2 text-[11.5px] font-medium text-slate-400 hover:text-slate-100 border-t border-white/[0.06] mt-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Limpiar historial
              </button>
            )}
          </div>
        )}

        {tab === 'VARS' && (
          <div className="flex flex-col h-full justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold text-slate-400 mb-2">
                Memoria de variables (clic para insertar)
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['A', 'B', 'C', 'D', 'E', 'F', 'x', 'y', 'z'] as VariableName[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => onInsertVariable(v)}
                    className="flex flex-col items-start px-2.5 py-1.5 rounded-lg bg-[#1a1e26] border border-white/[0.05] hover:border-amber-400/40 transition-colors cursor-pointer"
                  >
                    <span className="text-[10px] font-bold text-amber-400">{v}</span>
                    <span className="font-lcd text-[12px] text-slate-100 truncate w-full text-left">
                      {parseFloat(variables[v].toPrecision(6))}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Mini Function Graph for f(x) and g(x) */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-400">Vista rápida f(x) · g(x)</span>
                <span className="font-lcd text-[10px] text-slate-500">[-6, 6]</span>
              </div>
              <div className="rounded-lg bg-[#0d1015] border border-white/[0.06] p-2">
                <svg viewBox="0 0 260 132" className="w-full h-[126px] overflow-hidden">
                  {/* Subtle coordinate grid */}
                  <line x1="0" y1="66" x2="260" y2="66" stroke="rgba(148,163,184,0.28)" strokeWidth="1" />
                  <line x1="130" y1="0" x2="130" y2="132" stroke="rgba(148,163,184,0.28)" strokeWidth="1" />
                  {[43.3, 86.6, 173.3, 216.6].map((x) => (
                    <line key={x} x1={x} y1="0" x2={x} y2="132" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
                  ))}
                  {[22, 44, 88, 110].map((y) => (
                    <line key={y} x1="0" y1={y} x2="260" y2={y} stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
                  ))}
                  {plotPaths.gx && (
                    <path d={plotPaths.gx} fill="none" stroke="#f59e0b" strokeWidth="1.6" strokeDasharray="4 2" />
                  )}
                  {plotPaths.fx && (
                    <path d={plotPaths.fx} fill="none" stroke="#38bdf8" strokeWidth="2" />
                  )}
                </svg>
                <div className="flex items-center justify-between text-[10.5px] font-lcd pt-1.5 border-t border-white/[0.05]">
                  <span className="text-sky-400 truncate max-w-[48%]">f(x) = {fxExpr || '—'}</span>
                  <span className="text-amber-400 truncate max-w-[48%]">g(x) = {gxExpr || '—'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'KEYS' && (
          <div className="flex flex-col gap-1.5 text-[11.5px]">
            {[
              ['0 – 9  .  ( )', 'Dígitos y paréntesis'],
              ['+  −  *  /  ^', 'Operadores y potencias'],
              ['Enter', 'Ejecutar (EXE) / Confirmar (OK)'],
              ['Backspace', 'Borrar carácter (DEL)'],
              ['Escape', 'Borrar todo (AC) / Cerrar menú'],
              ['Flechas ← → ↑ ↓', 'Cursor e historial / Menús'],
              ['Shift + Tecla', 'Activa capa secundaria'],
              ['H / C / F', 'Inicio / Catálogo / Formato'],
            ].map(([k, desc]) => (
              <div
                key={k}
                className="flex items-center justify-between gap-2 py-1.5 border-b border-white/[0.05] last:border-0"
              >
                <span className="font-lcd text-[11px] font-semibold text-amber-300 shrink-0">
                  {k}
                </span>
                <span className="text-slate-400 text-right">{desc}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quiet Footer Note */}
      <div className="pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[10.5px] text-slate-500 shrink-0">
        <span>12 Aplicaciones</span>
        <span className="font-lcd">Vista fija</span>
      </div>
    </aside>
  );
};
