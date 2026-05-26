// ─────────────────────────────────────────────────────────
// Widget Registry
// ─────────────────────────────────────────────────────────
//
// Maps string types from the JSON data to React Components.
// This ensures BentoItemWrapper remains decoupled from the
// actual visual implementations of each widget.
// ─────────────────────────────────────────────────────────

import type { BentoItemData, ComputedPosition } from '@/types';
import { LinkWidget } from '@/widgets/LinkWidget';
import { TextWidget } from '@/widgets/TextWidget';

export interface WidgetProps {
  data: BentoItemData;
  /** True if this is the active desktop viewport rendering, false if mobile */
  isDesktop?: boolean;
}

export const WIDGET_REGISTRY: Record<string, React.ComponentType<WidgetProps>> = {
  link: LinkWidget,
  text: TextWidget,
  // Add new widget components here.
  // e.g. spotify: SpotifyWidget,
};

/**
 * Fallback widget rendered if a type is not found in the registry.
 */
export function UnknownWidget({ data }: WidgetProps) {
  return (
    <div className="w-full h-full flex items-center justify-center p-4 bg-red-900/20 text-red-500 text-xs border border-red-500/30 rounded-3xl">
      Unknown Widget: {data.type}
    </div>
  );
}
