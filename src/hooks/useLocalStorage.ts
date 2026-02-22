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
