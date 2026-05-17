import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import type { Participant } from '../types';

interface ParticipantIconProps {
  participant: Participant;
}

const ELEMENT_LABELS: Record<string, string> = {
  fire: '火',
  water: '水',
  earth: '土',
  wind: '風',
  light: '光',
  dark: '闇'
};

export const ParticipantIcon: React.FC<ParticipantIconProps> = ({ participant }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: participant.id,
    data: {
      participant
    }
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    backgroundImage: `url(${participant.avatarUrl})`,
    zIndex: isDragging ? 1 : 0
  };

  const playElements = JSON.parse(participant.playableElements) as string[];
  const playLabels = playElements.map(e => ELEMENT_LABELS[e]).join(', ');
  const prefLabel = participant.preferredElement ? ELEMENT_LABELS[participant.preferredElement] : 'なし';

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`participant-card ${isDragging ? 'is-dragging' : ''}`}
    >
      <div className="tooltip-content">
        <div className="tooltip-name">{participant.userName}</div>
        <div className="tooltip-elements">
          優先: {prefLabel}<br />
          可能: {playLabels}
        </div>
      </div>
    </div>
  );
};
