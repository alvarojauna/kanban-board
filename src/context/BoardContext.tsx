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
