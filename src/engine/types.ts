export type AppId =
  | 'calculate'
  | 'statistics'
  | 'distribution'
  | 'spreadsheet'
  | 'table'
  | 'equation'
  | 'inequality'
  | 'complex'
  | 'baseN'
  | 'matrix'
  | 'vector'
  | 'ratio';

export type AngleUnit = 'DEG' | 'RAD' | 'GRAD';
export type NumberFormatMode = 'NORM1' | 'NORM2' | 'FIX' | 'SCI';
export type FractionResultMode = 'MIXED' | 'IMPROPER';
export type InputOutputMode = 'MATH_MATH' | 'MATH_DEC';
export type DecimalMark = '.' | ',';
export type LanguageCode = 'es' | 'ca' | 'eu' | 'gl' | 'pt';

export type DisplayResultFormat =
  | 'STANDARD'
  | 'DECIMAL'
  | 'IMPROPER'
  | 'MIXED'
  | 'ENG'
  | 'DMS'
  | 'FACT';

export interface CalcSettings {
  angleUnit: AngleUnit;
  numberFormat: NumberFormatMode;
  fixDigits: number;
  sciDigits: number;
  fractionMode: FractionResultMode;
  ioMode: InputOutputMode;
  decimalMark: DecimalMark;
  language: LanguageCode;
  contrast: number; // -3 to +3
  keySound: boolean;
}

export type VariableName = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'x' | 'y' | 'z';

export type VariablesMap = Record<VariableName, number>;

export interface CalculationResult {
  raw: number;
  standardText: string;
  decimalText: string;
  improperText: string | null;
  mixedText: string | null;
  engText: string;
  dmsText: string;
  factText: string | null;
  isExact: boolean;
  engShift?: number;
}

export interface HistoryEntry {
  id: string;
  expression: string;
  result: CalculationResult;
  displayFormat: DisplayResultFormat;
  timestamp: number;
}

export interface ComplexNumber {
  re: number;
  im: number;
}

export type BaseMode = 'DEC' | 'HEX' | 'BIN' | 'OCT';

export type OverlayType =
  | 'NONE'
  | 'HOME'
  | 'SETTINGS'
  | 'CATALOG'
  | 'TOOLS'
  | 'FORMAT'
  | 'VARIABLE'
  | 'FUNCTION';

export interface CatalogItem {
  label: string;
  insert: string;
  cursorBack?: number;
  description?: string;
}

export interface CatalogCategory {
  id: string;
  titleKey: string;
  items: CatalogItem[];
}
