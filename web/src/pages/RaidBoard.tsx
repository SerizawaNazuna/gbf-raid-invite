import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { DndContext, type DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { Raid, ElementType } from '../types';
import { ElementSlot } from '../components/ElementSlot';
import { ParticipantIcon } from '../components/ParticipantIcon';
import { useDroppable } from '@dnd-kit/core';

const ELEMENTS: { key: ElementType; label: string }[] = [
  { key: 'fire', label: '火属性' },
  { key: 'water', label: '水属性' },
  { key: 'earth', label: '土属性' },
  { key: 'wind', label: '風属性' },
  { key: 'light', label: '光属性' },
  { key: 'dark', label: '闇属性' },
];

export const RaidBoardContainer: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [raid, setRaid] = useState<Raid | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:3001/api/raids/${id}`)
      .then(res => res.json())
      .then((data: Raid) => {
        setRaid(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return <div className="container"><p>Loading...</p></div>;
  }

  if (!raid) {
    return <div className="container"><p>Raid not found</p></div>;
  }

  return <RaidBoard initialRaid={raid} />;
};

export const RaidBoard: React.FC<{ initialRaid: Raid }> = ({ initialRaid }) => {
  const [raid, setRaid] = useState<Raid>(initialRaid);
  const [assignments, setAssignments] = useState<Record<string, string | null>>({});

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  useEffect(() => {
    setRaid(initialRaid);
    const initialAssignments: Record<string, string | null> = {};
    initialRaid.participants.forEach(p => {
      initialAssignments[p.id] = p.preferredElement || null;
    });
    setAssignments(initialAssignments);
  }, [initialRaid]);

  const handleDragStart = (event: any) => {
    setActiveDragId(event.active.id as string);
  };

  const handleDragCancel = () => {
    setActiveDragId(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragId(null);
    const { active, over } = event;

    if (!over) return;

    const participantId = active.id as string;
    const participant = raid.participants.find(p => p.id === participantId);

    if (!participant) return;

    const targetSlotId = over.id as string;
    const playElements = JSON.parse(participant.playableElements) as string[];

    if (targetSlotId === 'pool') {
      setAssignments(prev => ({ ...prev, [participantId]: null }));
    } else {
      const targetElement = over.data.current?.element as ElementType;

      // 参加可能属性または優先属性に含まれているかチェック
      if (playElements.includes(targetElement) || participant.preferredElement === targetElement) {
        setAssignments(prev => ({ ...prev, [participantId]: targetElement }));
      }
    }
  };

  const getParticipantsForSlot = (element: ElementType | null) => {
    return raid.participants.filter(p => assignments[p.id] === element);
  };

  const activeParticipant = raid.participants.find(p => p.id === activeDragId);
  const activePlayElements = activeParticipant ? JSON.parse(activeParticipant.playableElements) as string[] : [];

  return (
    <div className="container">
      <div className="header">
        <h1>{raid.name}</h1>
        <p>日時: {raid.date} | 参加者: {raid.participants.length}/6</p>
        {raid.memo && <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>{raid.memo}</p>}
      </div>

      <DndContext 
        sensors={sensors} 
        onDragStart={handleDragStart}
        onDragCancel={handleDragCancel}
        onDragEnd={handleDragEnd}
      >
        <div className="board">
          <div className="elements-grid">
            {ELEMENTS.map(el => {
              const isHighlight = activeParticipant 
                ? activePlayElements.includes(el.key) || activeParticipant.preferredElement === el.key
                : false;
                
              return (
                <ElementSlot 
                  key={el.key} 
                  element={el.key} 
                  label={el.label} 
                  isHighlighted={isHighlight}
                >
                  {getParticipantsForSlot(el.key).map(p => (
                    <ParticipantIcon key={p.id} participant={p} />
                  ))}
                </ElementSlot>
              );
            })}
          </div>

          <PoolArea>
            {getParticipantsForSlot(null).map(p => (
              <ParticipantIcon key={p.id} participant={p} />
            ))}
          </PoolArea>
        </div>
      </DndContext>
    </div>
  );
};

const PoolArea: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: 'pool'
  });

  return (
    <div
      ref={setNodeRef}
      className="glass-panel pool-area"
      style={{ borderColor: isOver ? 'var(--water-border)' : 'var(--border-color)' }}
    >
      {children}
      {React.Children.count(children) === 0 && (
        <span style={{ color: 'var(--text-muted)' }}>待機中の参加者はいません</span>
      )}
    </div>
  );
};
