import type { BlockNode, PageConfig } from '../schemas/page-config';
import { MAX_NESTING_DEPTH } from '../constants';
import { getComponentDefinition } from '../registry';

export function findBlock(
  blocks: BlockNode[],
  id: string
): { block: BlockNode; parent: BlockNode[]; index: number } | null {
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].id === id) return { block: blocks[i], parent: blocks, index: i };
    if (blocks[i].children) {
      const found = findBlock(blocks[i].children!, id);
      if (found) return found;
    }
  }
  return null;
}

export function findParentId(blocks: BlockNode[], target: BlockNode[]): string | undefined {
  if (blocks === target) return undefined;
  for (const b of blocks) {
    if (b.children === target) return b.id;
    if (b.children) {
      const id = findParentId(b.children, target);
      if (id !== undefined) return id;
    }
  }
  return undefined;
}

export function updateBlockInTree(
  blocks: BlockNode[],
  id: string,
  updater: (block: BlockNode) => BlockNode
): BlockNode[] {
  return blocks.map((block) => {
    if (block.id === id) return updater(block);
    if (block.children) {
      return { ...block, children: updateBlockInTree(block.children, id, updater) };
    }
    return block;
  });
}

export function removeBlockFromTree(blocks: BlockNode[], id: string): BlockNode[] {
  return blocks
    .filter((b) => b.id !== id)
    .map((b) =>
      b.children ? { ...b, children: removeBlockFromTree(b.children, id) } : b
    );
}

export function insertBlockAt(
  blocks: BlockNode[],
  block: BlockNode,
  index: number,
  parentId?: string
): BlockNode[] {
  if (!parentId) {
    const next = [...blocks];
    next.splice(index, 0, block);
    return next;
  }
  return blocks.map((b) => {
    if (b.id === parentId) {
      const children = [...(b.children || [])];
      children.splice(index, 0, block);
      return { ...b, children };
    }
    if (b.children) {
      return { ...b, children: insertBlockAt(b.children, block, index, parentId) };
    }
    return b;
  });
}

export function moveBlockInTree(
  blocks: BlockNode[],
  activeId: string,
  overId: string,
  position: 'before' | 'after' | 'inside' = 'after'
): BlockNode[] {
  const activeFound = findBlock(blocks, activeId);
  const overFound = findBlock(blocks, overId);
  if (!activeFound || !overFound) return blocks;

  const activeBlock = deepClone(activeFound.block);
  let tree = removeBlockFromTree(blocks, activeId);

  if (position === 'inside') {
    const overDef = getComponentDefinition(overFound.block.type);
    if (!overDef?.allowChildren) return blocks;
    const depth = getBlockDepth(tree, overId);
    if (depth >= MAX_NESTING_DEPTH) return blocks;
    tree = updateBlockInTree(tree, overId, (b) => ({
      ...b,
      children: [...(b.children || []), activeBlock],
    }));
    return tree;
  }

  const overIndex = overFound.index;
  const parentId = findParentId(tree, overFound.parent);
  const insertIndex = position === 'before' ? overIndex : overIndex + 1;
  return insertBlockAt(tree, activeBlock, insertIndex, parentId);
}

export function duplicateBlockInTree(blocks: BlockNode[], id: string, newId: string): BlockNode[] {
  const found = findBlock(blocks, id);
  if (!found) return blocks;
  const clone = cloneBlockWithNewIds(found.block, newId);
  return insertBlockAt(blocks, clone, found.index + 1, findParentId(blocks, found.parent));
}

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

function cloneBlockWithNewIds(block: BlockNode, newId: string): BlockNode {
  return {
    ...deepClone(block),
    id: newId,
    children: block.children?.map((c) => cloneBlockWithNewIds(c, randomId())),
  };
}

function randomId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getBlockDepth(blocks: BlockNode[], id: string, depth = 1): number {
  for (const b of blocks) {
    if (b.id === id) return depth;
    if (b.children) {
      const d = getBlockDepth(b.children, id, depth + 1);
      if (d) return d;
    }
  }
  return 0;
}

export function canNestInto(parentType: string, currentDepth: number): boolean {
  const def = getComponentDefinition(parentType as BlockNode['type']);
  return Boolean(def?.allowChildren) && currentDepth < MAX_NESTING_DEPTH;
}

export function getAllBlockIds(blocks: BlockNode[]): string[] {
  const ids: string[] = [];
  for (const b of blocks) {
    ids.push(b.id);
    if (b.children) ids.push(...getAllBlockIds(b.children));
  }
  return ids;
}

export function updatePageConfigBlocks(config: PageConfig, blocks: BlockNode[]): PageConfig {
  return { ...config, blocks };
}

export function flattenBlocks(blocks: BlockNode[]): BlockNode[] {
  const result: BlockNode[] = [];
  for (const b of blocks) {
    result.push(b);
    if (b.children) result.push(...flattenBlocks(b.children));
  }
  return result;
}

/** Resolve a child's grid column (falls back to index % columns for legacy data). */
export function resolveChildColumn(child: BlockNode, index: number, columns: number): number {
  if (typeof child.column === 'number' && child.column >= 0) {
    return Math.min(child.column, columns - 1);
  }
  return index % columns;
}

/** Group grid children into column buckets. */
export function groupChildrenByColumn(children: BlockNode[], columns: number): BlockNode[][] {
  const buckets: BlockNode[][] = Array.from({ length: columns }, () => []);
  children.forEach((child, index) => {
    buckets[resolveChildColumn(child, index, columns)].push(child);
  });
  return buckets;
}

/** Insert a block into a specific grid column (appends within that column). */
export function insertBlockIntoColumn(
  blocks: BlockNode[],
  block: BlockNode,
  parentId: string,
  column: number
): BlockNode[] {
  const withColumn = { ...block, column };
  return blocks.map((b) => {
    if (b.id === parentId) {
      const columns = Math.max(1, Number((b.props as { columns?: number }).columns) || 2);
      const col = Math.min(Math.max(0, column), columns - 1);
      const children = [...(b.children || [])];
      let insertAt = children.length;
      for (let i = children.length - 1; i >= 0; i--) {
        if (resolveChildColumn(children[i], i, columns) === col) {
          insertAt = i + 1;
          break;
        }
      }
      const next = [...children];
      next.splice(insertAt, 0, { ...withColumn, column: col });
      return { ...b, children: next };
    }
    if (b.children) {
      return { ...b, children: insertBlockIntoColumn(b.children, block, parentId, column) };
    }
    return b;
  });
}
