import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
} from './engine/types';
import { LOCALES } from './engine/i18n';
import {
  CATALOG_CATEGORIES,
  EvalContext,
  evaluateComplexExpression,
  evaluateExpression,
  formatComplex,
} from './engine/mathEngine';
import {
  MathCursor,
  MathDoc,
  createDocFromText,
  createEmptyDoc,
  deleteBeforeCursor,
  insertFraction,
  insertLogBase,
  insertMixedFraction,
  insertNRoot,
  insertPower,
  insertSci10,
  insertSqrt,
  insertTextToken,
  isDocEmpty,
  moveCursorHorizontal,
  moveCursorVertical,
  treeToDisplayString,
  treeToEvalString,
} from './engine/mathTree';
import { playKeyClick } from './engine/sound';
import { APP_GRID_ORDER, LcdDisplay } from './components/LcdDisplay';
import { AppStates, INITIAL_APP_STATES } from './components/AppViews';
import { Keypad } from './components/Keypad';
import { CompanionPanel } from './components/CompanionPanel';

const STORAGE_KEY = 'sc991sp_state_v1';

const DEFAULT_SETTINGS: CalcSettings = {
  angleUnit: 'DEG',
  numberFormat: 'NORM1',
  fixDigits: 2,
  sciDigits: 3,
  fractionMode: 'IMPROPER',
  ioMode: 'MATH_MATH',
  decimalMark: '.',
  language: 'es',
  contrast: 0,
  keySound: true,
};

const DEFAULT_VARIABLES: VariablesMap = {
  A: 0,
  B: 0,
  C: 0,
  D: 0,
  E: 0,
  F: 0,
  x: 0,
  y: 0,
  z: 0,
};

const VAR_LIST: VariableName[] = ['A', 'B', 'C', 'D', 'E', 'F', 'x', 'y', 'z'];
const FORMAT_LIST: DisplayResultFormat[] = [
  'STANDARD',
  'DECIMAL',
  'IMPROPER',
  'MIXED',
  'ENG',
  'DMS',
  'FACT',
];

function loadSavedState(): Partial<{
  settings: CalcSettings;
  variables: VariablesMap;
  fxExpr: string;
  gxExpr: string;
  history: HistoryEntry[];
}> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [isOff, setIsOff] = useState(false);
  const [activeApp, setActiveApp] = useState<AppId>('calculate');
  const [overlay, setOverlay] = useState<OverlayType>('NONE');
  const [shiftActive, setShiftActive] = useState(false);
  const [settings, setSettings] = useState<CalcSettings>({
    ...DEFAULT_SETTINGS,
    ...(saved.settings ?? {}),
  });
  const [variables, setVariables] = useState<VariablesMap>({
    ...DEFAULT_VARIABLES,
    ...(saved.variables ?? {}),
  });
  const [fxExpr, setFxExpr] = useState<string>(saved.fxExpr ?? 'x^2-4');
  const [gxExpr, setGxExpr] = useState<string>(saved.gxExpr ?? '2x+1');

  const [mathDoc, setMathDoc] = useState<MathDoc>(createEmptyDoc);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [displayFormat, setDisplayFormat] = useState<DisplayResultFormat>('STANDARD');
  const [justEvaluated, setJustEvaluated] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [ans, setAns] = useState<number>(0);
  const [preAns, setPreAns] = useState<number>(0);
  const [history, setHistory] = useState<HistoryEntry[]>(saved.history ?? []);
  const [historyBrowseIdx, setHistoryBrowseIdx] = useState<number | null>(null);

  const [menuIdx, setMenuIdx] = useState<number>(0);
  const [subMenuIdx, setSubMenuIdx] = useState<number | null>(null);
  const [storeMode, setStoreMode] = useState<boolean>(false);
  const [editingFunc, setEditingFunc] = useState<'f' | 'g' | null>(null);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [appStates, setAppStates] = useState<AppStates>(INITIAL_APP_STATES);

  const pressTimerRef = useRef<number | null>(null);

  // Persist user preferences, memory variables, functions, and recent history
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          settings,
          variables,
          fxExpr,
          gxExpr,
          history: history.slice(0, 20),
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [settings, variables, fxExpr, gxExpr, history]);

  // Strict viewport lock: prevent wheel scrolling and touch panning in any direction
  useEffect(() => {
    const preventWheel = (e: WheelEvent) => {
      e.preventDefault();
    };
    const preventTouchMove = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      e.preventDefault();
    };
    window.addEventListener('wheel', preventWheel, { passive: false });
    window.addEventListener('touchmove', preventTouchMove, { passive: false });
    return () => {
      window.removeEventListener('wheel', preventWheel);
      window.removeEventListener('touchmove', preventTouchMove);
    };
  }, []);

  const evalCtx: EvalContext = useMemo(
    () => ({
      settings,
      variables,
      ans,
      preAns,
      fxExpr,
      gxExpr,
    }),
    [settings, variables, ans, preAns, fxExpr, gxExpr]
  );

  const updateSettings = useCallback((patch: Partial<CalcSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const applyDocTransform = useCallback(
    (
      transform: (doc: MathDoc) => MathDoc,
      continueWithAns = false,
      fallbackText?: string
    ) => {
      setErrorMsg(null);
      setHistoryBrowseIdx(null);

      if (overlay === 'NONE' && activeApp === 'complex' && fallbackText) {
        setAppStates((s) => ({ ...s, complexInput: s.complexInput + fallbackText, complexError: null }));
        return;
      }

      if (overlay === 'FUNCTION' && editingFunc && fallbackText) {
        if (editingFunc === 'f') setFxExpr((prev) => prev + fallbackText);
        else setGxExpr((prev) => prev + fallbackText);
        return;
      }

      if (justEvaluated) {
        setJustEvaluated(false);
        if (continueWithAns) {
          const base = insertTextToken(createEmptyDoc(), 'Ans');
          setMathDoc(transform(base));
        } else {
          setResult(null);
          setMathDoc(transform(createEmptyDoc()));
        }
        return;
      }

      setMathDoc((prev) => transform(prev));
    },
    [overlay, activeApp, editingFunc, justEvaluated]
  );

  const insertToken = useCallback(
    (token: string, continueWithAns = false) => {
      applyDocTransform((doc) => insertTextToken(doc, token), continueWithAns, token);
    },
    [applyDocTransform]
  );

  const executeCalculation = useCallback(
    (forceDecimal = false) => {
      if (activeApp === 'complex') {
        try {
          const res = evaluateComplexExpression(appStates.complexInput, settings.angleUnit);
          setAppStates((s) => ({
            ...s,
            complexResult: formatComplex(res, s.complexPolar, settings.angleUnit),
            complexError: null,
          }));
        } catch {
          setAppStates((s) => ({ ...s, complexError: LOCALES[settings.language].syntaxError }));
        }
        return;
      }

      if (activeApp === 'statistics') {
        setAppStates((s) => ({ ...s, statShowResults: !s.statShowResults }));
        return;
      }

      if (activeApp !== 'calculate') return;

      let evalExpr = '';
      let displayExpr = '';
      try {
        if (isDocEmpty(mathDoc.nodes)) {
          if (!history[0]) return;
          evalExpr = history[0].expression;
          displayExpr = history[0].expression;
        } else {
          evalExpr = treeToEvalString(mathDoc.nodes);
          displayExpr = treeToDisplayString(mathDoc.nodes);
        }
      } catch {
        setErrorMsg(LOCALES[settings.language].syntaxError);
        setResult(null);
        return;
      }

      if (!evalExpr.trim()) return;

      try {
        const calcRes = evaluateExpression(evalExpr, evalCtx);
        const fmt: DisplayResultFormat = forceDecimal
          ? 'DECIMAL'
          : settings.ioMode === 'MATH_DEC'
            ? 'DECIMAL'
            : 'STANDARD';

        setPreAns(ans);
        setAns(calcRes.raw);
        setResult(calcRes);
        setDisplayFormat(fmt);
        setErrorMsg(null);
        setJustEvaluated(true);
        setHistoryBrowseIdx(null);

        const entry: HistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          expression: displayExpr,
          result: calcRes,
          displayFormat: fmt,
          timestamp: Date.now(),
        };
        setHistory((prev) => [entry, ...prev].slice(0, 30));
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'SYNTAX';
        const loc = LOCALES[settings.language];
        setErrorMsg(msg === 'MATH' ? loc.mathError : loc.syntaxError);
        setResult(null);
      }
    },
    [activeApp, appStates.complexInput, mathDoc.nodes, history, evalCtx, settings, ans]
  );

  const handleSelectHomeApp = useCallback((app: AppId) => {
    setActiveApp(app);
    setOverlay('NONE');
    setErrorMsg(null);
    setMenuIdx(0);
    setSubMenuIdx(null);
  }, []);

  const handleVariableAction = useCallback(
    (v: VariableName, mode: 'INSERT' | 'STORE') => {
      if (mode === 'STORE') {
        setVariables((prev) => ({ ...prev, [v]: result ? result.raw : ans }));
        setStoreMode(false);
        setOverlay('NONE');
      } else {
        setOverlay('NONE');
        insertToken(v);
      }
    },
    [result, ans, insertToken]
  );

  const handleToolAction = useCallback(
    (actionId: string) => {
      if (actionId === 'TOGGLE_IO') {
        updateSettings({
          ioMode: settings.ioMode === 'MATH_MATH' ? 'MATH_DEC' : 'MATH_MATH',
        });
      } else if (actionId === 'CYCLE_ANGLE') {
        updateSettings({
          angleUnit:
            settings.angleUnit === 'DEG'
              ? 'RAD'
              : settings.angleUnit === 'RAD'
                ? 'GRAD'
                : 'DEG',
        });
      } else if (actionId === 'OPEN_TABLE') {
        setActiveApp('table');
        setOverlay('NONE');
      } else if (actionId === 'CLEAR_VARS') {
        setVariables(DEFAULT_VARIABLES);
        setOverlay('NONE');
      } else if (actionId === 'CLEAR_HISTORY') {
        setHistory([]);
        setOverlay('NONE');
      }
    },
    [settings.ioMode, settings.angleUnit, updateSettings]
  );

  const handleSettingsOk = useCallback(
    (idx: number) => {
      const langs: LanguageCode[] = ['es', 'ca', 'eu', 'gl', 'pt'];
      switch (idx % 8) {
        case 0:
          updateSettings({
            angleUnit:
              settings.angleUnit === 'DEG'
                ? 'RAD'
                : settings.angleUnit === 'RAD'
                  ? 'GRAD'
                  : 'DEG',
          });
          break;
        case 1:
          updateSettings({
            ioMode: settings.ioMode === 'MATH_MATH' ? 'MATH_DEC' : 'MATH_MATH',
          });
          break;
        case 2:
          updateSettings({
            numberFormat:
              settings.numberFormat === 'NORM1'
                ? 'NORM2'
                : settings.numberFormat === 'NORM2'
                  ? 'FIX'
                  : settings.numberFormat === 'FIX'
                    ? 'SCI'
                    : 'NORM1',
          });
          break;
        case 3:
          updateSettings({
            fractionMode: settings.fractionMode === 'IMPROPER' ? 'MIXED' : 'IMPROPER',
          });
          break;
        case 4:
          updateSettings({ decimalMark: settings.decimalMark === '.' ? ',' : '.' });
          break;
        case 5: {
          const next = langs[(langs.indexOf(settings.language) + 1) % langs.length];
          updateSettings({ language: next });
          break;
        }
        case 6:
          updateSettings({ contrast: settings.contrast >= 3 ? -3 : settings.contrast + 1 });
          break;
        case 7:
          updateSettings({ keySound: !settings.keySound });
          break;
      }
    },
    [settings, updateSettings]
  );

  const handleCatalogInsert = useCallback(
    (insert: string) => {
      if (insert === 'logb(,)') {
        applyDocTransform((doc) => insertLogBase(doc), false, 'logb(,)');
      } else if (insert === 'nroot(,)') {
        applyDocTransform((doc) => insertNRoot(doc), false, 'nroot(,)');
      } else {
        insertToken(insert, insert === '!' || insert === '%' || insert === 'P' || insert === 'C');
      }
    },
    [applyDocTransform, insertToken]
  );

  const handleKey = useCallback(
    (keyId: string) => {
      setPressedKey(keyId);
      if (pressTimerRef.current) window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = window.setTimeout(() => setPressedKey(null), 110);

      if (isOff) {
        if (keyId === 'ON') {
          playKeyClick(settings.keySound, 'accent');
          setIsOff(false);
          setOverlay('NONE');
          setErrorMsg(null);
          setShiftActive(false);
        }
        return;
      }

      const tone =
        keyId === 'EXE' || keyId === 'OK'
          ? 'exe'
          : keyId === 'AC' || keyId === 'DEL' || keyId === 'SHIFT' || keyId === 'HOME'
            ? 'accent'
            : 'normal';
      playKeyClick(settings.keySound, tone);

      if (keyId === 'SHIFT') {
        setShiftActive((s) => !s);
        return;
      }

      const isShift = shiftActive;
      setShiftActive(false);

      // System & Navigation Keys
      if (keyId === 'ON') {
        setOverlay('NONE');
        setErrorMsg(null);
        setSubMenuIdx(null);
        setStoreMode(false);
        setEditingFunc(null);
        return;
      }

      if (keyId === 'AC') {
        if (isShift) {
          setIsOff(true);
          setOverlay('NONE');
          return;
        }
        if (overlay !== 'NONE') {
          setOverlay('NONE');
          setSubMenuIdx(null);
          setStoreMode(false);
          setEditingFunc(null);
          return;
        }
        if (activeApp === 'complex') {
          setAppStates((s) => ({ ...s, complexInput: '', complexResult: '0', complexError: null }));
          return;
        }
        if (activeApp === 'baseN') {
          setAppStates((s) => ({ ...s, baseInput: '0', baseValue: 0 }));
          return;
        }
        setMathDoc(createEmptyDoc());
        setResult(null);
        setErrorMsg(null);
        setJustEvaluated(false);
        setHistoryBrowseIdx(null);
        return;
      }

      if (keyId === 'HOME') {
        setOverlay((prev) => (prev === 'HOME' ? 'NONE' : 'HOME'));
        setMenuIdx(APP_GRID_ORDER.indexOf(activeApp));
        setSubMenuIdx(null);
        return;
      }

      if (keyId === 'SETTINGS') {
        setOverlay((prev) => (prev === 'SETTINGS' ? 'NONE' : 'SETTINGS'));
        setMenuIdx(0);
        return;
      }

      if (keyId === 'CATALOG') {
        setOverlay((prev) => (prev === 'CATALOG' ? 'NONE' : 'CATALOG'));
        setMenuIdx(0);
        setSubMenuIdx(null);
        return;
      }

      if (keyId === 'TOOLS') {
        setOverlay((prev) => (prev === 'TOOLS' ? 'NONE' : 'TOOLS'));
        setMenuIdx(0);
        return;
      }

      if (keyId === 'FORMAT') {
        if (activeApp === 'complex') {
          setAppStates((s) => {
            const nextPolar = !s.complexPolar;
            try {
              const res = evaluateComplexExpression(s.complexInput, settings.angleUnit);
              return {
                ...s,
                complexPolar: nextPolar,
                complexResult: formatComplex(res, nextPolar, settings.angleUnit),
              };
            } catch {
              return { ...s, complexPolar: nextPolar };
            }
          });
          return;
        }
        setOverlay((prev) => (prev === 'FORMAT' ? 'NONE' : 'FORMAT'));
        setMenuIdx(Math.max(0, FORMAT_LIST.indexOf(displayFormat)));
        return;
      }

      if (keyId === 'VAR') {
        setStoreMode(isShift);
        setOverlay((prev) => (prev === 'VARIABLE' ? 'NONE' : 'VARIABLE'));
        setMenuIdx(0);
        return;
      }

      if (keyId === 'FUNC') {
        setOverlay((prev) => (prev === 'FUNCTION' ? 'NONE' : 'FUNCTION'));
        setEditingFunc('f');
        return;
      }

      if (keyId === 'BACK') {
        if (overlay === 'CATALOG' && subMenuIdx !== null) {
          setMenuIdx(subMenuIdx);
          setSubMenuIdx(null);
          return;
        }
        if (overlay !== 'NONE') {
          setOverlay('NONE');
          setStoreMode(false);
          setEditingFunc(null);
          return;
        }
        if (errorMsg) {
          setErrorMsg(null);
          return;
        }
        return;
      }

      // Directional Navigation inside Overlays
      if (overlay !== 'NONE') {
        if (
          keyId === 'UP' ||
          keyId === 'DOWN' ||
          keyId === 'LEFT' ||
          keyId === 'RIGHT' ||
          keyId === 'PAGE_UP' ||
          keyId === 'PAGE_DOWN'
        ) {
          if (overlay === 'HOME') {
            const delta =
              keyId === 'RIGHT' ? 1 : keyId === 'LEFT' ? -1 : keyId === 'DOWN' || keyId === 'PAGE_DOWN' ? 4 : -4;
            setMenuIdx((i) => (i + delta + APP_GRID_ORDER.length) % APP_GRID_ORDER.length);
          } else if (overlay === 'SETTINGS') {
            const delta =
              keyId === 'DOWN' ? 1 : keyId === 'UP' ? -1 : keyId === 'PAGE_DOWN' ? 4 : keyId === 'PAGE_UP' ? -4 : 0;
            if (delta !== 0) setMenuIdx((i) => (i + delta + 8) % 8);
          } else if (overlay === 'CATALOG') {
            if (subMenuIdx === null) {
              const len = CATALOG_CATEGORIES.length;
              const delta = keyId === 'RIGHT' || keyId === 'DOWN' ? 1 : keyId === 'LEFT' || keyId === 'UP' ? -1 : 0;
              if (delta !== 0) setMenuIdx((i) => (i + delta + len) % len);
            } else {
              const len = CATALOG_CATEGORIES[subMenuIdx].items.length;
              const delta =
                keyId === 'DOWN' ? 1 : keyId === 'UP' ? -1 : keyId === 'PAGE_DOWN' ? 4 : keyId === 'PAGE_UP' ? -4 : 0;
              if (delta !== 0) setMenuIdx((i) => (i + delta + len) % len);
              if (keyId === 'LEFT') {
                setMenuIdx(subMenuIdx);
                setSubMenuIdx(null);
              }
            }
          } else if (overlay === 'FORMAT') {
            const delta =
              keyId === 'DOWN' ? 1 : keyId === 'UP' ? -1 : keyId === 'PAGE_DOWN' ? 4 : keyId === 'PAGE_UP' ? -4 : 0;
            if (delta !== 0) setMenuIdx((i) => (i + delta + FORMAT_LIST.length) % FORMAT_LIST.length);
          } else if (overlay === 'TOOLS') {
            const delta = keyId === 'DOWN' ? 1 : keyId === 'UP' ? -1 : 0;
            if (delta !== 0) setMenuIdx((i) => (i + delta + 5) % 5);
          } else if (overlay === 'VARIABLE') {
            const delta = keyId === 'RIGHT' ? 1 : keyId === 'LEFT' ? -1 : keyId === 'DOWN' ? 3 : keyId === 'UP' ? -3 : 0;
            if (delta !== 0) setMenuIdx((i) => (i + delta + 9) % 9);
          }
          return;
        }

        if (keyId === 'OK' || keyId === 'EXE') {
          if (overlay === 'HOME') {
            handleSelectHomeApp(APP_GRID_ORDER[menuIdx % APP_GRID_ORDER.length]);
          } else if (overlay === 'SETTINGS') {
            handleSettingsOk(menuIdx);
          } else if (overlay === 'CATALOG') {
            if (subMenuIdx === null) {
              setSubMenuIdx(menuIdx % CATALOG_CATEGORIES.length);
              setMenuIdx(0);
            } else {
              const items = CATALOG_CATEGORIES[subMenuIdx].items;
              const item = items[menuIdx % items.length];
              setOverlay('NONE');
              setSubMenuIdx(null);
              handleCatalogInsert(item.insert);
            }
          } else if (overlay === 'FORMAT') {
            if (result) {
              setDisplayFormat(FORMAT_LIST[menuIdx % FORMAT_LIST.length]);
            }
            setOverlay('NONE');
          } else if (overlay === 'TOOLS') {
            const ids = ['TOGGLE_IO', 'CYCLE_ANGLE', 'OPEN_TABLE', 'CLEAR_VARS', 'CLEAR_HISTORY'];
            handleToolAction(ids[menuIdx % ids.length]);
          } else if (overlay === 'VARIABLE') {
            const v = VAR_LIST[menuIdx % VAR_LIST.length];
            handleVariableAction(v, storeMode ? 'STORE' : 'INSERT');
          } else if (overlay === 'FUNCTION') {
            setOverlay('NONE');
            setEditingFunc(null);
          }
          return;
        }
      }

      // Directional Navigation when no overlay is open
      if (keyId === 'LEFT' || keyId === 'RIGHT') {
        if (errorMsg) {
          setErrorMsg(null);
          return;
        }
        if (justEvaluated && result && displayFormat === 'ENG') {
          setResult((r) =>
            r ? { ...r, engShift: (r.engShift ?? 0) + (keyId === 'LEFT' ? 1 : -1) } : r
          );
          return;
        }
        setJustEvaluated(false);
        setMathDoc((prev) => moveCursorHorizontal(prev, keyId));
        return;
      }

      if (keyId === 'UP' || keyId === 'DOWN' || keyId === 'PAGE_UP' || keyId === 'PAGE_DOWN') {
        if (activeApp === 'table') {
          const step = keyId === 'PAGE_DOWN' ? 4 : keyId === 'PAGE_UP' ? -4 : keyId === 'DOWN' ? 1 : -1;
          setAppStates((s) => ({ ...s, tableOffset: Math.max(0, s.tableOffset + step) }));
          return;
        }

        // First try 2D vertical template navigation (numerator <-> denominator, base <-> exponent)
        if (activeApp === 'calculate' && (keyId === 'UP' || keyId === 'DOWN')) {
          const moved = moveCursorVertical(mathDoc, keyId);
          if (moved) {
            setJustEvaluated(false);
            setMathDoc(moved);
            return;
          }
        }

        // Otherwise browse calculation history
        if (activeApp === 'calculate' && history.length > 0) {
          const dir = keyId === 'UP' || keyId === 'PAGE_UP' ? 1 : -1;
          const nextIdx =
            historyBrowseIdx === null ? (dir > 0 ? 0 : null) : historyBrowseIdx + dir;
          if (nextIdx === null || nextIdx < 0) {
            setHistoryBrowseIdx(null);
            return;
          }
          const clamped = Math.min(history.length - 1, nextIdx);
          setHistoryBrowseIdx(clamped);
          const item = history[clamped];
          setMathDoc(createDocFromText(item.expression));
          setResult(item.result);
          setDisplayFormat(item.displayFormat);
          setJustEvaluated(false);
          setErrorMsg(null);
        }
        return;
      }

      // DEL (Backspace)
      if (keyId === 'DEL') {
        if (errorMsg) {
          setErrorMsg(null);
          return;
        }
        if (activeApp === 'complex') {
          setAppStates((s) => ({
            ...s,
            complexInput: s.complexInput.slice(0, -1),
            complexError: null,
          }));
          return;
        }
        if (overlay === 'FUNCTION' && editingFunc) {
          if (editingFunc === 'f') setFxExpr((p) => p.slice(0, -1));
          else setGxExpr((p) => p.slice(0, -1));
          return;
        }
        setJustEvaluated(false);
        setMathDoc((prev) => deleteBeforeCursor(prev));
        return;
      }

      // EXE / OK execution
      if (keyId === 'EXE' || keyId === 'OK') {
        executeCalculation(isShift);
        return;
      }

      // Exact Scientific & Numeric Key Mapping Matching the Reference Calculator Photo
      switch (keyId) {
        case 'VAR_X':
          if (isShift) {
            // QR -> Copy current result/expression cleanly or open Tools
            setOverlay('TOOLS');
            setMenuIdx(0);
          } else {
            insertToken('x');
          }
          break;
        case 'FRAC':
          if (isShift) {
            applyDocTransform((doc) => insertMixedFraction(doc), false, ' ');
          } else {
            applyDocTransform((doc) => insertFraction(doc), true, '/');
          }
          break;
        case 'SQRT':
          if (isShift) {
            applyDocTransform((doc) => insertNRoot(doc), false, 'nroot(,)');
          } else {
            applyDocTransform((doc) => insertSqrt(doc), false, '√(');
          }
          break;
        case 'POW':
          if (isShift) {
            applyDocTransform((doc) => insertPower(doc, ['−', '1']), true, '^-1');
          } else {
            applyDocTransform((doc) => insertPower(doc), true, '^');
          }
          break;
        case 'SQ':
          if (isShift) {
            insertToken('log(');
          } else {
            applyDocTransform((doc) => insertPower(doc, ['2']), true, '^2');
          }
          break;
        case 'LOGB':
          if (isShift) {
            insertToken('ln(');
          } else {
            applyDocTransform((doc) => insertLogBase(doc), false, 'logb(,)');
          }
          break;
        case 'ANS':
          insertToken(isShift ? 'PreAns' : 'Ans');
          break;
        case 'SIN':
          insertToken(isShift ? 'sen⁻¹(' : 'sen(');
          break;
        case 'COS':
          insertToken(isShift ? 'cos⁻¹(' : 'cos(');
          break;
        case 'TAN':
          insertToken(isShift ? 'tan⁻¹(' : 'tan(');
          break;
        case 'LPAREN':
          insertToken(isShift ? '=' : '(');
          break;
        case 'RPAREN':
          insertToken(isShift ? ',' : ')');
          break;
        case '7':
          insertToken(isShift ? 'π' : '7');
          break;
        case '8':
          insertToken(isShift ? 'e' : '8');
          break;
        case '9':
          insertToken(isShift ? 'i' : '9');
          break;
        case '4':
          insertToken(isShift ? 'A' : '4');
          break;
        case '5':
          insertToken(isShift ? 'B' : '5');
          break;
        case '6':
          insertToken(isShift ? 'C' : '6');
          break;
        case 'MUL':
          insertToken('×', true);
          break;
        case 'DIV':
          insertToken(isShift ? '÷R' : '÷', true);
          break;
        case '1':
          insertToken(isShift ? 'D' : '1');
          break;
        case '2':
          insertToken(isShift ? 'E' : '2');
          break;
        case '3':
          insertToken(isShift ? 'F' : '3');
          break;
        case 'ADD':
          insertToken(isShift ? '°' : '+', true);
          break;
        case 'SUB':
          insertToken('−', !isShift);
          break;
        case '0':
          insertToken(isShift ? 'x' : '0');
          break;
        case 'DOT':
          insertToken(isShift ? 'y' : '.');
          break;
        case 'EXP10':
          if (isShift) {
            insertToken('z');
          } else {
            applyDocTransform((doc) => insertSci10(doc), true, '×10^');
          }
          break;
      }
    },
    [
      isOff,
      settings.keySound,
      settings.angleUnit,
      shiftActive,
      overlay,
      activeApp,
      subMenuIdx,
      menuIdx,
      displayFormat,
      result,
      errorMsg,
      justEvaluated,
      mathDoc,
      history,
      historyBrowseIdx,
      storeMode,
      editingFunc,
      insertToken,
      applyDocTransform,
      executeCalculation,
      handleSelectHomeApp,
      handleSettingsOk,
      handleToolAction,
      handleVariableAction,
      handleCatalogInsert,
    ]
  );

  // Physical Keyboard Support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.key === 'Escape') target.blur();
        return;
      }

      const key = e.key;
      if (/^[0-9]$/.test(key)) {
        e.preventDefault();
        handleKey(key);
      } else if (key === '.' || key === ',') {
        e.preventDefault();
        handleKey('DOT');
      } else if (key === '+') {
        e.preventDefault();
        handleKey('ADD');
      } else if (key === '-') {
        e.preventDefault();
        handleKey('SUB');
      } else if (key === '*') {
        e.preventDefault();
        handleKey('MUL');
      } else if (key === '/') {
        e.preventDefault();
        handleKey('FRAC');
      } else if (key === '^') {
        e.preventDefault();
        handleKey('POW');
      } else if (key === '(') {
        e.preventDefault();
        handleKey('LPAREN');
      } else if (key === ')') {
        e.preventDefault();
        handleKey('RPAREN');
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleKey('EXE');
      } else if (key === 'Backspace') {
        e.preventDefault();
        handleKey('DEL');
      } else if (key === 'Escape') {
        e.preventDefault();
        handleKey('AC');
      } else if (key === 'ArrowLeft') {
        e.preventDefault();
        handleKey('LEFT');
      } else if (key === 'ArrowRight') {
        e.preventDefault();
        handleKey('RIGHT');
      } else if (key === 'ArrowUp') {
        e.preventDefault();
        handleKey('UP');
      } else if (key === 'ArrowDown') {
        e.preventDefault();
        handleKey('DOWN');
      } else if (key === 'x' || key === 'X') {
        e.preventDefault();
        handleKey('VAR_X');
      } else if (key === 'h' || key === 'H') {
        e.preventDefault();
        handleKey('HOME');
      } else if (key === 'c' || key === 'C') {
        e.preventDefault();
        handleKey('CATALOG');
      } else if (key === 'f' || key === 'F') {
        e.preventDefault();
        handleKey('FORMAT');
      } else if (key === 'v' || key === 'V') {
        e.preventDefault();
        handleKey('VAR');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKey]);

  const handleSelectCursor = useCallback((cursor: MathCursor) => {
    setJustEvaluated(false);
    setMathDoc((prev) => ({ ...prev, cursor }));
  }, []);

  return (
    <main className="fixed inset-0 w-screen h-dvh overflow-hidden flex items-center justify-center bg-[#181c22] bg-[radial-gradient(ellipse_at_top,_rgba(74,84,100,0.22)_0%,_rgba(20,24,30,1)_72%)] p-1.5 sm:p-3">
      <div className="flex items-center justify-center gap-6 xl:gap-8 w-full h-full max-w-[1120px]">
        {/* Authentic Pearl-White Matte Scientific Calculator Hardware Body */}
        <section
          aria-label="Calculadora científica"
          className="chassis-outer relative w-full max-w-[348px] sm:max-w-[360px] h-auto max-h-full rounded-[30px] p-[7px] flex flex-col overflow-hidden"
        >
          <div className="chassis-face w-full rounded-[24px] px-3 pt-2.5 pb-3 flex flex-col overflow-hidden">
            {/* Clean Top Bezel: ZERO text/numbers above screen, ONLY the solar cell on the right */}
            <div className="flex items-center justify-end px-1 pb-[clamp(4px,0.9dvh,9px)] shrink-0">
              <div
                className="solar-panel w-[144px] h-[clamp(22px,3.6dvh,34px)] rounded-[6px] border border-[#3a2a24]/70"
                aria-hidden="true"
              />
            </div>

            {/* 4-Gradation Pale Mint-Gray High-Resolution LCD Screen */}
            <div className="shrink-0 mb-[clamp(4px,0.8dvh,8px)]">
              <LcdDisplay
                isOff={isOff}
                activeApp={activeApp}
                overlay={overlay}
                shiftActive={shiftActive}
                settings={settings}
                onUpdateSettings={updateSettings}
                mathDoc={mathDoc}
                onSelectCursor={handleSelectCursor}
                result={result}
                displayFormat={displayFormat}
                errorMsg={errorMsg}
                history={history}
                historyBrowseIdx={historyBrowseIdx}
                variables={variables}
                fxExpr={fxExpr}
                gxExpr={gxExpr}
                onSetFxExpr={setFxExpr}
                onSetGxExpr={setGxExpr}
                menuIdx={menuIdx}
                subMenuIdx={subMenuIdx}
                onSelectHomeApp={handleSelectHomeApp}
                onSelectCatalogCategory={(idx) => {
                  setSubMenuIdx(idx);
                  setMenuIdx(0);
                }}
                onSelectCatalogItem={(insert) => {
                  setOverlay('NONE');
                  setSubMenuIdx(null);
                  handleCatalogInsert(insert);
                }}
                onSelectFormat={(fmt) => {
                  setDisplayFormat(fmt);
                  setOverlay('NONE');
                }}
                onVariableAction={handleVariableAction}
                onFunctionAction={(action) => {
                  setOverlay('NONE');
                  setEditingFunc(null);
                  insertToken(action === 'INSERT_F' ? 'f(' : 'g(');
                }}
                onToolAction={handleToolAction}
                appStates={appStates}
                setAppStates={setAppStates}
                evalCtx={evalCtx}
                onOpenFxMenu={() => {
                  setOverlay('FUNCTION');
                  setEditingFunc('f');
                }}
                editingFunc={editingFunc}
                setEditingFunc={setEditingFunc}
              />
            </div>

            {/* Full Exact Tactile Keypad Matching Reference Photo */}
            <Keypad
              shiftActive={shiftActive}
              onKey={handleKey}
              pressedKey={pressedKey}
            />
          </div>
        </section>

        {/* Desktop Companion Panel */}
        <CompanionPanel
          history={history}
          variables={variables}
          fxExpr={fxExpr}
          gxExpr={gxExpr}
          settings={settings}
          evalCtx={evalCtx}
          onRecallExpression={(expr) => {
            setIsOff(false);
            setActiveApp('calculate');
            setOverlay('NONE');
            setMathDoc(createDocFromText(expr));
            setJustEvaluated(false);
            setErrorMsg(null);
          }}
          onInsertVariable={(v) => {
            setIsOff(false);
            setOverlay('NONE');
            insertToken(v);
          }}
          onClearHistory={() => setHistory([])}
        />
      </div>
    </main>
  );
}
