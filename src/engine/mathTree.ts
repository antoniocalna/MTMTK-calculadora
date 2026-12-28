export type SlotName = 'num' | 'den' | 'whole' | 'body' | 'idx' | 'base' | 'exp' | 'arg';

export type MathNode =
  | { type: 'text'; value: string }
  | { type: 'frac'; num: MathNode[]; den: MathNode[] }
  | { type: 'mixed'; whole: MathNode[]; num: MathNode[]; den: MathNode[] }
  | { type: 'sqrt'; body: MathNode[] }
  | { type: 'nroot'; idx: MathNode[]; body: MathNode[] }
  | { type: 'pow'; base: MathNode[]; exp: MathNode[] }
  | { type: 'logb'; base: MathNode[]; arg: MathNode[] }
  | { type: 'sci10'; exp: MathNode[] };

export interface SlotStep {
  index: number;
  slot: SlotName;
}

export interface MathCursor {
  path: SlotStep[];
  offset: number;
}

export interface MathDoc {
  nodes: MathNode[];
  cursor: MathCursor;
}

export function createEmptyDoc(): MathDoc {
  return { nodes: [], cursor: { path: [], offset: 0 } };
}

export function createDocFromText(expr: string): MathDoc {
  if (!expr) return createEmptyDoc();
  const nodes: MathNode[] = Array.from(expr).map((ch) => ({ type: 'text', value: ch }));
  return { nodes, cursor: { path: [], offset: nodes.length } };
}

export function getSlotOrder(node: MathNode): SlotName[] {
  switch (node.type) {
    case 'frac':
      return ['num', 'den'];
    case 'mixed':
      return ['whole', 'num', 'den'];
    case 'sqrt':
      return ['body'];
    case 'nroot':
      return ['idx', 'body'];
    case 'pow':
      return ['base', 'exp'];
    case 'logb':
      return ['base', 'arg'];
    case 'sci10':
      return ['exp'];
    case 'text':
      return [];
  }
}

export function getNodeSlot(node: MathNode, slot: SlotName): MathNode[] {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (node as any)[slot] as MathNode[];
}

function setNodeSlot(node: MathNode, slot: SlotName, children: MathNode[]): MathNode {
  return { ...node, [slot]: children };
}

function cloneNodes(nodes: MathNode[]): MathNode[] {
  return nodes.map((n) => {
    if (n.type === 'text') return { ...n };
    const copy = { ...n };
    for (const s of getSlotOrder(n)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (copy as any)[s] = cloneNodes(getNodeSlot(n, s));
    }
    return copy;
  });
}

function getListAtPath(root: MathNode[], path: SlotStep[]): MathNode[] {
  let list = root;
  for (const step of path) {
    const target = list[step.index];
    if (!target || target.type === 'text') return list;
    list = getNodeSlot(target, step.slot);
  }
  return list;
}

function updateListAtPath(
  root: MathNode[],
  path: SlotStep[],
  updater: (list: MathNode[]) => MathNode[]
): MathNode[] {
  if (path.length === 0) return updater([...root]);
  const [head, ...rest] = path;
  return root.map((node, idx) => {
    if (idx !== head.index || node.type === 'text') return node;
    const child = getNodeSlot(node, head.slot);
    const updatedChild = updateListAtPath(child, rest, updater);
    return setNodeSlot(node, head.slot, updatedChild);
  });
}

export function isDocEmpty(nodes: MathNode[]): boolean {
  return nodes.length === 0;
}

function isDigitOrDot(val: string): boolean {
  return /^[0-9.]$/.test(val);
}

function isAtomText(val: string): boolean {
  return /^[0-9.πeixyzA-F]$/.test(val) || val === 'Ans' || val === 'PreAns';
}

/**
 * Extracts the immediately preceding operand atoms (number literal, single variable,
 * parenthesized group, or structured node) to auto-fill numerator or power base.
 */
function extractPrecedingOperand(list: MathNode[], offset: number): { startIdx: number; extracted: MathNode[] } {
  if (offset <= 0) return { startIdx: offset, extracted: [] };
  const prev = list[offset - 1];

  // If previous node is a structured node (like a fraction or sqrt), lift it
  if (prev.type !== 'text') {
    return { startIdx: offset - 1, extracted: [prev] };
  }

  // If previous is ')', walk back to matching '('
  if (prev.value === ')') {
    let depth = 0;
    for (let i = offset - 1; i >= 0; i--) {
      const n = list[i];
      if (n.type === 'text') {
        if (n.value === ')') depth++;
        else if (n.value === '(' || n.value.endsWith('(')) {
          depth--;
          if (depth === 0) {
            return { startIdx: i, extracted: list.slice(i, offset) };
          }
        }
      }
    }
  }

  // If previous is a digit or dot, gather contiguous number literal
  if (isDigitOrDot(prev.value)) {
    let i = offset - 1;
    while (i > 0 && list[i - 1].type === 'text' && isDigitOrDot((list[i - 1] as { type: 'text'; value: string }).value)) {
      i--;
    }
    return { startIdx: i, extracted: list.slice(i, offset) };
  }

  // Single variable / constant / Ans
  if (isAtomText(prev.value)) {
    return { startIdx: offset - 1, extracted: [prev] };
  }

  return { startIdx: offset, extracted: [] };
}

export function insertTextToken(doc: MathDoc, value: string): MathDoc {
  const { path, offset } = doc.cursor;
  const nodes = updateListAtPath(doc.nodes, path, (list) => {
    const safe = Math.max(0, Math.min(offset, list.length));
    return [...list.slice(0, safe), { type: 'text', value }, ...list.slice(safe)];
  });
  return {
    nodes,
    cursor: { path, offset: offset + 1 },
  };
}

export function insertFraction(doc: MathDoc): MathDoc {
  const { path, offset } = doc.cursor;
  const currentList = getListAtPath(doc.nodes, path);
  const { startIdx, extracted } = extractPrecedingOperand(currentList, offset);

  const fracNode: MathNode = {
    type: 'frac',
    num: cloneNodes(extracted),
    den: [],
  };

  const nodes = updateListAtPath(doc.nodes, path, (list) => [
    ...list.slice(0, startIdx),
    fracNode,
    ...list.slice(offset),
  ]);

  const targetSlot: SlotName = extracted.length > 0 ? 'den' : 'num';
  return {
    nodes,
    cursor: {
      path: [...path, { index: startIdx, slot: targetSlot }],
      offset: 0,
    },
  };
}

export function insertMixedFraction(doc: MathDoc): MathDoc {
  const { path, offset } = doc.cursor;
  const currentList = getListAtPath(doc.nodes, path);
  const { startIdx, extracted } = extractPrecedingOperand(currentList, offset);

  const mixedNode: MathNode = {
    type: 'mixed',
    whole: cloneNodes(extracted),
    num: [],
    den: [],
  };

  const nodes = updateListAtPath(doc.nodes, path, (list) => [
    ...list.slice(0, startIdx),
    mixedNode,
    ...list.slice(offset),
  ]);

  const targetSlot: SlotName = extracted.length > 0 ? 'num' : 'whole';
  return {
    nodes,
    cursor: {
      path: [...path, { index: startIdx, slot: targetSlot }],
      offset: 0,
    },
  };
}

export function insertPower(doc: MathDoc, presetExp?: string[]): MathDoc {
  const { path, offset } = doc.cursor;
  const currentList = getListAtPath(doc.nodes, path);
  const { startIdx, extracted } = extractPrecedingOperand(currentList, offset);

  const expNodes: MathNode[] = presetExp
    ? presetExp.map((v) => ({ type: 'text', value: v }))
    : [];

  const powNode: MathNode = {
    type: 'pow',
    base: cloneNodes(extracted),
    exp: expNodes,
  };

  const nodes = updateListAtPath(doc.nodes, path, (list) => [
    ...list.slice(0, startIdx),
    powNode,
    ...list.slice(offset),
  ]);

  if (extracted.length === 0) {
    return {
      nodes,
      cursor: {
        path: [...path, { index: startIdx, slot: 'base' }],
        offset: 0,
      },
    };
  }

  if (presetExp) {
    return {
      nodes,
      cursor: {
        path,
        offset: startIdx + 1,
      },
    };
  }

  return {
    nodes,
    cursor: {
      path: [...path, { index: startIdx, slot: 'exp' }],
      offset: 0,
    },
  };
}

export function insertSqrt(doc: MathDoc): MathDoc {
  const { path, offset } = doc.cursor;
  const sqrtNode: MathNode = { type: 'sqrt', body: [] };
  const nodes = updateListAtPath(doc.nodes, path, (list) => {
    const safe = Math.max(0, Math.min(offset, list.length));
    return [...list.slice(0, safe), sqrtNode, ...list.slice(safe)];
  });
  return {
    nodes,
    cursor: {
      path: [...path, { index: offset, slot: 'body' }],
      offset: 0,
    },
  };
}

export function insertNRoot(doc: MathDoc): MathDoc {
  const { path, offset } = doc.cursor;
  const nrootNode: MathNode = { type: 'nroot', idx: [], body: [] };
  const nodes = updateListAtPath(doc.nodes, path, (list) => {
    const safe = Math.max(0, Math.min(offset, list.length));
    return [...list.slice(0, safe), nrootNode, ...list.slice(safe)];
  });
  return {
    nodes,
    cursor: {
      path: [...path, { index: offset, slot: 'idx' }],
      offset: 0,
    },
  };
}

export function insertLogBase(doc: MathDoc): MathDoc {
  const { path, offset } = doc.cursor;
  const logNode: MathNode = { type: 'logb', base: [], arg: [] };
  const nodes = updateListAtPath(doc.nodes, path, (list) => {
    const safe = Math.max(0, Math.min(offset, list.length));
    return [...list.slice(0, safe), logNode, ...list.slice(safe)];
  });
  return {
    nodes,
    cursor: {
      path: [...path, { index: offset, slot: 'base' }],
      offset: 0,
    },
  };
}

export function insertSci10(doc: MathDoc): MathDoc {
  const { path, offset } = doc.cursor;
  const sciNode: MathNode = { type: 'sci10', exp: [] };
  const nodes = updateListAtPath(doc.nodes, path, (list) => {
    const safe = Math.max(0, Math.min(offset, list.length));
    return [...list.slice(0, safe), sciNode, ...list.slice(safe)];
  });
  return {
    nodes,
    cursor: {
      path: [...path, { index: offset, slot: 'exp' }],
      offset: 0,
    },
  };
}

export function moveCursorHorizontal(doc: MathDoc, dir: 'LEFT' | 'RIGHT'): MathDoc {
  const { path, offset } = doc.cursor;
  const list = getListAtPath(doc.nodes, path);

  if (dir === 'RIGHT') {
    if (offset < list.length) {
      const nextNode = list[offset];
      if (nextNode.type !== 'text') {
        const slots = getSlotOrder(nextNode);
        return {
          ...doc,
          cursor: {
            path: [...path, { index: offset, slot: slots[0] }],
            offset: 0,
          },
        };
      }
      return { ...doc, cursor: { path, offset: offset + 1 } };
    }
    // At end of current slot: advance to next sibling slot or exit parent
    if (path.length === 0) return doc;
    const parentPath = path.slice(0, -1);
    const lastStep = path[path.length - 1];
    const parentList = getListAtPath(doc.nodes, parentPath);
    const parentNode = parentList[lastStep.index];
    const slots = getSlotOrder(parentNode);
    const curSlotIdx = slots.indexOf(lastStep.slot);
    if (curSlotIdx >= 0 && curSlotIdx < slots.length - 1) {
      return {
        ...doc,
        cursor: {
          path: [...parentPath, { index: lastStep.index, slot: slots[curSlotIdx + 1] }],
          offset: 0,
        },
      };
    }
    return {
      ...doc,
      cursor: {
        path: parentPath,
        offset: lastStep.index + 1,
      },
    };
  }

  // dir === 'LEFT'
  if (offset > 0) {
    const prevNode = list[offset - 1];
    if (prevNode.type !== 'text') {
      const slots = getSlotOrder(prevNode);
      const lastSlot = slots[slots.length - 1];
      const slotList = getNodeSlot(prevNode, lastSlot);
      return {
        ...doc,
        cursor: {
          path: [...path, { index: offset - 1, slot: lastSlot }],
          offset: slotList.length,
        },
      };
    }
    return { ...doc, cursor: { path, offset: offset - 1 } };
  }

  // At start of current slot: move to previous sibling slot or exit before parent
  if (path.length === 0) return doc;
  const parentPath = path.slice(0, -1);
  const lastStep = path[path.length - 1];
  const parentList = getListAtPath(doc.nodes, parentPath);
  const parentNode = parentList[lastStep.index];
  const slots = getSlotOrder(parentNode);
  const curSlotIdx = slots.indexOf(lastStep.slot);
  if (curSlotIdx > 0) {
    const prevSlot = slots[curSlotIdx - 1];
    const prevSlotList = getNodeSlot(parentNode, prevSlot);
    return {
      ...doc,
      cursor: {
        path: [...parentPath, { index: lastStep.index, slot: prevSlot }],
        offset: prevSlotList.length,
      },
    };
  }
  return {
    ...doc,
    cursor: {
      path: parentPath,
      offset: lastStep.index,
    },
  };
}

/**
 * Vertical cursor movement inside 2D templates (numerator <-> denominator, base <-> exponent, log base <-> arg).
 * Returns null if cursor is not in a vertically navigable template (so caller can browse history).
 */
export function moveCursorVertical(doc: MathDoc, dir: 'UP' | 'DOWN'): MathDoc | null {
  const { path } = doc.cursor;
  for (let depth = path.length - 1; depth >= 0; depth--) {
    const step = path[depth];
    const parentPath = path.slice(0, depth);
    const parentList = getListAtPath(doc.nodes, parentPath);
    const node = parentList[step.index];
    if (!node || node.type === 'text') continue;

    if ((node.type === 'frac' || node.type === 'mixed') && step.slot === 'num' && dir === 'DOWN') {
      const den = getNodeSlot(node, 'den');
      return {
        ...doc,
        cursor: { path: [...parentPath, { index: step.index, slot: 'den' }], offset: den.length },
      };
    }
    if ((node.type === 'frac' || node.type === 'mixed') && step.slot === 'den' && dir === 'UP') {
      const num = getNodeSlot(node, 'num');
      return {
        ...doc,
        cursor: { path: [...parentPath, { index: step.index, slot: 'num' }], offset: num.length },
      };
    }
    if (node.type === 'pow' && step.slot === 'base' && dir === 'UP') {
      const exp = getNodeSlot(node, 'exp');
      return {
        ...doc,
        cursor: { path: [...parentPath, { index: step.index, slot: 'exp' }], offset: exp.length },
      };
    }
    if (node.type === 'pow' && step.slot === 'exp' && dir === 'DOWN') {
      const base = getNodeSlot(node, 'base');
      return {
        ...doc,
        cursor: { path: [...parentPath, { index: step.index, slot: 'base' }], offset: base.length },
      };
    }
    if (node.type === 'logb' && step.slot === 'arg' && dir === 'DOWN') {
      const base = getNodeSlot(node, 'base');
      return {
        ...doc,
        cursor: { path: [...parentPath, { index: step.index, slot: 'base' }], offset: base.length },
      };
    }
    if (node.type === 'logb' && step.slot === 'base' && dir === 'UP') {
      const arg = getNodeSlot(node, 'arg');
      return {
        ...doc,
        cursor: { path: [...parentPath, { index: step.index, slot: 'arg' }], offset: arg.length },
      };
    }
  }
  return null;
}

export function deleteBeforeCursor(doc: MathDoc): MathDoc {
  const { path, offset } = doc.cursor;
  const list = getListAtPath(doc.nodes, path);

  if (offset > 0) {
    const prev = list[offset - 1];
    if (prev.type === 'text') {
      const nodes = updateListAtPath(doc.nodes, path, (l) => [
        ...l.slice(0, offset - 1),
        ...l.slice(offset),
      ]);
      return { nodes, cursor: { path, offset: offset - 1 } };
    }
    // Structured node: if completely empty, delete it; else step into its last slot
    const slots = getSlotOrder(prev);
    const allEmpty = slots.every((s) => getNodeSlot(prev, s).length === 0);
    if (allEmpty) {
      const nodes = updateListAtPath(doc.nodes, path, (l) => [
        ...l.slice(0, offset - 1),
        ...l.slice(offset),
      ]);
      return { nodes, cursor: { path, offset: offset - 1 } };
    }
    const lastSlot = slots[slots.length - 1];
    const lastSlotList = getNodeSlot(prev, lastSlot);
    return {
      ...doc,
      cursor: {
        path: [...path, { index: offset - 1, slot: lastSlot }],
        offset: lastSlotList.length,
      },
    };
  }

  // offset === 0 inside a structured slot: unwrap or step back
  if (path.length === 0) return doc;
  const parentPath = path.slice(0, -1);
  const lastStep = path[path.length - 1];
  const parentList = getListAtPath(doc.nodes, parentPath);
  const parentNode = parentList[lastStep.index];
  const slots = getSlotOrder(parentNode);
  const curSlotIdx = slots.indexOf(lastStep.slot);

  // If in first slot, unwrap this structured node back into parent list
  if (curSlotIdx === 0) {
    const preserved = cloneNodes(getNodeSlot(parentNode, slots[0]));
    const nodes = updateListAtPath(doc.nodes, parentPath, (l) => [
      ...l.slice(0, lastStep.index),
      ...preserved,
      ...l.slice(lastStep.index + 1),
    ]);
    return {
      nodes,
      cursor: {
        path: parentPath,
        offset: lastStep.index + preserved.length,
      },
    };
  }

  // If in second/third slot and empty, unwrap first slot back to parent
  const curSlotList = getNodeSlot(parentNode, lastStep.slot);
  if (curSlotList.length === 0 && curSlotIdx === 1) {
    const firstContent = cloneNodes(getNodeSlot(parentNode, slots[0]));
    const nodes = updateListAtPath(doc.nodes, parentPath, (l) => [
      ...l.slice(0, lastStep.index),
      ...firstContent,
      ...l.slice(lastStep.index + 1),
    ]);
    return {
      nodes,
      cursor: {
        path: parentPath,
        offset: lastStep.index + firstContent.length,
      },
    };
  }

  // Otherwise jump to end of previous slot
  const prevSlot = slots[curSlotIdx - 1];
  const prevSlotList = getNodeSlot(parentNode, prevSlot);
  return {
    ...doc,
    cursor: {
      path: [...parentPath, { index: lastStep.index, slot: prevSlot }],
      offset: prevSlotList.length,
    },
  };
}

export function treeToEvalString(nodes: MathNode[]): string {
  let out = '';
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    switch (n.type) {
      case 'text':
        out += n.value;
        break;
      case 'frac': {
        const num = treeToEvalString(n.num);
        const den = treeToEvalString(n.den);
        if (!num || !den) throw new Error('SYNTAX');
        out += `((${num})/(${den}))`;
        break;
      }
      case 'mixed': {
        const w = treeToEvalString(n.whole);
        const num = treeToEvalString(n.num);
        const den = treeToEvalString(n.den);
        if (!w || !num || !den) throw new Error('SYNTAX');
        out += `((${w})+((${num})/(${den})))`;
        break;
      }
      case 'sqrt': {
        const body = treeToEvalString(n.body);
        if (!body) throw new Error('SYNTAX');
        out += `sqrt(${body})`;
        break;
      }
      case 'nroot': {
        const idx = treeToEvalString(n.idx);
        const body = treeToEvalString(n.body);
        if (!idx || !body) throw new Error('SYNTAX');
        out += `nroot((${idx}),(${body}))`;
        break;
      }
      case 'pow': {
        const base = treeToEvalString(n.base);
        const exp = treeToEvalString(n.exp);
        if (!base || !exp) throw new Error('SYNTAX');
        out += `((${base})^(${exp}))`;
        break;
      }
      case 'logb': {
        const base = treeToEvalString(n.base);
        const arg = treeToEvalString(n.arg);
        if (!base || !arg) throw new Error('SYNTAX');
        out += `logb((${base}),(${arg}))`;
        break;
      }
      case 'sci10': {
        const exp = treeToEvalString(n.exp);
        if (!exp) throw new Error('SYNTAX');
        const prevChar = out[out.length - 1];
        const needsMul = prevChar && /[0-9.)πeA-Fxyz]/.test(prevChar);
        out += `${needsMul ? '*' : ''}(10^(${exp}))`;
        break;
      }
    }
  }
  return out;
}

export function treeToDisplayString(nodes: MathNode[]): string {
  let out = '';
  for (const n of nodes) {
    switch (n.type) {
      case 'text':
        out += n.value;
        break;
      case 'frac':
        out += `(${treeToDisplayString(n.num)})/(${treeToDisplayString(n.den)})`;
        break;
      case 'mixed':
        out += `${treeToDisplayString(n.whole)} ${treeToDisplayString(n.num)}/${treeToDisplayString(n.den)}`;
        break;
      case 'sqrt':
        out += `√(${treeToDisplayString(n.body)})`;
        break;
      case 'nroot':
        out += `${treeToDisplayString(n.idx)}√(${treeToDisplayString(n.body)})`;
        break;
      case 'pow':
        out += `${treeToDisplayString(n.base)}^(${treeToDisplayString(n.exp)})`;
        break;
      case 'logb':
        out += `log_${treeToDisplayString(n.base)}(${treeToDisplayString(n.arg)})`;
        break;
      case 'sci10':
        out += `×10^(${treeToDisplayString(n.exp)})`;
        break;
    }
  }
  return out;
}

export function pathsEqual(a: SlotStep[], b: SlotStep[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].index !== b[i].index || a[i].slot !== b[i].slot) return false;
  }
  return true;
}
