import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Card as CardType } from '../types';
import styles from './Card.module.css';

type Props = {
  card: CardType;
  onClick: () => void;
};

export function Card({ card, onClick }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isOverdue = card.dueDate && new Date(card.dueDate) < new Date();

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${styles.card} ${isDragging ? styles.dragging : ''}`}
      onClick={onClick}
      {...attributes}
      {...listeners}
    >
      {card.labels.length > 0 && (
        <div className={styles.labels}>
          {card.labels.map(label => (
            <span key={label.id} className={styles.label} style={{ backgroundColor: label.color }}>
              {label.name}
            </span>
          ))}
        </div>
      )}
      <p className={styles.title}>{card.title}</p>
      {card.dueDate && (
        <span className={`${styles.dueDate} ${isOverdue ? styles.overdue : ''}`}>
          {new Date(card.dueDate).toLocaleDateString()}
        </span>
      )}
    </div>
  );
}
