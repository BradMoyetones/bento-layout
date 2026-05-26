'use client';

import { useState, useEffect } from 'react';
import type { BentoItem, Viewport } from '@/types';
import { computeGridLayout, parseSize, GRID_CONFIG } from './grid-engine';
import { BentoItemWrapper } from './BentoItemWrapper';
import { pushDown, compact } from './collision';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragMoveEvent,
  DragEndEvent,
  DragOverlay,
} from '@dnd-kit/core';

interface BentoGridProps {
  items: BentoItem[];
}

export function BentoGrid({ items: initialItems }: BentoGridProps) {
  // Authoritative state
  const [items, setItems] = useState<BentoItem[]>(initialItems);
  
  // Live state for rendering during drags
  const [liveItems, setLiveItems] = useState<BentoItem[]>(initialItems);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [viewport, setViewport] = useState<Viewport>('desktop');

  useEffect(() => {
    const checkViewport = () => {
      setViewport(window.innerWidth >= 1280 ? 'desktop' : 'mobile');
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor)
  );

  // Helper to calculate the live hypothetical grid during dragging
  const computeLiveGrid = (activeNodeId: string, delta: { x: number, y: number }) => {
    const itemIndex = items.findIndex((i) => i.data.id === activeNodeId);
    if (itemIndex === -1) return items;

    const item = items[itemIndex];
    const config = GRID_CONFIG[viewport];
    
    const container = document.getElementById('bento-grid');
    const containerWidth = container ? container.clientWidth : config.containerWidth;
    const cellSize = (containerWidth - (config.cols - 1) * config.gap) / config.cols;
    const fullCellSize = cellSize + config.gap;

    let deltaCols = Math.round(delta.x / fullCellSize);
    let deltaRows = Math.round(delta.y / fullCellSize);

    const newItem = JSON.parse(JSON.stringify(item)) as BentoItem;
    const pos = newItem.position[viewport];
    const size = parseSize(newItem.data.style[viewport]);

    let newX = pos.x + deltaCols;
    let newY = Math.max(0, pos.y + deltaRows);

    if (newX < 0) newX = 0;
    if (newX + size.w > config.cols) newX = config.cols - size.w;

    newItem.position[viewport] = { x: newX, y: newY };

    const updatedItems = [...items];
    updatedItems[itemIndex] = newItem;

    const collisionResolved = pushDown(updatedItems, newItem.data.id, viewport);
    return compact(collisionResolved, viewport);
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    // liveItems already equals items, so no need to update it here
  };

  const handleDragMove = (event: DragMoveEvent) => {
    const { active, delta } = event;
    if (!active) return;
    
    // Recalculate live physics as the user drags
    const newLiveState = computeLiveGrid(active.id as string, delta);
    setLiveItems(newLiveState);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, delta } = event;
    setActiveId(null);
    
    if (!active) return;
    
    // Commit the final hypothetical state to the authoritative state
    const finalState = computeLiveGrid(active.id as string, delta);
    setItems(finalState);
    setLiveItems(finalState);
  };

  const handleDragCancel = () => {
    setActiveId(null);
    setLiveItems(items); // Revert to authoritative state
  };

  // We map the CSS properties using the LIVE items so the grid animates during drag
  const desktopLayout = computeGridLayout(liveItems, 'desktop');
  const mobileLayout = computeGridLayout(liveItems, 'mobile');

  // The item currently being dragged (for the overlay)
  const activeItem = activeId ? liveItems.find(i => i.data.id === activeId) : null;
  const activeDesktopLayout = activeItem ? desktopLayout.positions.get(activeItem.data.id) : null;
  const activeMobileLayout = activeItem ? mobileLayout.positions.get(activeItem.data.id) : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragMove={handleDragMove}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <section
        id="bento-grid"
        aria-label="Bento grid layout"
        className="bento-container relative mx-auto w-full transition-all duration-300"
        style={
          {
            '--d-aspect': `${desktopLayout.aspectRatio}`,
            '--m-aspect': `${mobileLayout.aspectRatio}`,
          } as React.CSSProperties
        }
      >
        {liveItems.map((item) => {
          const dPos = desktopLayout.positions.get(item.data.id);
          const mPos = mobileLayout.positions.get(item.data.id);
          if (!dPos || !mPos) return null;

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

      {/* Renders the "ghost" dragged item decoupled from the grid physics */}
      <DragOverlay dropAnimation={{ duration: 250, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)' }}>
        {activeItem && activeDesktopLayout && activeMobileLayout ? (
          <BentoItemWrapper
            item={activeItem}
            desktopPosition={activeDesktopLayout}
            mobilePosition={activeMobileLayout}
            isOverlay
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
