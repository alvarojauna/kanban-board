# Kanban Board Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a drag-and-drop kanban board for project/task management with card details (labels, due dates).

**Architecture:** React 18 + TypeScript SPA using Vite. State managed with Context + useReducer, persisted to LocalStorage. @dnd-kit handles all drag-and-drop. CSS Modules for styling.

**Tech Stack:** React 18, TypeScript, Vite, @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities, CSS Modules

---

### Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/App.module.css`

**Step 1: Scaffold with Vite**

Run:
```bash
cd /c/Users/usuario/Desktop/CLAUDE/prueba
npm create vite@latest . -- --template react-ts
```

If prompted about non-empty directory, choose to continue (the docs/ folder already exists).

**Step 2: Install dependencies**

Run:
```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

**Step 3: Install dev dependencies for testing**

Run:
```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

**Step 4: Configure Vitest**

Add to `vite.config.ts`:

```typescript
/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
```

Create `src/test/setup.ts`:

```typescript
import '@testing-library/jest-dom';
```

**Step 5: Add test script to package.json**

In `package.json` scripts, add:
```json
"test": "vitest run",
"test:watch": "vitest"
```

**Step 6: Verify scaffold works**

Run:
```bash
npm run build
```

Expected: Build succeeds with no errors.

**Step 7: Initialize git and commit**

Run:
```bash
git init
git add -A
git commit -m "chore: scaffold React + TypeScript project with Vite and @dnd-kit"
```

---

### Task 2: Types and Default Data

**Files:**
- Create: `src/types/index.ts`
- Test: `src/types/__tests__/types.test.ts`

**Step 1: Write the type validation test**

Create `src/types/__tests__/types.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { DEFAULT_COLUMNS, DEFAULT_LABELS, type Card, type Column, type Label, type BoardState } from '../index';

describe('types and defaults', () => {
  it('DEFAULT_COLUMNS has 3 columns in order', () => {
    expect(DEFAULT_COLUMNS).toHaveLength(3);
    expect(DEFAULT_COLUMNS.map(c => c.title)).toEqual(['Todo', 'In Progress', 'Done']);
    expect(DEFAULT_COLUMNS[0].order).toBe(0);
    expect(DEFAULT_COLUMNS[1].order).toBe(1);
    expect(DEFAULT_COLUMNS[2].order).toBe(2);
  });

  it('DEFAULT_LABELS has predefined color labels', () => {
    expect(DEFAULT_LABELS.length).toBeGreaterThanOrEqual(5);
    DEFAULT_LABELS.forEach(label => {
      expect(label.id).toBeTruthy();
      expect(label.name).toBeTruthy();
      expect(label.color).toMatch(/^#[0-9a-fA-F]{6}$/);
    });
  });

  it('each default column has a unique id', () => {
    const ids = DEFAULT_COLUMNS.map(c => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npx vitest run src/types/__tests__/types.test.ts`
Expected: FAIL — module not found

**Step 3: Write types and defaults**

Create `src/types/index.ts`:

```typescript
export type Label = {
  id: string;
  name: string;
  color: string;
};

export type Card = {
  id: string;
  title: string;
  description?: string;
  labels: Label[];
  dueDate?: string;
  columnId: string;
  order: number;
  createdAt: string;
};

export type Column = {
  id: string;
  title: string;
  order: number;
};

export type BoardState = {
  columns: Column[];
  cards: Card[];
  labels: Label[];
};

export type BoardAction =
  | { type: 'ADD_CARD'; payload: { title: string; columnId: string } }
  | { type: 'UPDATE_CARD'; payload: Card }
  | { type: 'DELETE_CARD'; payload: { id: string } }
  | { type: 'MOVE_CARD'; payload: { cardId: string; toColumnId: string; toIndex: number } }
  | { type: 'REORDER_CARD'; payload: { columnId: string; cardId: string; toIndex: number } }
  | { type: 'LOAD_STATE'; payload: BoardState };

export const DEFAULT_COLUMNS: Column[] = [
  { id: 'col-todo', title: 'Todo', order: 0 },
  { id: 'col-in-progress', title: 'In Progress', order: 1 },
  { id: 'col-done', title: 'Done', order: 2 },
];

export const DEFAULT_LABELS: Label[] = [
  { id: 'label-red', name: 'Urgent', color: '#EF4444' },
  { id: 'label-orange', name: 'High Priority', color: '#F97316' },
  { id: 'label-yellow', name: 'Medium', color: '#EAB308' },
  { id: 'label-green', name: 'Low Priority', color: '#22C55E' },
  { id: 'label-blue', name: 'Feature', color: '#3B82F6' },
  { id: 'label-purple', name: 'Bug', color: '#A855F7' },
];

export const DEFAULT_STATE: BoardState = {
  columns: DEFAULT_COLUMNS,
  cards: [],
  labels: DEFAULT_LABELS,
};
```

**Step 4: Run test to verify it passes**

Run: `npx vitest run src/types/__tests__/types.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add src/types/
git commit -m "feat: add TypeScript types, default columns and labels"
```

---

### Task 3: Board Reducer

**Files:**
- Create: `src/context/boardReducer.ts`
- Test: `src/context/__tests__/boardReducer.test.ts`

**Step 1: Write failing tests for the reducer**

Create `src/context/__tests__/boardReducer.test.ts`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { boardReducer } from '../boardReducer';
import { DEFAULT_STATE, type BoardState, type Card } from '../../types';

// Mock crypto.randomUUID
vi.stubGlobal('crypto', { randomUUID: () => 'test-uuid-123' });

describe('boardReducer', () => {
  it('ADD_CARD adds a card to the specified column', () => {
    const state = { ...DEFAULT_STATE };
    const result = boardReducer(state, {
      type: 'ADD_CARD',
      payload: { title: 'New Task', columnId: 'col-todo' },
    });

    expect(result.cards).toHaveLength(1);
    expect(result.cards[0].title).toBe('New Task');
    expect(result.cards[0].columnId).toBe('col-todo');
    expect(result.cards[0].order).toBe(0);
  });

  it('ADD_CARD appends to end of column', () => {
    const existingCard: Card = {
      id: 'card-1',
      title: 'Existing',
      labels: [],
      columnId: 'col-todo',
      order: 0,
      createdAt: '2026-01-01T00:00:00.000Z',
    };
    const state: BoardState = { ...DEFAULT_STATE, cards: [existingCard] };
    const result = boardReducer(state, {
      type: 'ADD_CARD',
      payload: { title: 'Second', columnId: 'col-todo' },
    });

    expect(result.cards).toHaveLength(2);
    expect(result.cards[1].order).toBe(1);
  });

  it('UPDATE_CARD updates card fields', () => {
    const card: Card = {
      id: 'card-1',
      title: 'Old Title',
      labels: [],
      columnId: 'col-todo',
      order: 0,
      createdAt: '2026-01-01T00:00:00.000Z',
    };
    const state: BoardState = { ...DEFAULT_STATE, cards: [card] };
    const result = boardReducer(state, {
      type: 'UPDATE_CARD',
      payload: { ...card, title: 'New Title', description: 'A description' },
    });

    expect(result.cards[0].title).toBe('New Title');
    expect(result.cards[0].description).toBe('A description');
  });

  it('DELETE_CARD removes the card', () => {
    const card: Card = {
      id: 'card-1',
      title: 'Delete Me',
      labels: [],
      columnId: 'col-todo',
      order: 0,
      createdAt: '2026-01-01T00:00:00.000Z',
    };
    const state: BoardState = { ...DEFAULT_STATE, cards: [card] };
    const result = boardReducer(state, {
      type: 'DELETE_CARD',
      payload: { id: 'card-1' },
    });

    expect(result.cards).toHaveLength(0);
  });

  it('MOVE_CARD moves card to a different column at specified index', () => {
    const cards: Card[] = [
      { id: 'card-1', title: 'A', labels: [], columnId: 'col-todo', order: 0, createdAt: '2026-01-01T00:00:00.000Z' },
      { id: 'card-2', title: 'B', labels: [], columnId: 'col-in-progress', order: 0, createdAt: '2026-01-01T00:00:00.000Z' },
    ];
    const state: BoardState = { ...DEFAULT_STATE, cards };
    const result = boardReducer(state, {
      type: 'MOVE_CARD',
      payload: { cardId: 'card-1', toColumnId: 'col-in-progress', toIndex: 0 },
    });

    const movedCard = result.cards.find(c => c.id === 'card-1')!;
    expect(movedCard.columnId).toBe('col-in-progress');
    expect(movedCard.order).toBe(0);
    // card-2 should shift to order 1
    const otherCard = result.cards.find(c => c.id === 'card-2')!;
    expect(otherCard.order).toBe(1);
  });

  it('REORDER_CARD changes order within same column', () => {
    const cards: Card[] = [
      { id: 'card-1', title: 'A', labels: [], columnId: 'col-todo', order: 0, createdAt: '2026-01-01T00:00:00.000Z' },
      { id: 'card-2', title: 'B', labels: [], columnId: 'col-todo', order: 1, createdAt: '2026-01-01T00:00:00.000Z' },
      { id: 'card-3', title: 'C', labels: [], columnId: 'col-todo', order: 2, createdAt: '2026-01-01T00:00:00.000Z' },
    ];
    const state: BoardState = { ...DEFAULT_STATE, cards };
    const result = boardReducer(state, {
      type: 'REORDER_CARD',
      payload: { columnId: 'col-todo', cardId: 'card-3', toIndex: 0 },
    });

    const todoCards = result.cards
      .filter(c => c.columnId === 'col-todo')
      .sort((a, b) => a.order - b.order);
    expect(todoCards.map(c => c.id)).toEqual(['card-3', 'card-1', 'card-2']);
  });

  it('LOAD_STATE replaces entire state', () => {
    const newState: BoardState = { columns: [], cards: [], labels: [] };
    const result = boardReducer(DEFAULT_STATE, {
      type: 'LOAD_STATE',
      payload: newState,
    });
    expect(result).toEqual(newState);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npx vitest run src/context/__tests__/boardReducer.test.ts`
Expected: FAIL — module not found

**Step 3: Implement the reducer**

Create `src/context/boardReducer.ts`:

```typescript
import type { BoardState, BoardAction, Card } from '../types';

export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case 'ADD_CARD': {
      const { title, columnId } = action.payload;
      const columnCards = state.cards.filter(c => c.columnId === columnId);
      const newCard: Card = {
        id: crypto.randomUUID(),
        title,
        labels: [],
        columnId,
        order: columnCards.length,
        createdAt: new Date().toISOString(),
      };
      return { ...state, cards: [...state.cards, newCard] };
    }

    case 'UPDATE_CARD': {
      const updated = action.payload;
      return {
        ...state,
        cards: state.cards.map(c => (c.id === updated.id ? updated : c)),
      };
    }

    case 'DELETE_CARD': {
      return {
        ...state,
        cards: state.cards.filter(c => c.id !== action.payload.id),
      };
    }

    case 'MOVE_CARD': {
      const { cardId, toColumnId, toIndex } = action.payload;
      const card = state.cards.find(c => c.id === cardId);
      if (!card) return state;

      // Remove card from current position
      const withoutCard = state.cards.filter(c => c.id !== cardId);

      // Get cards in target column and insert at index
      const targetCards = withoutCard
        .filter(c => c.columnId === toColumnId)
        .sort((a, b) => a.order - b.order);

      targetCards.splice(toIndex, 0, { ...card, columnId: toColumnId });

      // Reassign orders in target column
      const reordered = targetCards.map((c, i) => ({ ...c, order: i }));

      // Rebuild full card list
      const otherCards = withoutCard.filter(c => c.columnId !== toColumnId);
      return { ...state, cards: [...otherCards, ...reordered] };
    }

    case 'REORDER_CARD': {
      const { columnId, cardId, toIndex } = action.payload;

      const columnCards = state.cards
        .filter(c => c.columnId === columnId)
        .sort((a, b) => a.order - b.order);

      const cardIndex = columnCards.findIndex(c => c.id === cardId);
      if (cardIndex === -1) return state;

      const [moved] = columnCards.splice(cardIndex, 1);
      columnCards.splice(toIndex, 0, moved);

      const reordered = columnCards.map((c, i) => ({ ...c, order: i }));
      const otherCards = state.cards.filter(c => c.columnId !== columnId);
      return { ...state, cards: [...otherCards, ...reordered] };
    }

    case 'LOAD_STATE':
      return action.payload;

    default:
      return state;
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npx vitest run src/context/__tests__/boardReducer.test.ts`
Expected: ALL PASS

**Step 5: Commit**

```bash
git add src/context/
git commit -m "feat: implement board reducer with card CRUD and reordering"
```

---

### Task 4: LocalStorage Hook

**Files:**
- Create: `src/hooks/useLocalStorage.ts`
- Test: `src/hooks/__tests__/useLocalStorage.test.ts`

**Step 1: Write failing test**

Create `src/hooks/__tests__/useLocalStorage.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { loadState, saveState } from '../useLocalStorage';
import { DEFAULT_STATE } from '../../types';

const STORAGE_KEY = 'kanban-board-state';

describe('useLocalStorage helpers', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('loadState returns null when nothing stored', () => {
    expect(loadState()).toBeNull();
  });

  it('saveState and loadState roundtrip', () => {
    saveState(DEFAULT_STATE);
    const loaded = loadState();
    expect(loaded).toEqual(DEFAULT_STATE);
  });

  it('loadState returns null on corrupt data', () => {
    localStorage.setItem(STORAGE_KEY, 'not-json');
    expect(loadState()).toBeNull();
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npx vitest run src/hooks/__tests__/useLocalStorage.test.ts`
Expected: FAIL

**Step 3: Implement**

Create `src/hooks/useLocalStorage.ts`:

```typescript
import type { BoardState } from '../types';

const STORAGE_KEY = 'kanban-board-state';

export function loadState(): BoardState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as BoardState;
  } catch {
    return null;
  }
}

export function saveState(state: BoardState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
```

**Step 4: Run test to verify it passes**

Run: `npx vitest run src/hooks/__tests__/useLocalStorage.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add src/hooks/
git commit -m "feat: add LocalStorage persistence helpers"
```

---

### Task 5: Board Context Provider

**Files:**
- Create: `src/context/BoardContext.tsx`

**Step 1: Implement the context provider**

Create `src/context/BoardContext.tsx`:

```tsx
import { createContext, useContext, useReducer, useEffect, type ReactNode, type Dispatch } from 'react';
import { boardReducer } from './boardReducer';
import { loadState, saveState } from '../hooks/useLocalStorage';
import { DEFAULT_STATE, type BoardState, type BoardAction } from '../types';

type BoardContextType = {
  state: BoardState;
  dispatch: Dispatch<BoardAction>;
};

const BoardContext = createContext<BoardContextType | null>(null);

export function BoardProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(boardReducer, DEFAULT_STATE, () => {
    return loadState() ?? DEFAULT_STATE;
  });

  useEffect(() => {
    saveState(state);
  }, [state]);

  return (
    <BoardContext.Provider value={{ state, dispatch }}>
      {children}
    </BoardContext.Provider>
  );
}

export function useBoardContext(): BoardContextType {
  const ctx = useContext(BoardContext);
  if (!ctx) throw new Error('useBoardContext must be used within BoardProvider');
  return ctx;
}
```

**Step 2: Verify build**

Run: `npx tsc --noEmit`
Expected: No type errors

**Step 3: Commit**

```bash
git add src/context/BoardContext.tsx
git commit -m "feat: add BoardProvider context with LocalStorage sync"
```

---

### Task 6: Card Component

**Files:**
- Create: `src/components/Card.tsx`
- Create: `src/components/Card.module.css`

**Step 1: Implement the Card component**

Create `src/components/Card.module.css`:

```css
.card {
  background: #fff;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  cursor: grab;
  transition: box-shadow 0.2s;
}

.card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
}

.dragging {
  opacity: 0.5;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.title {
  font-size: 14px;
  font-weight: 500;
  margin: 0 0 8px;
  color: #1a1a1a;
}

.labels {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 6px;
}

.label {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px;
  color: #fff;
  font-weight: 500;
}

.dueDate {
  font-size: 12px;
  color: #666;
}

.overdue {
  color: #EF4444;
  font-weight: 500;
}
```

Create `src/components/Card.tsx`:

```tsx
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
```

**Step 2: Verify build**

Run: `npx tsc --noEmit`
Expected: No type errors

**Step 3: Commit**

```bash
git add src/components/Card.tsx src/components/Card.module.css
git commit -m "feat: add draggable Card component with labels and due date"
```

---

### Task 7: Column Component

**Files:**
- Create: `src/components/Column.tsx`
- Create: `src/components/Column.module.css`

**Step 1: Implement the Column component**

Create `src/components/Column.module.css`:

```css
.column {
  background: #f1f3f5;
  border-radius: 12px;
  padding: 12px;
  width: 300px;
  min-width: 300px;
  max-height: calc(100vh - 100px);
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding: 0 4px;
}

.title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.count {
  font-size: 13px;
  color: #888;
  background: #e0e0e0;
  border-radius: 10px;
  padding: 1px 8px;
}

.cards {
  flex: 1;
  overflow-y: auto;
  min-height: 40px;
}

.addButton {
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  padding: 8px;
  font-size: 14px;
  border-radius: 8px;
  margin-top: 8px;
  text-align: left;
}

.addButton:hover {
  background: #e0e0e0;
  color: #333;
}

.addInput {
  width: 100%;
  padding: 8px;
  border: 2px solid #3B82F6;
  border-radius: 8px;
  font-size: 14px;
  margin-top: 8px;
  box-sizing: border-box;
  outline: none;
}
```

Create `src/components/Column.tsx`:

```tsx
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
```

**Step 2: Verify build**

Run: `npx tsc --noEmit`
Expected: No type errors

**Step 3: Commit**

```bash
git add src/components/Column.tsx src/components/Column.module.css
git commit -m "feat: add Column component with inline card creation"
```

---

### Task 8: Card Modal Component

**Files:**
- Create: `src/components/CardModal.tsx`
- Create: `src/components/CardModal.module.css`

**Step 1: Implement the modal styles**

Create `src/components/CardModal.module.css`:

```css
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  width: 480px;
  max-width: 90vw;
  max-height: 85vh;
  overflow-y: auto;
}

.titleInput {
  width: 100%;
  font-size: 18px;
  font-weight: 600;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 4px 0;
  margin-bottom: 16px;
  outline: none;
  box-sizing: border-box;
}

.titleInput:focus {
  border-bottom-color: #3B82F6;
}

.section {
  margin-bottom: 16px;
}

.sectionLabel {
  font-size: 12px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  margin-bottom: 8px;
}

.description {
  width: 100%;
  min-height: 80px;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 8px;
  font-size: 14px;
  resize: vertical;
  font-family: inherit;
  box-sizing: border-box;
  outline: none;
}

.description:focus {
  border-color: #3B82F6;
}

.dateInput {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 14px;
  outline: none;
}

.dateInput:focus {
  border-color: #3B82F6;
}

.labels {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.labelChip {
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 12px;
  color: #fff;
  cursor: pointer;
  border: 2px solid transparent;
  font-weight: 500;
}

.labelChipSelected {
  border-color: #1a1a1a;
}

.actions {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.saveButton {
  background: #3B82F6;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 20px;
  font-size: 14px;
  cursor: pointer;
  font-weight: 500;
}

.saveButton:hover {
  background: #2563EB;
}

.deleteButton {
  background: none;
  border: 1px solid #EF4444;
  color: #EF4444;
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
}

.deleteButton:hover {
  background: #FEE2E2;
}
```

**Step 2: Implement the modal component**

Create `src/components/CardModal.tsx`:

```tsx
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
```

**Step 3: Verify build**

Run: `npx tsc --noEmit`
Expected: No type errors

**Step 4: Commit**

```bash
git add src/components/CardModal.tsx src/components/CardModal.module.css
git commit -m "feat: add CardModal for editing card details, labels, and due date"
```

---

### Task 9: Board Component (DnD Orchestration)

**Files:**
- Create: `src/components/Board.tsx`
- Create: `src/components/Board.module.css`

**Step 1: Implement the board styles**

Create `src/components/Board.module.css`:

```css
.board {
  display: flex;
  gap: 16px;
  padding: 24px;
  overflow-x: auto;
  height: calc(100vh - 80px);
  align-items: flex-start;
}
```

**Step 2: Implement the Board component**

Create `src/components/Board.tsx`:

```tsx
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
```

**Step 3: Verify build**

Run: `npx tsc --noEmit`
Expected: No type errors

**Step 4: Commit**

```bash
git add src/components/Board.tsx src/components/Board.module.css
git commit -m "feat: add Board component with @dnd-kit drag-and-drop orchestration"
```

---

### Task 10: Wire Up App + Global Styles

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.css` (or create `src/App.module.css`)
- Modify: `src/index.css`

**Step 1: Update App.tsx**

Replace `src/App.tsx` contents:

```tsx
import { BoardProvider } from './context/BoardContext';
import { Board } from './components/Board';
import './index.css';

function App() {
  return (
    <BoardProvider>
      <header className="app-header">
        <h1>Kanban Board</h1>
      </header>
      <Board />
    </BoardProvider>
  );
}

export default App;
```

**Step 2: Update global styles**

Replace `src/index.css` contents:

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #e8ecf1;
  color: #1a1a1a;
  min-height: 100vh;
}

.app-header {
  padding: 16px 24px;
  background: #fff;
  border-bottom: 1px solid #ddd;
}

.app-header h1 {
  font-size: 20px;
  font-weight: 700;
  color: #333;
}
```

**Step 3: Remove unused files**

Delete `src/App.css` (Vite scaffold default — no longer needed) and remove any Vite logo/assets imports.

**Step 4: Verify the app runs**

Run: `npm run dev`
Expected: App opens in browser with 3 empty columns: Todo, In Progress, Done.

**Step 5: Run all tests**

Run: `npx vitest run`
Expected: ALL tests pass.

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: wire up App with BoardProvider and global styles"
```

---

### Task 11: Smoke Test — End to End Verification

**Step 1: Run dev server and manually verify**

Run: `npm run dev`

Verify in browser:
- [ ] 3 columns visible: Todo, In Progress, Done
- [ ] Click "+ Add card" — inline input appears
- [ ] Type title and press Enter — card appears
- [ ] Drag card between columns — card moves
- [ ] Drag card within column — card reorders
- [ ] Click card — modal opens with title, description, labels, due date
- [ ] Toggle labels — label chips appear on card
- [ ] Set due date — date appears on card
- [ ] Delete card — card disappears
- [ ] Refresh page — all data persists

**Step 2: Run full test suite**

Run: `npx vitest run`
Expected: ALL pass

**Step 3: Build for production**

Run: `npm run build`
Expected: Build succeeds, output in `dist/`

**Step 4: Final commit**

If any fixes were needed during smoke testing, commit them:
```bash
git add -A
git commit -m "fix: smoke test fixes"
```
