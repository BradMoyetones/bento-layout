// ─────────────────────────────────────────────────────────
// BentoGrid — Parent Container & Layout Orchestrator
// ─────────────────────────────────────────────────────────
//
// Server Component (Step 1): no client-side hooks needed.
// Responsive viewport switching handled entirely via CSS
// custom properties and @media queries in globals.css.
//
// Will become 'use client' in Step 3 when DnD state is added.
// ─────────────────────────────────────────────────────────

import type { BentoItem } from '@/types';
import { computeGridLayout } from './grid-engine';
import { BentoItemWrapper } from './BentoItemWrapper';

interface BentoGridProps {
  items: BentoItem[];
}

export function BentoGrid({ items }: BentoGridProps) {
  // Compute layouts for both viewports (pure math, no DOM)
  const desktopLayout = computeGridLayout(items, 'desktop');
  const mobileLayout = computeGridLayout(items, 'mobile');

  return (
    <section
      id="bento-grid"
      aria-label="Bento grid layout"
      className="bento-container relative mx-auto w-full"
      style={
        {
          '--d-aspect': `${desktopLayout.aspectRatio}`,
          '--m-aspect': `${mobileLayout.aspectRatio}`,
        } as React.CSSProperties
      }
    >
      {items.map((item) => {
        const dPos = desktopLayout.positions.get(item.data.id);
        const mPos = mobileLayout.positions.get(item.data.id);

        if (!dPos || !mPos) {
          console.warn(`Missing position for item: ${item.data.id}`);
          return null;
        }

        return (
          <BentoItemWrapper
            key={item.data.id}
            item={item}
            desktopPosition={dPos}
            mobilePosition={mPos}
          />
        );
      })}
    </section>
  );
}
