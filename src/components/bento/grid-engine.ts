// ─────────────────────────────────────────────────────────
// Bento Layout Engine — Micro-Grid Coordinate Engine
// ─────────────────────────────────────────────────────────
//
// Pure functions: JSON coordinates → fluid CSS percentages.
// No DOM access — safe for Server Components and SSR.
//
// Grid math:
//   cellSize = (containerWidth − (cols − 1) × gap) / cols
//   leftPx  = x × (cellSize + gap)
//   widthPx = w × cellSize + (w − 1) × gap
//   left%   = leftPx / containerWidth × 100
//   width%  = widthPx / containerWidth × 100
//
// Rows are square: rowHeight === cellSize (micro-column width).
// This preserves 1:1 aspect ratio for NxN blocks.
// ─────────────────────────────────────────────────────────

import type {
  BentoItem,
  ComputedPosition,
  GridConfig,
  GridLayout,
  ParsedSize,
  Viewport,
} from '@/types';

// ── Grid Configuration Constants ──────────────────────────

export const GRID_CONFIG: Record<Viewport, GridConfig> = {
  desktop: {
    cols: 8,
    containerWidth: 820,
    gap: 40,
  },
  mobile: {
    cols: 4,
    containerWidth: 380,
    gap: 24,
  },
} as const;

// ── Size Parser ───────────────────────────────────────────

/**
 * Parses a size notation string like "2x2" into { w, h }.
 * Throws on invalid format.
 */
export function parseSize(notation: string): ParsedSize {
  const parts = notation.split('x');
  if (parts.length !== 2) {
    throw new Error(`Invalid size notation: "${notation}". Expected format: "WxH".`);
  }

  const w = parseInt(parts[0], 10);
  const h = parseInt(parts[1], 10);

  if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) {
    throw new Error(`Invalid size values in "${notation}". Width and height must be positive integers.`);
  }

  return { w, h };
}

// ── Single Item Position Calculator ───────────────────────

/**
 * Computes the absolute-positioning percentages for a single item
 * within a container of known dimensions.
 */
function computeItemPosition(
  x: number,
  y: number,
  w: number,
  h: number,
  cellSize: number,
  gap: number,
  containerWidth: number,
  containerHeight: number,
): ComputedPosition {
  const leftPx = x * (cellSize + gap);
  const topPx = y * (cellSize + gap);
  const widthPx = w * cellSize + Math.max(0, w - 1) * gap;
  const heightPx = h * cellSize + Math.max(0, h - 1) * gap;

  return {
    left: (leftPx / containerWidth) * 100,
    top: (topPx / containerHeight) * 100,
    width: (widthPx / containerWidth) * 100,
    height: (heightPx / containerHeight) * 100,
  };
}

// ── Full Grid Layout Calculator ───────────────────────────

/**
 * Computes the complete grid layout for a set of items in a given viewport.
 *
 * Returns:
 * - `positions`: Map of item ID → CSS percentage coordinates
 * - `aspectRatio`: Container width/height ratio for the `aspect-ratio` CSS property
 * - `totalRows`: Number of micro-rows consumed by all items
 *
 * The container uses this aspect ratio to maintain proportional scaling
 * as the viewport shrinks below `containerWidth`.
 */
export function computeGridLayout(
  items: BentoItem[],
  viewport: Viewport,
): GridLayout {
  const config = GRID_CONFIG[viewport];
  const { cols, containerWidth, gap } = config;

  // Cell size: each micro-cell is square
  const cellSize = (containerWidth - (cols - 1) * gap) / cols;

  // Determine the total number of rows from item extents
  const totalRows = items.reduce((maxRow, item) => {
    const pos = item.position[viewport];
    const size = parseSize(item.data.style[viewport]);
    return Math.max(maxRow, pos.y + size.h);
  }, 0);

  // Container height derived from square rows + gaps
  const containerHeight = totalRows * cellSize + Math.max(0, totalRows - 1) * gap;
  const aspectRatio = containerWidth / containerHeight;

  // Compute positions for every item
  const positions = new Map<string, ComputedPosition>();

  for (const item of items) {
    const pos = item.position[viewport];
    const size = parseSize(item.data.style[viewport]);

    positions.set(
      item.data.id,
      computeItemPosition(
        pos.x,
        pos.y,
        size.w,
        size.h,
        cellSize,
        gap,
        containerWidth,
        containerHeight,
      ),
    );
  }

  return { positions, aspectRatio, totalRows };
}

// ── Validation Utility ────────────────────────────────────

/**
 * Validates that no items overlap in the given viewport.
 * Returns an array of collision descriptions (empty = no collisions).
 */
export function validateLayout(
  items: BentoItem[],
  viewport: Viewport,
): string[] {
  const config = GRID_CONFIG[viewport];
  const collisions: string[] = [];

  // Build an occupancy grid
  const occupied = new Map<string, string>(); // "x,y" → item ID

  for (const item of items) {
    const pos = item.position[viewport];
    const size = parseSize(item.data.style[viewport]);

    for (let dx = 0; dx < size.w; dx++) {
      for (let dy = 0; dy < size.h; dy++) {
        const cellX = pos.x + dx;
        const cellY = pos.y + dy;

        // Bounds check
        if (cellX >= config.cols) {
          collisions.push(
            `Item "${item.data.id}" exceeds grid width at column ${cellX} (max: ${config.cols - 1})`,
          );
          continue;
        }

        const key = `${cellX},${cellY}`;
        const existing = occupied.get(key);

        if (existing) {
          collisions.push(
            `Collision at (${cellX}, ${cellY}): "${item.data.id}" overlaps with "${existing}"`,
          );
        } else {
          occupied.set(key, item.data.id);
        }
      }
    }
  }

  return collisions;
}
