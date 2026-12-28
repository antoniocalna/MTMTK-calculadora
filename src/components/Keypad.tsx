import React from 'react';
import {
  ArrowBigUp,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsDown,
  ChevronsUp,
  CornerUpLeft,
  Home,
  SlidersHorizontal,
} from 'lucide-react';

export interface KeypadProps {
  shiftActive: boolean;
  onKey: (keyId: string) => void;
  pressedKey: string | null;
}

/** Tiny blue L-shaped indicator bracket seen above shifted keys on the hardware */
const ShiftTag: React.FC<{
  children?: React.ReactNode;
  active: boolean;
  compact?: boolean;
}> = ({ children, active, compact }) => {
  if (!children) {
    return <div className={compact ? 'h-[10px]' : 'h-[11px]'} />;
  }
  return (
    <div
      className={`w-full flex items-end justify-start pl-[2px] leading-none ${
        compact ? 'h-[11px]' : 'h-[11.5px]'
      } mb-[1px]`}
    >
      <span
        className={`inline-flex items-end gap-[1px] font-bold tracking-tight transition-colors ${
          active ? 'text-[#0d3396]' : 'text-[#1b46a8]'
        }`}
      >
        <span className="inline-block w-[3.5px] h-[4.5px] border-l-[1.2px] border-b-[1.2px] border-[#1b46a8] mb-[1px] shrink-0" />
        <span className={compact ? 'text-[7.5px] leading-[0.95]' : 'text-[9px] leading-none'}>
          {children}
        </span>
      </span>
    </div>
  );
};

/** Authentic button face glyph icons matching the physical calculator markings */
const FractionGlyph = () => (
  <span className="inline-flex flex-col items-center justify-center leading-none">
    <span className="w-[6.5px] h-[5px] bg-[#363a42] rounded-[0.5px]" />
    <span className="w-[12px] h-[1.3px] bg-[#363a42] my-[1.2px]" />
    <span className="w-[6.5px] h-[5px] border-[1.2px] border-[#363a42] rounded-[0.5px]" />
  </span>
);

const MixedFractionShiftGlyph = () => (
  <span className="inline-flex items-center gap-[1.5px] leading-none">
    <span className="w-[4px] h-[4px] bg-[#1b46a8]" />
    <span className="inline-flex flex-col items-center">
      <span className="w-[4px] h-[2.8px] border border-[#1b46a8]" />
      <span className="w-[6px] h-[1px] bg-[#1b46a8] my-[0.6px]" />
      <span className="w-[4px] h-[2.8px] border border-[#1b46a8]" />
    </span>
  </span>
);

const SqrtGlyph = () => (
  <span className="inline-flex items-center leading-none">
    <svg viewBox="0 0 22 15" className="w-[17px] h-[12px] text-[#363a42]" aria-hidden="true">
      <path
        d="M1 8.5 L3.8 8 L6.2 13.5 L10 2 L21 2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="12" y="5" width="6.5" height="6.5" fill="currentColor" rx="0.5" />
    </svg>
  </span>
);

const NRootShiftGlyph = () => (
  <span className="inline-flex items-center leading-none">
    <svg viewBox="0 0 18 12" className="w-[13px] h-[9.5px] text-[#1b46a8]" aria-hidden="true">
      <rect x="0.5" y="0.5" width="3.8" height="3.8" fill="currentColor" />
      <path
        d="M2.5 7 L4.5 6.5 L6.2 10.5 L9 2 L17 2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="10.5" y="4.5" width="4.5" height="4.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  </span>
);

const PowerGlyph = () => (
  <span className="inline-flex items-start leading-none">
    <span className="w-[7.5px] h-[7.5px] bg-[#363a42] rounded-[0.5px] mt-[3.5px]" />
    <span className="w-[5.5px] h-[5.5px] border-[1.2px] border-[#363a42] rounded-[0.5px] ml-[1.5px]" />
  </span>
);

const InverseShiftGlyph = () => (
  <span className="inline-flex items-start leading-none text-[#1b46a8]">
    <span className="w-[4px] h-[4px] bg-[#1b46a8] mt-[2.5px] mr-[1px]" />
    <span className="text-[7px] font-bold leading-none">-1</span>
  </span>
);

const SquareGlyph = () => (
  <span className="inline-flex items-start leading-none">
    <span className="w-[7.5px] h-[7.5px] bg-[#363a42] rounded-[0.5px] mt-[3.5px]" />
    <span className="text-[8.5px] font-bold text-[#363a42] leading-none ml-[1px]">2</span>
  </span>
);

const LogBaseGlyph = () => (
  <span className="inline-flex items-center leading-none text-[#363a42] font-bold text-[9.5px] tracking-tighter">
    <span>log</span>
    <span className="w-[4px] h-[4px] bg-[#363a42] translate-y-[3px] mx-[1px]" />
    <span className="w-[5px] h-[6.5px] border-[1.2px] border-[#363a42]" />
  </span>
);

const BackspaceGlyph = () => (
  <svg viewBox="0 0 24 16" className="w-[19px] h-[13px]" aria-hidden="true">
    <path
      d="M8.2 1.5 H21.5 C22.3 1.5 23 2.2 23 3 V13 C23 13.8 22.3 14.5 21.5 14.5 H8.2 L1.6 8 Z"
      fill="#3d424b"
    />
    <path
      d="M12.2 5.2 L17.6 10.6 M17.6 5.2 L12.2 10.6"
      stroke="#e6e8ec"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const FormatGlyph = () => (
  <span className="flex flex-col items-center justify-center leading-none text-[#353941]">
    <svg viewBox="0 0 36 8" className="w-[26px] h-[5px]" aria-hidden="true">
      <path
        d="M5 6.5 C12 1.5 24 1.5 31 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path d="M28.5 2.5 L31.5 6.2 L27.3 6.6" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <span className="text-[8px] font-extrabold tracking-tight my-[0.5px]">FORMAT</span>
    <svg viewBox="0 0 36 8" className="w-[26px] h-[5px]" aria-hidden="true">
      <path
        d="M31 1.5 C24 6.5 12 6.5 5 2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path d="M7.5 5.5 L4.5 1.8 L8.7 1.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </span>
);

const VariableGlyph = () => (
  <span className="inline-flex items-center gap-[1.5px] text-[#353941] leading-none">
    <span className="text-[8px] font-bold leading-none">⇄</span>
    <span className="border-[1.2px] border-[#353941] px-[2px] py-[0.5px] text-[9.5px] italic font-serif font-bold leading-none">
      x
    </span>
  </span>
);

const NAV_BTN = 'key-cw w-full h-[clamp(24px,3.9dvh,31px)] rounded-full flex items-center justify-center cursor-pointer';
const SCI_BTN = 'key-cw w-full h-[clamp(24px,3.9dvh,31px)] rounded-full flex items-center justify-center cursor-pointer';
const NUM_BTN = 'key-cw w-full h-[clamp(29px,4.8dvh,40px)] rounded-full flex items-center justify-center text-[#353941] cursor-pointer';

export const Keypad: React.FC<KeypadProps> = ({ shiftActive, onKey, pressedKey }) => {
  return (
    <div className="flex flex-col justify-start gap-[clamp(4px,0.75dvh,7px)]">
      {/* UPPER NAVIGATION & SYSTEM CLUSTER — Exact 6-column CW Layout */}
      <div className="dpad-well grid grid-cols-6 gap-x-1 gap-y-[2px] items-end px-0.5 shrink-0">
        {/* ROW 1: ON | HOME | (empty) | UP | (empty) | PAGE ROCKER */}
        <div className="flex flex-col items-center">
          <span className="text-[7.5px] font-bold text-[#4a4f59] tracking-tight leading-none mb-[1.5px]">
            ON
          </span>
          <button
            type="button"
            onClick={() => onKey('ON')}
            data-pressed={pressedKey === 'ON'}
            aria-label="Encender"
            className="key-cw w-[30px] h-[clamp(19px,3.1dvh,24px)] rounded-full flex items-center justify-center cursor-pointer"
          >
            <span className="w-[2px] h-[5px] bg-[#6c727e] rounded-full -mt-1" />
          </button>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-[7.5px] font-bold text-[#4a4f59] tracking-tight leading-none mb-[1.5px]">
            HOME
          </span>
          <button
            type="button"
            onClick={() => onKey('HOME')}
            data-pressed={pressedKey === 'HOME'}
            aria-label="Inicio aplicaciones"
            className={`${NAV_BTN} text-[#555b66]`}
          >
            <Home className="w-[14px] h-[14px] stroke-[1.9]" />
          </button>
        </div>

        <div />

        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => onKey('UP')}
            data-pressed={pressedKey === 'UP'}
            aria-label="Arriba"
            className={`${NAV_BTN} text-[#686e7a]`}
          >
            <ChevronUp className="w-[16px] h-[16px] stroke-[2.2]" />
          </button>
        </div>

        <div />

        {/* Tall vertical Page Up / Page Down pill rocker spanning 2 rows */}
        <div className="row-span-2 flex flex-col items-center self-stretch justify-end">
          <div className="key-cw w-full h-[clamp(56px,9.2dvh,72px)] rounded-full flex flex-col items-center justify-between py-1 overflow-hidden">
            <button
              type="button"
              onClick={() => onKey('PAGE_UP')}
              data-pressed={pressedKey === 'PAGE_UP'}
              aria-label="Página anterior"
              className="flex-1 w-full flex items-center justify-center text-[#686e7a] hover:text-[#2a2e36] active:scale-90 cursor-pointer"
            >
              <ChevronsUp className="w-[14px] h-[14px] stroke-[2]" />
            </button>
            <span className="w-5 h-[1px] bg-[#b4b9c2]" />
            <button
              type="button"
              onClick={() => onKey('PAGE_DOWN')}
              data-pressed={pressedKey === 'PAGE_DOWN'}
              aria-label="Página siguiente"
              className="flex-1 w-full flex items-center justify-center text-[#686e7a] hover:text-[#2a2e36] active:scale-90 cursor-pointer"
            >
              <ChevronsDown className="w-[14px] h-[14px] stroke-[2]" />
            </button>
          </div>
        </div>

        {/* ROW 2: CONFIG | BACK | LEFT | OK | RIGHT */}
        <div className="flex flex-col items-center">
          <span className="text-[7.5px] font-bold text-[#4a4f59] tracking-tight leading-none mb-[1.5px]">
            CONFIG
          </span>
          <button
            type="button"
            onClick={() => onKey('SETTINGS')}
            data-pressed={pressedKey === 'SETTINGS'}
            aria-label="Configuración"
            className={`${NAV_BTN} text-[#555b66]`}
          >
            <SlidersHorizontal className="w-[13px] h-[13px] stroke-[1.9]" />
          </button>
        </div>

        <div className="flex flex-col items-center">
          <span className="h-[9px]" />
          <button
            type="button"
            onClick={() => onKey('BACK')}
            data-pressed={pressedKey === 'BACK'}
            aria-label="Volver"
            className={`${NAV_BTN} text-[#555b66]`}
          >
            <CornerUpLeft className="w-[14px] h-[14px] stroke-[2]" />
          </button>
        </div>

        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => onKey('LEFT')}
            data-pressed={pressedKey === 'LEFT'}
            aria-label="Izquierda"
            className={`${NAV_BTN} text-[#686e7a]`}
          >
            <ChevronLeft className="w-[16px] h-[16px] stroke-[2.2]" />
          </button>
        </div>

        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => onKey('OK')}
            data-pressed={pressedKey === 'OK'}
            aria-label="OK confirmar"
            className={`${NAV_BTN} text-[10.5px] font-extrabold text-[#626874]`}
          >
            OK
          </button>
        </div>

        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => onKey('RIGHT')}
            data-pressed={pressedKey === 'RIGHT'}
            aria-label="Derecha"
            className={`${NAV_BTN} text-[#686e7a]`}
          >
            <ChevronRight className="w-[16px] h-[16px] stroke-[2.2]" />
          </button>
        </div>

        {/* ROW 3: SHIFT (blue) | VARIABLE | FUNCTION | DOWN | CATALOG | TOOLS */}
        <div className="flex flex-col items-center">
          <span className="text-[7.5px] font-extrabold text-[#1540a5] tracking-tight leading-none mb-[1.5px]">
            SHIFT
          </span>
          <button
            type="button"
            onClick={() => onKey('SHIFT')}
            data-pressed={pressedKey === 'SHIFT'}
            aria-label="Shift"
            className={`key-cw-shift w-full h-[clamp(24px,3.9dvh,31px)] rounded-full flex items-center justify-center text-white cursor-pointer ${
              shiftActive ? 'key-cw-shift-on' : ''
            }`}
          >
            <ArrowBigUp className="w-[15px] h-[15px] fill-current stroke-none" />
          </button>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-[7px] font-bold text-[#4a4f59] tracking-tighter leading-none mb-[1.5px]">
            VARIABLE
          </span>
          <button
            type="button"
            onClick={() => onKey('VAR')}
            data-pressed={pressedKey === 'VAR'}
            aria-label="Variables"
            className={NAV_BTN}
          >
            <VariableGlyph />
          </button>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-[7px] font-bold text-[#4a4f59] tracking-tighter leading-none mb-[1.5px]">
            FUNCTION
          </span>
          <button
            type="button"
            onClick={() => onKey('FUNC')}
            data-pressed={pressedKey === 'FUNC'}
            aria-label="Función f(x)"
            className={`${NAV_BTN} text-[11px] font-semibold italic font-serif text-[#353941]`}
          >
            f(x)
          </button>
        </div>

        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => onKey('DOWN')}
            data-pressed={pressedKey === 'DOWN'}
            aria-label="Abajo"
            className={`${NAV_BTN} text-[#686e7a]`}
          >
            <ChevronDown className="w-[16px] h-[16px] stroke-[2.2]" />
          </button>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-[7px] font-bold text-[#4a4f59] tracking-tighter leading-none mb-[1.5px]">
            CATALOG
          </span>
          <button
            type="button"
            onClick={() => onKey('CATALOG')}
            data-pressed={pressedKey === 'CATALOG'}
            aria-label="Catálogo"
            className={`${NAV_BTN} text-[#3f444e]`}
          >
            <BookOpen className="w-[13px] h-[13px] stroke-[2]" />
          </button>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-[7px] font-bold text-[#4a4f59] tracking-tighter leading-none mb-[1.5px]">
            TOOLS
          </span>
          <button
            type="button"
            onClick={() => onKey('TOOLS')}
            data-pressed={pressedKey === 'TOOLS'}
            aria-label="Herramientas"
            className={`${NAV_BTN} gap-[3px]`}
          >
            <span className="w-[4px] h-[4px] rounded-full border-[1.2px] border-[#3f444e]" />
            <span className="w-[4px] h-[4px] rounded-full border-[1.2px] border-[#3f444e]" />
            <span className="w-[4px] h-[4px] rounded-full border-[1.2px] border-[#3f444e]" />
          </button>
        </div>
      </div>

      {/* SCIENTIFIC FUNCTION ROWS (2 rows × 6 columns) */}
      <div className="flex flex-col gap-[2px] px-0.5 shrink-0">
        {/* Sci Row 1 */}
        <div className="grid grid-cols-6 gap-x-1">
          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive} compact>QR</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('VAR_X')}
              data-pressed={pressedKey === 'VAR_X'}
              aria-label="Variable x"
              className={`${SCI_BTN} italic font-serif text-[15px] font-bold text-[#353941]`}
            >
              x
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive} compact>
              <MixedFractionShiftGlyph />
            </ShiftTag>
            <button
              type="button"
              onClick={() => onKey('FRAC')}
              data-pressed={pressedKey === 'FRAC'}
              aria-label="Fracción"
              className={SCI_BTN}
            >
              <FractionGlyph />
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive} compact>
              <NRootShiftGlyph />
            </ShiftTag>
            <button
              type="button"
              onClick={() => onKey('SQRT')}
              data-pressed={pressedKey === 'SQRT'}
              aria-label="Raíz cuadrada"
              className={SCI_BTN}
            >
              <SqrtGlyph />
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive} compact>
              <InverseShiftGlyph />
            </ShiftTag>
            <button
              type="button"
              onClick={() => onKey('POW')}
              data-pressed={pressedKey === 'POW'}
              aria-label="Potencia"
              className={SCI_BTN}
            >
              <PowerGlyph />
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive} compact>log</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('SQ')}
              data-pressed={pressedKey === 'SQ'}
              aria-label="Al cuadrado"
              className={SCI_BTN}
            >
              <SquareGlyph />
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive} compact>ln</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('LOGB')}
              data-pressed={pressedKey === 'LOGB'}
              aria-label="Logaritmo en base b"
              className={SCI_BTN}
            >
              <LogBaseGlyph />
            </button>
          </div>
        </div>

        {/* Sci Row 2 */}
        <div className="grid grid-cols-6 gap-x-1">
          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive} compact>PreAns</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('ANS')}
              data-pressed={pressedKey === 'ANS'}
              aria-label="Resultado anterior Ans"
              className={`${SCI_BTN} text-[10.5px] font-bold text-[#353941]`}
            >
              Ans
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive} compact>Arc sen</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('SIN')}
              data-pressed={pressedKey === 'SIN'}
              aria-label="Seno"
              className={`${SCI_BTN} text-[11px] font-bold text-[#353941]`}
            >
              sen
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive} compact>Arc cos</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('COS')}
              data-pressed={pressedKey === 'COS'}
              aria-label="Coseno"
              className={`${SCI_BTN} text-[11px] font-bold text-[#353941]`}
            >
              cos
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive} compact>Arc tan</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('TAN')}
              data-pressed={pressedKey === 'TAN'}
              aria-label="Tangente"
              className={`${SCI_BTN} text-[11px] font-bold text-[#353941]`}
            >
              tan
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive} compact>=</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('LPAREN')}
              data-pressed={pressedKey === 'LPAREN'}
              aria-label="Abrir paréntesis"
              className={`${SCI_BTN} text-[13.5px] font-bold text-[#353941]`}
            >
              (
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive} compact>,</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('RPAREN')}
              data-pressed={pressedKey === 'RPAREN'}
              aria-label="Cerrar paréntesis"
              className={`${SCI_BTN} text-[13.5px] font-bold text-[#353941]`}
            >
              )
            </button>
          </div>
        </div>
      </div>

      {/* MAIN NUMERIC & ARITHMETIC GRID (4 rows × 5 columns) */}
      <div className="flex flex-col gap-[2px] px-0.5 shrink-0">
        {/* Num Row 1: 7(π) | 8(e) | 9(i) | DEL(INS) | AC(OFF) */}
        <div className="grid grid-cols-5 gap-x-1.5">
          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}>π</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('7')}
              data-pressed={pressedKey === '7'}
              aria-label="7"
              className={`${NUM_BTN} text-[17px] font-bold`}
            >
              7
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}><span className="italic font-serif">e</span></ShiftTag>
            <button
              type="button"
              onClick={() => onKey('8')}
              data-pressed={pressedKey === '8'}
              aria-label="8"
              className={`${NUM_BTN} text-[17px] font-bold`}
            >
              8
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}><span className="italic font-serif">i</span></ShiftTag>
            <button
              type="button"
              onClick={() => onKey('9')}
              data-pressed={pressedKey === '9'}
              aria-label="9"
              className={`${NUM_BTN} text-[17px] font-bold`}
            >
              9
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}>INS</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('DEL')}
              data-pressed={pressedKey === 'DEL'}
              aria-label="Borrar"
              className={NUM_BTN}
            >
              <BackspaceGlyph />
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}>OFF</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('AC')}
              data-pressed={pressedKey === 'AC'}
              aria-label="Borrar todo AC"
              className={`${NUM_BTN} text-[13.5px] font-extrabold`}
            >
              AC
            </button>
          </div>
        </div>

        {/* Num Row 2: 4(A) | 5(B) | 6(C) | × | ÷ (÷R) */}
        <div className="grid grid-cols-5 gap-x-1.5">
          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}>A</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('4')}
              data-pressed={pressedKey === '4'}
              aria-label="4"
              className={`${NUM_BTN} text-[17px] font-bold`}
            >
              4
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}>B</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('5')}
              data-pressed={pressedKey === '5'}
              aria-label="5"
              className={`${NUM_BTN} text-[17px] font-bold`}
            >
              5
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}>C</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('6')}
              data-pressed={pressedKey === '6'}
              aria-label="6"
              className={`${NUM_BTN} text-[17px] font-bold`}
            >
              6
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive} />
            <button
              type="button"
              onClick={() => onKey('MUL')}
              data-pressed={pressedKey === 'MUL'}
              aria-label="Multiplicar"
              className={`${NUM_BTN} text-[20px] font-semibold`}
            >
              ×
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}>÷R</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('DIV')}
              data-pressed={pressedKey === 'DIV'}
              aria-label="Dividir"
              className={`${NUM_BTN} text-[20px] font-semibold`}
            >
              ÷
            </button>
          </div>
        </div>

        {/* Num Row 3: 1(D) | 2(E) | 3(F) | +(° ' ") | −((−)) */}
        <div className="grid grid-cols-5 gap-x-1.5">
          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}>D</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('1')}
              data-pressed={pressedKey === '1'}
              aria-label="1"
              className={`${NUM_BTN} text-[17px] font-bold`}
            >
              1
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}>E</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('2')}
              data-pressed={pressedKey === '2'}
              aria-label="2"
              className={`${NUM_BTN} text-[17px] font-bold`}
            >
              2
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}>F</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('3')}
              data-pressed={pressedKey === '3'}
              aria-label="3"
              className={`${NUM_BTN} text-[17px] font-bold`}
            >
              3
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}>° &apos; &quot;</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('ADD')}
              data-pressed={pressedKey === 'ADD'}
              aria-label="Sumar"
              className={`${NUM_BTN} text-[20px] font-semibold`}
            >
              +
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}>(−)</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('SUB')}
              data-pressed={pressedKey === 'SUB'}
              aria-label="Restar"
              className={`${NUM_BTN} text-[20px] font-semibold`}
            >
              −
            </button>
          </div>
        </div>

        {/* Num Row 4: 0(x) | .(y) | ×10■(z) | FORMAT | EXE(≈) */}
        <div className="grid grid-cols-5 gap-x-1.5">
          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}><span className="italic font-serif">x</span></ShiftTag>
            <button
              type="button"
              onClick={() => onKey('0')}
              data-pressed={pressedKey === '0'}
              aria-label="0"
              className={`${NUM_BTN} text-[17px] font-bold`}
            >
              0
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}><span className="italic font-serif">y</span></ShiftTag>
            <button
              type="button"
              onClick={() => onKey('DOT')}
              data-pressed={pressedKey === 'DOT'}
              aria-label="Punto decimal"
              className={`${NUM_BTN} text-[21px] font-extrabold pb-1`}
            >
              .
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}><span className="italic font-serif">z</span></ShiftTag>
            <button
              type="button"
              onClick={() => onKey('EXP10')}
              data-pressed={pressedKey === 'EXP10'}
              aria-label="Notación científica por 10 elevado a"
              className={NUM_BTN}
            >
              <span className="inline-flex items-start leading-none font-bold text-[12px] tracking-tighter">
                <span className="mt-[2px]">×10</span>
                <span className="w-[4.5px] h-[4.5px] bg-[#353941] ml-[1px]" />
              </span>
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive} />
            <button
              type="button"
              onClick={() => onKey('FORMAT')}
              data-pressed={pressedKey === 'FORMAT'}
              aria-label="Formato de resultado"
              className={NUM_BTN}
            >
              <FormatGlyph />
            </button>
          </div>

          <div className="flex flex-col items-center">
            <ShiftTag active={shiftActive}>≈</ShiftTag>
            <button
              type="button"
              onClick={() => onKey('EXE')}
              data-pressed={pressedKey === 'EXE'}
              aria-label="Ejecutar cálculo EXE"
              className={`${NUM_BTN} text-[13px] font-extrabold tracking-tight`}
            >
              EXE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
