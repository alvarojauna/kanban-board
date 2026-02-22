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
