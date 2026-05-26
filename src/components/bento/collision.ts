// ─────────────────────────────────────────────────────────
// Bento Layout Engine — Collision & Compaction Algorithms
// ─────────────────────────────────────────────────────────

import type { BentoItem, Viewport } from '@/types';
import { parseSize, GRID_CONFIG } from './grid-engine';

/**
 * Checks if two bounding boxes intersect in a 2D grid.
 */
function isOverlapping(
  ax: number, ay: number, aw: number, ah: number,
  bx: number, by: number, bw: number, bh: number
): boolean {
  return (
    ax < bx + bw &&
    ax + aw > bx &&
    ay < by + bh &&
    ay + ah > by
  );
}

/**
 * Resolves overlaps by pushing intersecting items down.
 * A recursive algorithm that ensures if block A pushes block B, 
 * and block B overlaps with C, then C is also pushed down.
 */
export function pushDown(
  items: BentoItem[],
  draggedItemId: string,
  viewport: Viewport
): BentoItem[] {
  // Deep clone to avoid mutating the original array directly
  const newItems = JSON.parse(JSON.stringify(items)) as BentoItem[];
  
  // Find the item that was just dropped/moved
  const dragged = newItems.find((i) => i.data.id === draggedItemId);
  if (!dragged) return newItems;

  const dSize = parseSize(dragged.data.style[viewport]);
  const dPos = dragged.position[viewport];

  let resolved = false;
  
  // Loop until no collisions remain
  // Max 50 iterations to prevent infinite loops in edge cases
  let safetyCounter = 0; 
  while (!resolved && safetyCounter < 50) {
    resolved = true;
    safetyCounter++;

    for (let i = 0; i < newItems.length; i++) {
      for (let j = 0; j < newItems.length; j++) {
        if (i === j) continue;
        
        const itemA = newItems[i];
        const itemB = newItems[j];
        
        // We only allow other items to move. 
        // The recently dragged item remains strictly where the user dropped it.
        // Also, if B is the dragged item, we check if A is overlapping it.
        // Actually, it's easier to say: if A overlaps B, and B is NOT the dragged item, push B down.
        
        const aSize = parseSize(itemA.data.style[viewport]);
        const aPos = itemA.position[viewport];
        
        const bSize = parseSize(itemB.data.style[viewport]);
        const bPos = itemB.position[viewport];

        if (isOverlapping(aPos.x, aPos.y, aSize.w, aSize.h, bPos.x, bPos.y, bSize.w, bSize.h)) {
          // Collision detected
          resolved = false;
          
          if (itemB.data.id === draggedItemId) {
            // If B is the dragged item, we must push A down instead
            itemA.position[viewport].y = itemB.position[viewport].y + bSize.h;
          } else {
            // Push B down to the bottom edge of A
            itemB.position[viewport].y = itemA.position[viewport].y + aSize.h;
          }
        }
      }
    }
  }

  return newItems;
}

/**
 * Sweeps the grid from top to bottom and pulls items up 
 * into any available empty space above them.
 * 
 * Works purely on a grid-cell by grid-cell intersection check.
 */
export function compact(items: BentoItem[], viewport: Viewport): BentoItem[] {
  // Sort items by Y, then X, to process from top-left to bottom-right
  const sorted = [...items].sort((a, b) => {
    const posA = a.position[viewport];
    const posB = b.position[viewport];
    if (posA.y === posB.y) return posA.x - posB.x;
    return posA.y - posB.y;
  });

  const compacted: BentoItem[] = [];

  for (const item of sorted) {
    // Clone item to mutate safely
    const newItem = JSON.parse(JSON.stringify(item)) as BentoItem;
    const size = parseSize(newItem.data.style[viewport]);
    const pos = newItem.position[viewport];

    // Try moving the item up, row by row, until it hits row 0 or another item
    let targetY = pos.y;
    
    while (targetY > 0) {
      const testY = targetY - 1;
      
      // Check if this test position collides with any ALREADY COMPACTED items
      const hasCollision = compacted.some(cItem => {
        const cSize = parseSize(cItem.data.style[viewport]);
        const cPos = cItem.position[viewport];
        
        return isOverlapping(
          pos.x, testY, size.w, size.h,
          cPos.x, cPos.y, cSize.w, cSize.h
        );
      });

      if (hasCollision) {
        break; // Can't move up further
      }
      
      // No collision, so we can commit to moving up one row
      targetY = testY;
    }

    newItem.position[viewport].y = targetY;
    compacted.push(newItem);
  }

  return compacted;
}
