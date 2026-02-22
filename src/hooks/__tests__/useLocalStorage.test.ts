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
