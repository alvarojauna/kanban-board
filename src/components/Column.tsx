import { useState, useRef, useEffect } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Card } from './Card';
import { useBoardContext } from '../context/BoardContext';
import type { Card as CardType, Column as ColumnType } from '../types';
import styles from './Column.module.css';

type Props = {
  column: ColumnType;
  cards: CardType[];
  onCardClick: (card: CardType) => void;
};

export function Column({ column, cards, onCardClick }: Props) {
  const { dispatch } = useBoardContext();
  const { setNodeRef } = useDroppable({ id: column.id });
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isAdding && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isAdding]);

  const handleAdd = () => {
    const trimmed = newTitle.trim();
    if (trimmed) {
      dispatch({ type: 'ADD_CARD', payload: { title: trimmed, columnId: column.id } });
      setNewTitle('');
      setIsAdding(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleAdd();
    if (e.key === 'Escape') {
      setNewTitle('');
      setIsAdding(false);
    }
  };

  const sortedCards = [...cards].sort((a, b) => a.order - b.order);

  return (
    <div className={styles.column}>
      <div className={styles.header}>
        <span className={styles.title}>{column.title}</span>
        <span className={styles.count}>{cards.length}</span>
      </div>
      <div className={styles.cards} ref={setNodeRef}>
        <SortableContext items={sortedCards.map(c => c.id)} strategy={verticalListSortingStrategy}>
          {sortedCards.map(card => (
            <Card key={card.id} card={card} onClick={() => onCardClick(card)} />
          ))}
        </SortableContext>
      </div>
      {isAdding ? (
        <input
          ref={inputRef}
          className={styles.addInput}
          value={newTitle}
          onChange={e => setNewTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleAdd}
          placeholder="Enter card title..."
        />
      ) : (
        <button className={styles.addButton} onClick={() => setIsAdding(true)}>
          + Add card
        </button>
      )}
    </div>
  );
}
