import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { ElementType } from '../types';

interface ElementSlotProps {
  element: ElementType;
  label: string;
  isHighlighted?: boolean;
  children?: React.ReactNode;
}

export const ElementSlot: React.FC<ElementSlotProps> = ({ element, label, isHighlighted, children }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `slot-${element}`,
    data: { element }
  });

  return (
    <div
      ref={setNodeRef}
      className={`glass-panel element-slot ${isOver ? 'is-over' : ''} ${isHighlighted ? 'is-highlighted' : ''}`}
      data-element={element}
    >
      <div className="slot-title">{label}</div>
      {children}
    </div>
  );
};
