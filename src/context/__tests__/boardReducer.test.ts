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
