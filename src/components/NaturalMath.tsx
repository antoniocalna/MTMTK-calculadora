import React from 'react';
import { MathCursor, MathNode, SlotStep, pathsEqual } from '../engine/mathTree';

interface NaturalResultProps {
  text: string;
}

/**
 * Renders exact symbolic calculator results (stacked fractions, radicals, mixed fractions,
 * scientific exponents ×10^n) in authentic Natural Textbook Display format.
 */
export const NaturalResult: React.FC<NaturalResultProps> = ({ text }) => {
  // Handle ×10^exp notation
  const sciMatch = text.match(/^(.+?)×10\^(-?\d+)$/);
  if (sciMatch) {
    return (
      <span className="inline-flex items-baseline font-lcd font-semibold tracking-tight">
        <span>{sciMatch[1]}</span>
        <span className="mx-0.5 text-[0.78em]">×10</span>
        <sup className="text-[0.65em] leading-none -top-[0.45em] relative">{sciMatch[2]}</sup>
      </span>
    );
  }

  // Handle mixed fraction: "-2 3/4" or "2 1/3"
  const mixedMatch = text.match(/^(-?\d+)\s+(\d+)\/(\d+)$/);
  if (mixedMatch) {
    return (
      <span className="inline-flex items-center font-lcd font-semibold leading-none">
        <span className="mr-1">{mixedMatch[1]}</span>
        <span className="inline-flex flex-col items-center text-[0.66em] leading-[1.05]">
          <span className="px-0.5 border-b-[1.5px] border-current">{mixedMatch[2]}</span>
          <span className="px-0.5 pt-[1px]">{mixedMatch[3]}</span>
        </span>
      </span>
    );
  }

  // Handle simple or radical/pi fraction: "-√3/2", "2π/3", "5/6"
  const fracMatch = text.match(/^(-?)([^/\s]+)\/([^/\s]+)$/);
  if (fracMatch) {
    return (
      <span className="inline-flex items-center font-lcd font-semibold leading-none">
        {fracMatch[1] && <span className="mr-0.5">−</span>}
        <span className="inline-flex flex-col items-center text-[0.7em] leading-[1.08]">
          <span className="px-1 border-b-[1.5px] border-current">
            {renderRadicalInline(fracMatch[2])}
          </span>
          <span className="px-1 pt-[1px]">{fracMatch[3]}</span>
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-baseline font-lcd font-semibold tracking-tight">
      {renderRadicalInline(text)}
    </span>
  );
};

function renderRadicalInline(part: string): React.ReactNode {
  const radMatch = part.match(/^(-?\d*)√(\d+)$/);
  if (radMatch) {
    return (
      <span className="inline-flex items-baseline">
        {radMatch[1] && <span>{radMatch[1]}</span>}
        <span className="inline-flex items-center">
          <span className="text-[1.02em] leading-none mr-[1px]">√</span>
          <span className="border-t-[1.5px] border-current px-[1.5px] leading-[1.05]">
            {radMatch[2]}
          </span>
        </span>
      </span>
    );
  }
  return part;
}

// ---------- Interactive 2D Natural Math Input Tree Renderer ----------

interface NaturalTreeInputProps {
  nodes: MathNode[];
  cursor: MathCursor;
  onSelectCursor: (cursor: MathCursor) => void;
}

export const NaturalTreeInput: React.FC<NaturalTreeInputProps> = ({
  nodes,
  cursor,
  onSelectCursor,
}) => {
  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onSelectCursor({ path: [], offset: nodes.length });
        }
      }}
      className="w-full font-lcd text-[14.5px] leading-[1.2] font-semibold text-[#141d18] flex flex-wrap items-center gap-y-1 min-h-[30px] cursor-text"
    >
      <NodeListView
        nodes={nodes}
        path={[]}
        cursor={cursor}
        onSelectCursor={onSelectCursor}
        isRoot={true}
      />
    </div>
  );
};

interface NodeListViewProps {
  nodes: MathNode[];
  path: SlotStep[];
  cursor: MathCursor;
  onSelectCursor: (cursor: MathCursor) => void;
  isRoot?: boolean;
  compact?: boolean;
}

const CursorBar: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <span
    className={`lcd-cursor inline-block w-[1.8px] bg-[#141d18] align-middle mx-[0.5px] ${
      compact ? 'h-[11px]' : 'h-[15px]'
    }`}
    aria-hidden="true"
  />
);

const NodeListView: React.FC<NodeListViewProps> = ({
  nodes,
  path,
  cursor,
  onSelectCursor,
  isRoot = false,
  compact = false,
}) => {
  const isActiveSlot = pathsEqual(path, cursor.path);

  // Empty placeholder box inside structured templates (authentic LCD dotted/outlined box)
  if (nodes.length === 0) {
    if (isRoot) {
      return isActiveSlot ? <CursorBar /> : null;
    }
    return (
      <span
        onClick={(e) => {
          e.stopPropagation();
          onSelectCursor({ path, offset: 0 });
        }}
        className={`inline-flex items-center justify-center min-w-[10px] rounded-[1px] px-[1px] ${
          compact ? 'h-[11px]' : 'h-[13px]'
        } ${
          isActiveSlot
            ? 'bg-[#141d18]/18 border border-[#141d18]'
            : 'border border-dashed border-[#141d18]/65'
        }`}
      >
        {isActiveSlot && <CursorBar compact={true} />}
      </span>
    );
  }

  return (
    <span
      onClick={(e) => {
        e.stopPropagation();
        onSelectCursor({ path, offset: nodes.length });
      }}
      className="inline-flex items-center flex-wrap"
    >
      {isActiveSlot && cursor.offset === 0 && <CursorBar compact={compact} />}
      {nodes.map((node, idx) => (
        <React.Fragment key={idx}>
          <NodeView
            node={node}
            index={idx}
            parentPath={path}
            cursor={cursor}
            onSelectCursor={onSelectCursor}
            compact={compact}
          />
          {isActiveSlot && cursor.offset === idx + 1 && <CursorBar compact={compact} />}
        </React.Fragment>
      ))}
    </span>
  );
};

interface NodeViewProps {
  node: MathNode;
  index: number;
  parentPath: SlotStep[];
  cursor: MathCursor;
  onSelectCursor: (cursor: MathCursor) => void;
  compact?: boolean;
}

const NodeView: React.FC<NodeViewProps> = ({
  node,
  index,
  parentPath,
  cursor,
  onSelectCursor,
  compact,
}) => {
  if (node.type === 'text') {
    return (
      <span
        onClick={(e) => {
          e.stopPropagation();
          onSelectCursor({ path: parentPath, offset: index + 1 });
        }}
        className="whitespace-pre"
      >
        {prettifyToken(node.value)}
      </span>
    );
  }

  if (node.type === 'frac') {
    return (
      <span className="inline-flex flex-col items-center justify-center align-middle mx-[2px] text-[0.82em] leading-none">
        <span className="px-[3px] pb-[1.5px] flex items-center justify-center">
          <NodeListView
            nodes={node.num}
            path={[...parentPath, { index, slot: 'num' }]}
            cursor={cursor}
            onSelectCursor={onSelectCursor}
            compact={true}
          />
        </span>
        <span className="w-full min-w-[14px] h-[1.5px] bg-[#141d18]" />
        <span className="px-[3px] pt-[1.5px] flex items-center justify-center">
          <NodeListView
            nodes={node.den}
            path={[...parentPath, { index, slot: 'den' }]}
            cursor={cursor}
            onSelectCursor={onSelectCursor}
            compact={true}
          />
        </span>
      </span>
    );
  }

  if (node.type === 'mixed') {
    return (
      <span className="inline-flex items-center align-middle mx-[2px]">
        <span className="mr-[2px]">
          <NodeListView
            nodes={node.whole}
            path={[...parentPath, { index, slot: 'whole' }]}
            cursor={cursor}
            onSelectCursor={onSelectCursor}
            compact={compact}
          />
        </span>
        <span className="inline-flex flex-col items-center justify-center text-[0.78em] leading-none">
          <span className="px-[2px] pb-[1.5px]">
            <NodeListView
              nodes={node.num}
              path={[...parentPath, { index, slot: 'num' }]}
              cursor={cursor}
              onSelectCursor={onSelectCursor}
              compact={true}
            />
          </span>
          <span className="w-full min-w-[12px] h-[1.5px] bg-[#141d18]" />
          <span className="px-[2px] pt-[1.5px]">
            <NodeListView
              nodes={node.den}
              path={[...parentPath, { index, slot: 'den' }]}
              cursor={cursor}
              onSelectCursor={onSelectCursor}
              compact={true}
            />
          </span>
        </span>
      </span>
    );
  }

  if (node.type === 'pow') {
    return (
      <span className="inline-flex items-start align-middle mx-[1px]">
        <span className="inline-flex items-center self-end">
          <NodeListView
            nodes={node.base}
            path={[...parentPath, { index, slot: 'base' }]}
            cursor={cursor}
            onSelectCursor={onSelectCursor}
            compact={compact}
          />
        </span>
        <span className="inline-flex items-center text-[0.72em] leading-none -mt-[3px] ml-[0.5px] mb-[6px]">
          <NodeListView
            nodes={node.exp}
            path={[...parentPath, { index, slot: 'exp' }]}
            cursor={cursor}
            onSelectCursor={onSelectCursor}
            compact={true}
          />
        </span>
      </span>
    );
  }

  if (node.type === 'sqrt') {
    return (
      <span className="inline-flex items-stretch align-middle mx-[1.5px]">
        <svg
          viewBox="0 0 10 18"
          className="w-[9px] h-auto self-stretch shrink-0 text-[#141d18]"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0.5 11 L3 10 L5 17 L9.5 1 L10 1"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="inline-flex items-center border-t-[1.5px] border-[#141d18] pl-[1.5px] pr-[3px] pt-[1.5px] -ml-[0.5px]">
          <NodeListView
            nodes={node.body}
            path={[...parentPath, { index, slot: 'body' }]}
            cursor={cursor}
            onSelectCursor={onSelectCursor}
            compact={compact}
          />
        </span>
      </span>
    );
  }

  if (node.type === 'nroot') {
    return (
      <span className="inline-flex items-stretch align-middle mx-[1.5px]">
        <span className="inline-flex items-start text-[0.65em] leading-none -mr-[3px] mt-[0px] z-10">
          <NodeListView
            nodes={node.idx}
            path={[...parentPath, { index, slot: 'idx' }]}
            cursor={cursor}
            onSelectCursor={onSelectCursor}
            compact={true}
          />
        </span>
        <svg
          viewBox="0 0 10 18"
          className="w-[9px] h-auto self-stretch shrink-0 text-[#141d18]"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0.5 11 L3 10 L5 17 L9.5 1 L10 1"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="inline-flex items-center border-t-[1.5px] border-[#141d18] pl-[1.5px] pr-[3px] pt-[1.5px] -ml-[0.5px]">
          <NodeListView
            nodes={node.body}
            path={[...parentPath, { index, slot: 'body' }]}
            cursor={cursor}
            onSelectCursor={onSelectCursor}
            compact={compact}
          />
        </span>
      </span>
    );
  }

  if (node.type === 'logb') {
    return (
      <span className="inline-flex items-baseline align-middle mx-[1px]">
        <span>log</span>
        <span className="inline-flex items-center text-[0.68em] leading-none translate-y-[3px] mx-[1px]">
          <NodeListView
            nodes={node.base}
            path={[...parentPath, { index, slot: 'base' }]}
            cursor={cursor}
            onSelectCursor={onSelectCursor}
            compact={true}
          />
        </span>
        <span>(</span>
        <span className="inline-flex items-center">
          <NodeListView
            nodes={node.arg}
            path={[...parentPath, { index, slot: 'arg' }]}
            cursor={cursor}
            onSelectCursor={onSelectCursor}
            compact={compact}
          />
        </span>
        <span>)</span>
      </span>
    );
  }

  if (node.type === 'sci10') {
    return (
      <span className="inline-flex items-start align-middle mx-[1px]">
        <span className="self-end text-[0.88em]">×10</span>
        <span className="inline-flex items-center text-[0.72em] leading-none -mt-[3px] ml-[0.5px] mb-[6px]">
          <NodeListView
            nodes={node.exp}
            path={[...parentPath, { index, slot: 'exp' }]}
            cursor={cursor}
            onSelectCursor={onSelectCursor}
            compact={true}
          />
        </span>
      </span>
    );
  }

  return null;
};

function prettifyToken(s: string): string {
  return s
    .replace(/^deriv\(/, 'd/dx(')
    .replace(/^integ\(/, '∫(')
    .replace(/^sum\(/, 'Σ(')
    .replace(/^prod\(/, '∏(')
    .replace(/^asin\(/, 'sen⁻¹(')
    .replace(/^acos\(/, 'cos⁻¹(')
    .replace(/^atan\(/, 'tan⁻¹(')
    .replace(/^asinh\(/, 'sinh⁻¹(')
    .replace(/^acosh\(/, 'cosh⁻¹(')
    .replace(/^atanh\(/, 'tanh⁻¹(')
    .replace(/^_NA$/, 'Nᴀ')
    .replace(/^_ec$/, 'e⁻')
    .replace(/^_me$/, 'mₑ')
    .replace(/^_kB$/, 'kʙ')
    .replace(/^_e0$/, 'ε₀')
    .replace(/^_c$/, 'c')
    .replace(/^_g$/, 'g₀')
    .replace(/^_G$/, 'G')
    .replace(/^_h$/, 'h')
    .replace(/^_R$/, 'R');
}
