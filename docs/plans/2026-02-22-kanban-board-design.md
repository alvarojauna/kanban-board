# Kanban Board - Design Document

**Date:** 2026-02-22
**Status:** Approved

## Overview

Standalone project/task management kanban board. Users can create, organize, and track tasks across columns using drag-and-drop.

## Tech Stack

- **Framework:** React 18 + TypeScript
- **Build:** Vite
- **Drag-and-drop:** @dnd-kit (core + sortable)
- **Storage:** LocalStorage (no backend)
- **Styling:** CSS Modules

## Architecture

Single-page app with React Context + `useReducer` for state management. No routing needed.

```
prueba/
├── src/
│   ├── components/
│   │   ├── Board.tsx          # Main board layout, DnD context
│   │   ├── Column.tsx         # Single column (droppable zone)
│   │   ├── Card.tsx           # Draggable task card
│   │   └── CardModal.tsx      # Edit card details
│   ├── context/
│   │   └── BoardContext.tsx    # Global state: columns, cards, dispatch
│   ├── hooks/
│   │   └── useLocalStorage.ts # Persist state to LocalStorage
│   ├── types/
│   │   └── index.ts           # Card, Column, Label types
│   ├── App.tsx
│   └── main.tsx
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Data Model

```typescript
type Card = {
  id: string;
  title: string;
  description?: string;
  labels: Label[];
  dueDate?: string;       // ISO date string
  columnId: string;
  order: number;           // position within column
  createdAt: string;
};

type Label = {
  id: string;
  name: string;
  color: string;           // hex color
};

type Column = {
  id: string;
  title: string;           // "Todo", "In Progress", "Done"
  order: number;
};

type BoardState = {
  columns: Column[];
  cards: Card[];
  labels: Label[];         // predefined label palette
};
```

## Key Interactions

1. **Drag card between columns** - @dnd-kit DndContext wraps the board; columns are droppable, cards are draggable. On drop: update card.columnId and card.order, persist to LocalStorage.

2. **Reorder cards within column** - SortableContext from @dnd-kit/sortable handles reordering with smooth animations.

3. **Add new card** - "+" button at bottom of each column opens inline input. Creates card with crypto.randomUUID().

4. **Edit card** - Click card to open CardModal with fields: title, description, labels (toggle from palette), due date.

5. **Delete card** - Delete button inside the card modal.

## State Management

useReducer with actions:
- ADD_CARD, UPDATE_CARD, DELETE_CARD
- MOVE_CARD (cross-column), REORDER_CARD (within column)

useEffect syncs state to LocalStorage on every change. On load, initializes from LocalStorage or falls back to defaults (3 empty columns: Todo, In Progress, Done).

## Styling

CSS Modules, clean minimal design:
- Column background in light gray
- Cards as white elevated panels with subtle shadow
- Color-coded label chips on cards
- Visual drop indicator when dragging

## Out of Scope (v1)

- User auth
- Custom columns
- Multiple boards
- Backend/API
- Real-time collaboration
- Search/filter
