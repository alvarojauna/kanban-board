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
