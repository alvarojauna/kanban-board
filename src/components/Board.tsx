import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Column } from './Column';
import { Card } from './Card';
import { CardModal } from './CardModal';
import { useBoardContext } from '../context/BoardContext';
import type { Card as CardType } from '../types';
import styles from './Board.module.css';

export function Board() {
  const { state, dispatch } = useBoardContext();
  const [activeCard, setActiveCard] = useState<CardType | null>(null);
  const [editingCard, setEditingCard] = useState<CardType | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const card = state.cards.find(c => c.id === event.active.id);
    if (card) setActiveCard(card);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeCardId = active.id as string;
    const overId = over.id as string;

    const activeCardData = state.cards.find(c => c.id === activeCardId);
    if (!activeCardData) return;

    // Determine target column: is overId a column or a card?
    const overCard = state.cards.find(c => c.id === overId);
    const overColumn = state.columns.find(c => c.id === overId);
    const targetColumnId = overCard ? overCard.columnId : overColumn ? overColumn.id : null;

    if (!targetColumnId || activeCardData.columnId === targetColumnId) return;

    // Move card to new column
    const targetCards = state.cards
      .filter(c => c.columnId === targetColumnId)
      .sort((a, b) => a.order - b.order);

    const overIndex = overCard
      ? targetCards.findIndex(c => c.id === overId)
      : targetCards.length;

    dispatch({
      type: 'MOVE_CARD',
      payload: {
        cardId: activeCardId,
        toColumnId: targetColumnId,
        toIndex: overIndex >= 0 ? overIndex : targetCards.length,
      },
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);

    if (!over || active.id === over.id) return;

    const activeCardData = state.cards.find(c => c.id === active.id);
    const overCardData = state.cards.find(c => c.id === over.id);

    if (!activeCardData) return;

    // Reorder within same column
    if (overCardData && activeCardData.columnId === overCardData.columnId) {
      const columnCards = state.cards
        .filter(c => c.columnId === activeCardData.columnId)
        .sort((a, b) => a.order - b.order);

      const overIndex = columnCards.findIndex(c => c.id === over.id);

      dispatch({
        type: 'REORDER_CARD',
        payload: {
          columnId: activeCardData.columnId,
          cardId: activeCardData.id,
          toIndex: overIndex,
        },
      });
    }
  };

  const sortedColumns = [...state.columns].sort((a, b) => a.order - b.order);

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className={styles.board}>
          {sortedColumns.map(column => (
            <Column
              key={column.id}
              column={column}
              cards={state.cards.filter(c => c.columnId === column.id)}
              onCardClick={setEditingCard}
            />
          ))}
        </div>
        <DragOverlay>
          {activeCard ? <Card card={activeCard} onClick={() => {}} /> : null}
        </DragOverlay>
      </DndContext>
      {editingCard && (
        <CardModal card={editingCard} onClose={() => setEditingCard(null)} />
      )}
    </>
  );
}
