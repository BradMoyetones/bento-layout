// ─────────────────────────────────────────────────────────
// Bento Layout Engine — Core Type Definitions
// ─────────────────────────────────────────────────────────

/**
 * Supported viewport breakpoints.
 * The engine switches between these at the Tailwind `xl` breakpoint (1280px).
 */
export type Viewport = 'desktop' | 'mobile';

/**
 * Size notation string: "{columns}x{rows}" in micro-grid units.
 * Examples: "2x2" (standard square), "4x2" (wide), "2x4" (tall), "4x4" (large), "8x2" (full-width banner).
 */
export type SizeNotation = string;

/**
 * Responsive size configuration for an item.
 * Each viewport can have a different size in the micro-grid.
 */
export interface ResponsiveSize {
  mobile: SizeNotation;
  desktop: SizeNotation;
}

/**
 * Coordinate position within the micro-grid.
 * `x` and `y` are zero-indexed micro-cell positions.
 */
export interface GridCoordinate {
  x: number;
  y: number;
}

/**
 * Responsive position configuration for an item.
 * Each viewport maps to independent coordinates in the micro-grid.
 */
export interface ResponsivePosition {
  mobile: GridCoordinate;
  desktop: GridCoordinate;
}

/**
 * Core data payload for a Bento item.
 * The `type` field determines which widget renders this item via the registry.
 */
export interface BentoItemData {
  /** Unique identifier for this item */
  id: string;
  /** Widget type key (maps to WIDGET_REGISTRY) */
  type: string;
  /** Responsive size in micro-grid notation */
  style: ResponsiveSize;
  /** Optional display title */
  title?: string;
  /** Optional description / body text */
  description?: string;
  /** Optional link URL */
  href?: string;
  /** Optional icon identifier or URL */
  icon?: string;
  /** Optional accent color (CSS color value) */
  accent?: string;
  /** Extensible: additional widget-specific data */
  [key: string]: unknown;
}

/**
 * A complete Bento item: data + position in the grid.
 */
export interface BentoItem {
  data: BentoItemData;
  position: ResponsivePosition;
}

/**
 * Parsed dimensions from a SizeNotation string.
 */
export interface ParsedSize {
  w: number;
  h: number;
}

/**
 * Computed CSS position in percentages, ready for absolute positioning.
 */
export interface ComputedPosition {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Result of computing a full grid layout for one viewport.
 */
export interface GridLayout {
  /** Map of item ID → computed CSS percentages */
  positions: Map<string, ComputedPosition>;
  /** Container aspect ratio (width / height) for this viewport */
  aspectRatio: number;
  /** Total rows consumed by all items */
  totalRows: number;
}

/**
 * Configuration constants for a single viewport's micro-grid.
 */
export interface GridConfig {
  /** Number of micro-columns */
  cols: number;
  /** Maximum container width in pixels */
  containerWidth: number;
  /** Gap between items in pixels (at max container width) */
  gap: number;
}
