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
