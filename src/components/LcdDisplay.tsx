import React from 'react';
import {
  AppId,
  CalcSettings,
  CalculationResult,
  DisplayResultFormat,
  HistoryEntry,
  LanguageCode,
  OverlayType,
  VariableName,
  VariablesMap,
} from '../engine/types';
import { LANGUAGE_LABELS, LOCALES } from '../engine/i18n';
import { CATALOG_CATEGORIES, EvalContext, formatENG } from '../engine/mathEngine';
import { NaturalResult, NaturalTreeInput } from './NaturalMath';
import { AppStates, AppViews } from './AppViews';
import { MathCursor, MathDoc } from '../engine/mathTree';

export const APP_GRID_ORDER: AppId[] = [
  'calculate',
  'statistics',
  'distribution',
  'spreadsheet',
  'table',
  'equation',
  'inequality',
  'complex',
  'baseN',
  'matrix',
  'vector',
  'ratio',
];

const APP_GLYPHS: Record<AppId, string> = {
  calculate: '×÷',
  statistics: 'x̄σ',
  distribution: '∩',
  spreadsheet: '⊞',
  table: 'f(x)',
  equation: 'x=?',
  inequality: 'x>0',
  complex: 'a+bi',
  baseN: '01F',
  matrix: '[M]',
  vector: 'v⃗',
  ratio: 'A:B',
};

export interface LcdDisplayProps {
  isOff: boolean;
  activeApp: AppId;
  overlay: OverlayType;
  shiftActive: boolean;
  settings: CalcSettings;
  onUpdateSettings: (patch: Partial<CalcSettings>) => void;
  mathDoc: MathDoc;
  onSelectCursor: (cursor: MathCursor) => void;
  result: CalculationResult | null;
  displayFormat: DisplayResultFormat;
  errorMsg: string | null;
  history: HistoryEntry[];
  historyBrowseIdx: number | null;
  variables: VariablesMap;
  fxExpr: string;
  gxExpr: string;
  onSetFxExpr: (expr: string) => void;
  onSetGxExpr: (expr: string) => void;
  menuIdx: number;
  subMenuIdx: number | null;
  onSelectHomeApp: (app: AppId) => void;
  onSelectCatalogItem: (insert: string, cursorBack?: number) => void;
  onSelectCatalogCategory: (catIdx: number) => void;
  onSelectFormat: (fmt: DisplayResultFormat) => void;
  onVariableAction: (v: VariableName, mode: 'INSERT' | 'STORE') => void;
  onFunctionAction: (action: 'INSERT_F' | 'INSERT_G') => void;
  onToolAction: (actionId: string) => void;
  appStates: AppStates;
  setAppStates: React.Dispatch<React.SetStateAction<AppStates>>;
  evalCtx: EvalContext;
  onOpenFxMenu: () => void;
  editingFunc: 'f' | 'g' | null;
  setEditingFunc: React.Dispatch<React.SetStateAction<'f' | 'g' | null>>;
}

export function getFormattedResultText(
  result: CalculationResult,
  format: DisplayResultFormat,
  decimalMark: '.' | ','
): string {
  switch (format) {
    case 'STANDARD':
      return result.standardText;
    case 'DECIMAL':
      return result.decimalText;
    case 'IMPROPER':
      return result.improperText ?? result.decimalText;
    case 'MIXED':
      return result.mixedText ?? result.decimalText;
    case 'ENG':
      return formatENG(result.raw, result.engShift ?? 0, decimalMark);
    case 'DMS':
      return result.dmsText;
    case 'FACT':
      return result.factText ?? result.decimalText;
  }
}

export const LcdDisplay: React.FC<LcdDisplayProps> = ({
  isOff,
  activeApp,
  overlay,
  shiftActive,
  settings,
  onUpdateSettings,
  mathDoc,
  onSelectCursor,
  result,
  displayFormat,
  errorMsg,
  history,
  historyBrowseIdx,
  variables,
  fxExpr,
  gxExpr,
  onSetFxExpr,
  onSetGxExpr,
  menuIdx,
  subMenuIdx,
  onSelectHomeApp,
  onSelectCatalogItem,
  onSelectCatalogCategory,
  onSelectFormat,
  onVariableAction,
  onFunctionAction,
  onToolAction,
  appStates,
  setAppStates,
  evalCtx,
  onOpenFxMenu,
  editingFunc,
  setEditingFunc,
}) => {
  const t = LOCALES[settings.language];
  const hasVarStored = Object.values(variables).some((v) => v !== 0);
  const contrastFactor = 1 + settings.contrast * 0.08;

  const angleLetter = settings.angleUnit === 'DEG' ? 'D' : settings.angleUnit === 'RAD' ? 'R' : 'G';
  const lastHistory = history.length > 0 ? history[0] : null;

  return (
    <div className="lcd-recess relative w-full rounded-[10px] p-[5px] border border-[#b7bcc4]">
      <div
        className="lcd-surface relative w-full h-[clamp(108px,18dvh,140px)] rounded-[5px] overflow-hidden flex flex-col px-2.5 py-1 select-none"
        style={{ filter: `contrast(${contrastFactor})` }}
      >
        {isOff ? (
          <div className="w-full h-full flex items-center justify-center">
            <span className="sr-only">Apagada</span>
          </div>
        ) : (
          <>
            {/* Authentic 4-Gradation Top Status Bar */}
            <div className="flex items-center justify-between text-[9px] font-lcd font-bold leading-none pb-1 mb-1 border-b border-[#141d18]/20 text-[#141d18] shrink-0">
              <div className="flex items-center gap-1">
                <span
                  className={`px-[3px] py-[1px] rounded-[1px] ${
                    shiftActive
                      ? 'bg-[#141d18] text-[#cdd7ce]'
                      : 'text-[#141d18]/20 border border-[#141d18]/15'
                  }`}
                >
                  S
                </span>
                <span className="px-[3px] py-[1px] bg-[#141d18] text-[#cdd7ce] rounded-[1px]">
                  {angleLetter}
                </span>
                <span
                  className={`px-[3px] py-[1px] rounded-[1px] ${
                    hasVarStored
                      ? 'bg-[#141d18] text-[#cdd7ce]'
                      : 'text-[#141d18]/20'
                  }`}
                >
                  M
                </span>
                <span
                  className={`px-[3px] py-[1px] rounded-[1px] ${
                    fxExpr.trim()
                      ? 'bg-[#141d18]/80 text-[#cdd7ce]'
                      : 'text-[#141d18]/20'
                  }`}
                >
                  f(x)
                </span>
                <span className="text-[8.5px] font-semibold tracking-tight opacity-80">
                  {settings.ioMode === 'MATH_MATH' ? 'Mat' : 'Dec'}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {settings.numberFormat === 'FIX' && (
                  <span className="px-[2px] border border-[#141d18]/60 text-[8px]">
                    FIX{settings.fixDigits}
                  </span>
                )}
                {settings.numberFormat === 'SCI' && (
                  <span className="px-[2px] border border-[#141d18]/60 text-[8px]">
                    SCI{settings.sciDigits}
                  </span>
                )}
                <span className="tracking-wide">{t.appShort[activeApp]}</span>
                {(history.length > 0 || overlay !== 'NONE') && (
                  <span className="text-[8px] opacity-75">▲▼</span>
                )}
              </div>
            </div>

            {/* Main LCD Viewport Body */}
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
              {overlay === 'HOME' && (
                <div className="flex flex-col h-full justify-between font-lcd text-[#141d18]">
                  <div className="flex items-center justify-between text-[9.5px] font-bold pb-0.5">
                    <span>{t.homeTitle}</span>
                    <span className="bg-[#141d18] text-[#cdd7ce] px-1">
                      {t.apps[APP_GRID_ORDER[menuIdx % APP_GRID_ORDER.length]]}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 grid-rows-3 gap-1 flex-1 min-h-0">
                    {APP_GRID_ORDER.map((id, idx) => {
                      const selected = idx === menuIdx % APP_GRID_ORDER.length;
                      const current = id === activeApp;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onSelectHomeApp(id)}
                          className={`flex flex-col items-center justify-center rounded-[2px] px-0.5 transition-colors ${
                            selected
                              ? 'bg-[#141d18] text-[#cdd7ce]'
                              : current
                                ? 'bg-[#141d18]/18 text-[#141d18] border border-[#141d18]/50'
                                : 'bg-[#141d18]/7 text-[#141d18] hover:bg-[#141d18]/18'
                          }`}
                        >
                          <span className="text-[11px] font-bold leading-none">
                            {APP_GLYPHS[id]}
                          </span>
                          <span className="text-[7.5px] leading-tight mt-[1px] truncate max-w-full">
                            {t.apps[id]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {overlay === 'SETTINGS' && (
                <SettingsLcdOverlay
                  settings={settings}
                  onUpdateSettings={onUpdateSettings}
                  menuIdx={menuIdx}
                />
              )}

              {overlay === 'CATALOG' && (
                <div className="flex flex-col h-full font-lcd text-[10px] text-[#141d18]">
                  <div className="flex items-center justify-between font-bold border-b border-[#141d18]/30 pb-0.5 mb-0.5 text-[9.5px]">
                    <span>
                      {subMenuIdx === null
                        ? t.catalogTitle
                        : t.catalogCategories[
                            CATALOG_CATEGORIES[subMenuIdx].titleKey as keyof typeof t.catalogCategories
                          ]}
                    </span>
                    <span className="opacity-70 text-[8.5px]">
                      {subMenuIdx === null ? '[OK] Abrir' : '[↩] Volver'}
                    </span>
                  </div>
                  {subMenuIdx === null ? (
                    <div className="grid grid-cols-2 gap-1 flex-1 content-start">
                      {CATALOG_CATEGORIES.map((cat, idx) => {
                        const sel = idx === menuIdx % CATALOG_CATEGORIES.length;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => onSelectCatalogCategory(idx)}
                            className={`text-left px-1.5 py-[3px] truncate ${
                              sel
                                ? 'bg-[#141d18] text-[#cdd7ce] font-bold'
                                : 'border border-[#141d18]/25 hover:bg-[#141d18]/15'
                            }`}
                          >
                            {idx + 1}. {t.catalogCategories[cat.titleKey as keyof typeof t.catalogCategories]}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    (() => {
                      const items = CATALOG_CATEGORIES[subMenuIdx].items;
                      const selIdx = menuIdx % items.length;
                      const pageStart = Math.floor(selIdx / 4) * 4;
                      const visible = items.slice(pageStart, pageStart + 4);
                      return (
                        <div className="flex flex-col gap-[2px] flex-1">
                          {visible.map((item, offset) => {
                            const absIdx = pageStart + offset;
                            const sel = absIdx === selIdx;
                            return (
                              <button
                                key={item.label}
                                type="button"
                                onClick={() => onSelectCatalogItem(item.insert, item.cursorBack)}
                                className={`flex items-center justify-between px-1.5 py-[2px] text-left ${
                                  sel
                                    ? 'bg-[#141d18] text-[#cdd7ce] font-bold'
                                    : 'hover:bg-[#141d18]/12'
                                }`}
                              >
                                <span className="truncate">{item.label}</span>
                                {item.description && (
                                  <span className="text-[8.5px] opacity-75 ml-1 truncate">
                                    {item.description}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      );
                    })()
                  )}
                </div>
              )}

              {overlay === 'FORMAT' && (
                <div className="flex flex-col h-full font-lcd text-[10px] text-[#141d18]">
                  <div className="font-bold border-b border-[#141d18]/30 pb-0.5 mb-0.5 text-[9.5px]">
                    {t.formatTitle}
                  </div>
                  {!result ? (
                    <div className="flex-1 flex items-center justify-center opacity-70 text-[10.5px]">
                      Ejecuta un cálculo [EXE] primero
                    </div>
                  ) : (
                    (() => {
                      const formats: DisplayResultFormat[] = [
                        'STANDARD',
                        'DECIMAL',
                        'IMPROPER',
                        'MIXED',
                        'ENG',
                        'DMS',
                        'FACT',
                      ];
                      const selIdx = menuIdx % formats.length;
                      const start = Math.floor(selIdx / 4) * 4;
                      return (
                        <div className="flex flex-col gap-[2px] flex-1">
                          {formats.slice(start, start + 4).map((fmt, offset) => {
                            const idx = start + offset;
                            const sel = idx === selIdx;
                            const preview = getFormattedResultText(result, fmt, settings.decimalMark);
                            return (
                              <button
                                key={fmt}
                                type="button"
                                onClick={() => onSelectFormat(fmt)}
                                className={`flex items-center justify-between px-1.5 py-[2px] ${
                                  sel
                                    ? 'bg-[#141d18] text-[#cdd7ce] font-bold'
                                    : 'hover:bg-[#141d18]/12'
                                }`}
                              >
                                <span>{t.formatOptions[fmt]}</span>
                                <span className="truncate max-w-[110px] opacity-85">
                                  {fmt === 'FACT' && !result.factText ? 'N/A' : preview}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })()
                  )}
                </div>
              )}

              {overlay === 'VARIABLE' && (
                <div className="flex flex-col h-full font-lcd text-[9.5px] text-[#141d18]">
                  <div className="flex items-center justify-between font-bold border-b border-[#141d18]/30 pb-0.5 mb-0.5">
                    <span>{t.variableTitle}</span>
                    <span className="text-[8.5px] opacity-75">Clic: Insertar · [STO]</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 flex-1 content-start">
                    {(['A', 'B', 'C', 'D', 'E', 'F', 'x', 'y', 'z'] as VariableName[]).map((v, idx) => {
                      const sel = idx === menuIdx % 9;
                      return (
                        <div
                          key={v}
                          className={`flex items-center justify-between px-1 py-[2px] border ${
                            sel
                              ? 'bg-[#141d18] text-[#cdd7ce] border-[#141d18]'
                              : 'border-[#141d18]/30 bg-[#141d18]/5'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onVariableAction(v, 'INSERT')}
                            className="flex-1 text-left truncate font-semibold"
                          >
                            {v}={parseFloat(variables[v].toPrecision(4))}
                          </button>
                          <button
                            type="button"
                            onClick={() => onVariableAction(v, 'STORE')}
                            title="Guardar Ans"
                            className={`text-[8px] px-1 ml-0.5 border ${
                              sel ? 'border-[#cdd7ce]/60' : 'border-[#141d18]/45'
                            }`}
                          >
                            ←
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {overlay === 'FUNCTION' && (
                <div className="flex flex-col h-full justify-between font-lcd text-[10px] text-[#141d18]">
                  <div className="font-bold border-b border-[#141d18]/30 pb-0.5 text-[9.5px]">
                    {t.functionTitle}
                  </div>
                  <div className="flex flex-col gap-1 my-0.5">
                    <div className="flex items-center gap-1">
                      <span className="font-bold w-9">f(x)=</span>
                      <input
                        value={fxExpr}
                        onFocus={() => setEditingFunc('f')}
                        onChange={(e) => onSetFxExpr(e.target.value)}
                        placeholder="x^2-4"
                        className={`flex-1 px-1 py-[1px] border outline-none ${
                          editingFunc === 'f'
                            ? 'bg-[#141d18] text-[#cdd7ce] border-[#141d18]'
                            : 'bg-[#b7c4ba]/75 border-[#141d18]/35'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => onFunctionAction('INSERT_F')}
                        className="px-1.5 py-[1px] bg-[#141d18] text-[#cdd7ce] text-[9px]"
                      >
                        Usar
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-bold w-9">g(x)=</span>
                      <input
                        value={gxExpr}
                        onFocus={() => setEditingFunc('g')}
                        onChange={(e) => onSetGxExpr(e.target.value)}
                        placeholder="2x+1"
                        className={`flex-1 px-1 py-[1px] border outline-none ${
                          editingFunc === 'g'
                            ? 'bg-[#141d18] text-[#cdd7ce] border-[#141d18]'
                            : 'bg-[#b7c4ba]/75 border-[#141d18]/35'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => onFunctionAction('INSERT_G')}
                        className="px-1.5 py-[1px] bg-[#141d18] text-[#cdd7ce] text-[9px]"
                      >
                        Usar
                      </button>
                    </div>
                  </div>
                  <div className="text-[8.5px] opacity-75 flex justify-between">
                    <span>Define f(x)/g(x) para Calcular y Tabla</span>
                    <span>[↩] Salir</span>
                  </div>
                </div>
              )}

              {overlay === 'TOOLS' && (
                <div className="flex flex-col h-full font-lcd text-[10px] text-[#141d18]">
                  <div className="font-bold border-b border-[#141d18]/30 pb-0.5 mb-0.5 text-[9.5px]">
                    {t.toolsTitle} · {t.apps[activeApp]}
                  </div>
                  <div className="flex flex-col gap-[2px] flex-1">
                    {[
                      { id: 'TOGGLE_IO', label: `Modo E/S: ${settings.ioMode === 'MATH_MATH' ? 'Exacto (Mat)' : 'Decimal'}` },
                      { id: 'CYCLE_ANGLE', label: `Ángulo: ${settings.angleUnit}` },
                      { id: 'OPEN_TABLE', label: 'Generar tabla de f(x) y g(x)' },
                      { id: 'CLEAR_VARS', label: 'Reiniciar variables (A-F, x, y, z = 0)' },
                      { id: 'CLEAR_HISTORY', label: 'Borrar historial de cálculos' },
                    ].map((tool, idx) => (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => onToolAction(tool.id)}
                        className={`text-left px-1.5 py-[2px] ${
                          idx === menuIdx % 5
                            ? 'bg-[#141d18] text-[#cdd7ce] font-bold'
                            : 'hover:bg-[#141d18]/12'
                        }`}
                      >
                        {idx + 1}. {tool.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Primary App Screens when no overlay is open */}
              {overlay === 'NONE' && activeApp === 'calculate' && (
                <div className="flex flex-col h-full justify-between">
                  {errorMsg ? (
                    <div className="flex-1 flex flex-col items-center justify-center font-lcd text-[#141d18] text-center">
                      <div className="text-[14px] font-bold tracking-tight bg-[#141d18] text-[#cdd7ce] px-3 py-0.5 mb-1.5">
                        {errorMsg}
                      </div>
                      <div className="text-[9.5px] opacity-80">{t.pressAc}</div>
                    </div>
                  ) : (
                    <>
                      {/* Previous line / History indicator */}
                      <div className="text-[10px] font-lcd text-[#141d18]/55 truncate min-h-[14px] flex items-center justify-between">
                        {historyBrowseIdx !== null && history[historyBrowseIdx] ? (
                          <span>
                            Historial #{historyBrowseIdx + 1}: {history[historyBrowseIdx].expression}
                          </span>
                        ) : lastHistory && mathDoc.nodes.length === 0 ? (
                          <span>{lastHistory.expression}</span>
                        ) : (
                          <span>&nbsp;</span>
                        )}
                        {result && displayFormat !== 'STANDARD' && (
                          <span className="text-[8.5px] px-1 border border-[#141d18]/40 text-[#141d18]">
                            {displayFormat}
                          </span>
                        )}
                      </div>

                      {/* Interactive 2D Natural Textbook Display Input */}
                      <div className="flex-1 flex items-center pt-0.5 overflow-hidden">
                        <NaturalTreeInput
                          nodes={mathDoc.nodes}
                          cursor={mathDoc.cursor}
                          onSelectCursor={onSelectCursor}
                        />
                      </div>

                      {/* Right-aligned Exact/Formatted Output */}
                      <div className="min-h-[34px] flex items-end justify-end text-[21px] leading-none text-[#141d18] pt-1">
                        {result ? (
                          <NaturalResult
                            text={getFormattedResultText(result, displayFormat, settings.decimalMark)}
                          />
                        ) : (
                          <span className="font-lcd text-[18px] opacity-25">0</span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {overlay === 'NONE' && activeApp !== 'calculate' && (
                <AppViews
                  appId={activeApp}
                  state={appStates}
                  setState={setAppStates}
                  settings={settings}
                  evalCtx={evalCtx}
                  onOpenFxEditor={onOpenFxMenu}
                />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ---------- Settings Overlay ----------

const SettingsLcdOverlay: React.FC<{
  settings: CalcSettings;
  onUpdateSettings: (patch: Partial<CalcSettings>) => void;
  menuIdx: number;
}> = ({ settings, onUpdateSettings, menuIdx }) => {
  const t = LOCALES[settings.language];
  const langs: LanguageCode[] = ['es', 'ca', 'eu', 'gl', 'pt'];

  const rows: Array<{ label: string; value: string; onClick: () => void }> = [
    {
      label: t.angleUnit,
      value: settings.angleUnit === 'DEG' ? 'Grados (D)' : settings.angleUnit === 'RAD' ? 'Radianes (R)' : 'Gradianes (G)',
      onClick: () =>
        onUpdateSettings({
          angleUnit:
            settings.angleUnit === 'DEG'
              ? 'RAD'
              : settings.angleUnit === 'RAD'
                ? 'GRAD'
                : 'DEG',
        }),
    },
    {
      label: t.ioFormat,
      value: settings.ioMode === 'MATH_MATH' ? 'MatI/MatO' : 'MatI/DecO',
      onClick: () =>
        onUpdateSettings({
          ioMode: settings.ioMode === 'MATH_MATH' ? 'MATH_DEC' : 'MATH_MATH',
        }),
    },
    {
      label: t.numberFormat,
      value:
        settings.numberFormat === 'FIX'
          ? `Fix (${settings.fixDigits})`
          : settings.numberFormat === 'SCI'
            ? `Sci (${settings.sciDigits})`
            : settings.numberFormat,
      onClick: () =>
        onUpdateSettings({
          numberFormat:
            settings.numberFormat === 'NORM1'
              ? 'NORM2'
              : settings.numberFormat === 'NORM2'
                ? 'FIX'
                : settings.numberFormat === 'FIX'
                  ? 'SCI'
                  : 'NORM1',
        }),
    },
    {
      label: t.fractionResult,
      value: settings.fractionMode === 'IMPROPER' ? 'd/c' : 'a b/c',
      onClick: () =>
        onUpdateSettings({
          fractionMode: settings.fractionMode === 'IMPROPER' ? 'MIXED' : 'IMPROPER',
        }),
    },
    {
      label: t.decimalMark,
      value: settings.decimalMark === '.' ? 'Punto (.)' : 'Coma (,)',
      onClick: () =>
        onUpdateSettings({ decimalMark: settings.decimalMark === '.' ? ',' : '.' }),
    },
    {
      label: t.language,
      value: LANGUAGE_LABELS[settings.language],
      onClick: () => {
        const next = langs[(langs.indexOf(settings.language) + 1) % langs.length];
        onUpdateSettings({ language: next });
      },
    },
    {
      label: t.contrast,
      value: `${settings.contrast >= 0 ? '+' : ''}${settings.contrast}`,
      onClick: () =>
        onUpdateSettings({ contrast: settings.contrast >= 3 ? -3 : settings.contrast + 1 }),
    },
    {
      label: t.keySound,
      value: settings.keySound ? t.on : t.off,
      onClick: () => onUpdateSettings({ keySound: !settings.keySound }),
    },
  ];

  const selIdx = menuIdx % rows.length;
  const pageStart = Math.floor(selIdx / 4) * 4;
  const visible = rows.slice(pageStart, pageStart + 4);

  return (
    <div className="flex flex-col h-full font-lcd text-[10px] text-[#141d18]">
      <div className="flex items-center justify-between font-bold border-b border-[#141d18]/30 pb-0.5 mb-0.5 text-[9.5px]">
        <span>{t.settingsTitle}</span>
        <span className="text-[8.5px] opacity-75">
          Pág {Math.floor(selIdx / 4) + 1}/2 · [OK] Cambiar
        </span>
      </div>
      <div className="flex flex-col gap-[2px] flex-1">
        {visible.map((row, offset) => {
          const absIdx = pageStart + offset;
          const sel = absIdx === selIdx;
          return (
            <button
              key={row.label}
              type="button"
              onClick={row.onClick}
              className={`flex items-center justify-between px-1.5 py-[2.5px] text-left ${
                sel ? 'bg-[#141d18] text-[#cdd7ce] font-bold' : 'hover:bg-[#141d18]/12'
              }`}
            >
              <span>{row.label}</span>
              <span>{row.value}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
