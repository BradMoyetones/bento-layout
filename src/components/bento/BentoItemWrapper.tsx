'use client';

import type { BentoItem, ComputedPosition } from '@/types';
import { WIDGET_REGISTRY, UnknownWidget } from './widget-registry';
import { useDraggable } from '@dnd-kit/core';
import { motion, useMotionValue, useVelocity, useTransform, useSpring } from 'framer-motion';
import { useEffect } from 'react';

interface BentoItemWrapperProps {
  item: BentoItem;
  desktopPosition: ComputedPosition;
  mobilePosition: ComputedPosition;
  /** True if this instance is being rendered inside the DragOverlay */
  isOverlay?: boolean;
}

export function BentoItemWrapper({
  item,
  desktopPosition: dPos,
  mobilePosition: mPos,
  isOverlay = false,
}: BentoItemWrapperProps) {
  const { data } = item;
  const accentColor = (data.accent as string) || '#ffffff';

  // Build inline CSS custom properties for responsive switching
  const positionVars = {
    '--d-left': isOverlay ? '0%' : `${dPos.left}%`,
    '--d-top': isOverlay ? '0%' : `${dPos.top}%`,
    '--d-w': isOverlay ? '100%' : `${dPos.width}%`,
    '--d-h': isOverlay ? '100%' : `${dPos.height}%`,
    '--m-left': isOverlay ? '0%' : `${mPos.left}%`,
    '--m-top': isOverlay ? '0%' : `${mPos.top}%`,
    '--m-w': isOverlay ? '100%' : `${mPos.width}%`,
    '--m-h': isOverlay ? '100%' : `${mPos.height}%`,
    '--accent': accentColor,
  } as React.CSSProperties;

  // Only attach dnd-kit hooks if this is a real grid item, not the overlay clone
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: data.id,
    disabled: isOverlay,
  });

  const WidgetComponent = WIDGET_REGISTRY[data.type] || UnknownWidget;

  // The inner content shared between grid items and overlay
  const innerContent = (
    <>
      <div
        className="absolute inset-0 opacity-20 transition-opacity duration-500 group-hover:opacity-30 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at 30% 20%, ${accentColor}33 0%, transparent 70%)`,
        }}
      />
      <div className="relative z-10 w-full h-full">
        <WidgetComponent data={data} />
      </div>
    </>
  );

  // Secondary Motion (Inertia, Weight, Oscillation) logic for the dragged overlay
  const mouseX = useMotionValue(0);
  const velocityX = useVelocity(mouseX);
  
  // Map velocity (-1000 to 1000 pixels/sec) to rotation degrees (15 to -15)
  // Moving right (positive velocity) tilts the top right, bottom left -> negative degrees
  const rotateTransform = useTransform(velocityX, [-10, 10], [15, -15]);
  
  // Apply a spring to the rotation so it oscillates and settles naturally like a pendulum
  const rotateSpring = useSpring(rotateTransform, {
    damping: 12, // Low damping = more oscillation (bouncy)
    stiffness: 150,
    mass: 1.2
  });

  useEffect(() => {
    if (!isOverlay) return;
    
    // We update the motion value purely based on the raw mouse coordinates
    const updateMouse = (e: MouseEvent) => mouseX.set(e.clientX);
    
    // Initialize starting position
    mouseX.set(window.innerWidth / 2);
    
    window.addEventListener('mousemove', updateMouse);
    return () => window.removeEventListener('mousemove', updateMouse);
  }, [isOverlay, mouseX]);

  if (isOverlay) {
    return (
      <motion.div 
        id={`bento-item-overlay-${data.id}`}
        className="bento-item group block z-50 shadow-[0_30px_60px_rgba(0,0,0,0.5)] cursor-grabbing"
        style={{
          ...positionVars,
          rotate: rotateSpring,
          // Use scale directly to enhance the depth
          scale: 1.05,
          // Set origin to top center so it swings like a hanging sign
          transformOrigin: 'top center'
        }}
      >
        {innerContent}
      </motion.div>
    );
  }

  return (
    <motion.div
      ref={setNodeRef}
      id={`bento-item-${data.id}`}
      className={`bento-item group block cursor-grab active:cursor-grabbing touch-none
        ${isDragging ? 'opacity-30 grayscale pointer-events-none' : 'z-10'}
      `}
      style={positionVars}
      // Disable layout animations while this specific node is being dragged (the overlay handles the visuals)
      layout={!isDragging}
      transition={{
        type: 'spring',
        stiffness: 350,
        damping: 30,
      }}
      {...listeners}
      {...attributes}
    >
      {innerContent}
    </motion.div>
  );
}
