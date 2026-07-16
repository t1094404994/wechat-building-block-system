import type { BlockNode, PageConfig } from '@repo/shared';
import { MAX_NESTING_DEPTH } from '@repo/shared';

export function findBlock(blocks: BlockNode[], id: string): { block: BlockNode; parent: BlockNode[] } | null {
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].id === id) return { block: blocks[i], parent: blocks };
    if (blocks[i].children) {
      const found = findBlock(blocks[i].children!, id);
      if (found) return found;
    }
  }
  return null;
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

export function moveBlock(
  blocks: BlockNode[],
  activeId: string,
  overId: string
): BlockNode[] {
  const activeFound = findBlock(blocks, activeId);
  const overFound = findBlock(blocks, overId);
  if (!activeFound || !overFound) return blocks;

  const activeBlock = { ...activeFound.block };
  let tree = removeBlockFromTree(blocks, activeId);

  const overIndex = overFound.parent.findIndex((b) => b.id === overId);
  if (overIndex === -1) return blocks;

  if (activeFound.parent === overFound.parent) {
    const idx = overFound.parent.findIndex((b) => b.id === overId);
    const parentId = overFound.parent === tree ? undefined : findParentId(tree, overFound.parent);
    tree = removeBlockFromTree(tree, activeId);
    return insertBlockAt(tree, activeBlock, idx, parentId);
  }

  tree = insertBlockAt(tree, activeBlock, overIndex + 1, findParentId(tree, overFound.parent));
  return tree;
}

function findParentId(blocks: BlockNode[], target: BlockNode[]): string | undefined {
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

export function canNestInto(parentType: string, depth: number): boolean {
  return parentType === 'Grid' && depth < MAX_NESTING_DEPTH;
}

export function getDepth(blocks: BlockNode[], id: string, depth = 1): number {
  for (const b of blocks) {
    if (b.id === id) return depth;
    if (b.children) {
      const d = getDepth(b.children, id, depth + 1);
      if (d) return d;
    }
  }
  return 0;
}

export function updatePageConfigBlocks(config: PageConfig, blocks: BlockNode[]): PageConfig {
  return { ...config, blocks };
}
