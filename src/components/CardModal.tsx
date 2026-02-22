import { useState } from 'react';
import { useBoardContext } from '../context/BoardContext';
import type { Card, Label } from '../types';
import styles from './CardModal.module.css';

type Props = {
  card: Card;
  onClose: () => void;
};

export function CardModal({ card, onClose }: Props) {
  const { state, dispatch } = useBoardContext();
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description ?? '');
  const [dueDate, setDueDate] = useState(card.dueDate ?? '');
  const [selectedLabels, setSelectedLabels] = useState<Label[]>(card.labels);

  const toggleLabel = (label: Label) => {
    setSelectedLabels(prev =>
      prev.some(l => l.id === label.id)
        ? prev.filter(l => l.id !== label.id)
        : [...prev, label]
    );
  };

  const handleSave = () => {
    if (!title.trim()) return;
    dispatch({
      type: 'UPDATE_CARD',
      payload: {
        ...card,
        title: title.trim(),
        description: description || undefined,
        dueDate: dueDate || undefined,
        labels: selectedLabels,
      },
    });
    onClose();
  };

  const handleDelete = () => {
    dispatch({ type: 'DELETE_CARD', payload: { id: card.id } });
    onClose();
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles.modal}>
        <input
          className={styles.titleInput}
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Card title"
        />

        <div className={styles.section}>
          <div className={styles.sectionLabel}>Description</div>
          <textarea
            className={styles.description}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Add a description..."
          />
        </div>

        <div className={styles.section}>
          <div className={styles.sectionLabel}>Labels</div>
          <div className={styles.labels}>
            {state.labels.map(label => (
              <span
                key={label.id}
                className={`${styles.labelChip} ${selectedLabels.some(l => l.id === label.id) ? styles.labelChipSelected : ''}`}
                style={{ backgroundColor: label.color }}
                onClick={() => toggleLabel(label)}
              >
                {label.name}
              </span>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionLabel}>Due Date</div>
          <input
            type="date"
            className={styles.dateInput}
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
          />
        </div>

        <div className={styles.actions}>
          <button className={styles.deleteButton} onClick={handleDelete}>
            Delete
          </button>
          <button className={styles.saveButton} onClick={handleSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
