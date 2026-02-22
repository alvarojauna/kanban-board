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
