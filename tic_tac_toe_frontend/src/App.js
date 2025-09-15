import React, { useEffect, useMemo, useState } from 'react';
import './App.css';

/**
 * Ocean Professional theme constants
 */
const THEME = {
  primary: '#2563EB',
  secondary: '#F59E0B',
  success: '#F59E0B',
  error: '#EF4444',
  background: '#f9fafb',
  surface: '#ffffff',
  text: '#111827',
};

/**
 * Helpers and game logic
 */

// Determine if there is a winner; returns {winner: 'X'|'O'|null, line: [i,j,k] | null}
function calculateWinner(squares) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
    [0, 4, 8], [2, 4, 6],            // diags
  ];
  for (const [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] };
    }
  }
  return { winner: null, line: null };
}

// Simple AI that tries to win, block, take center, corners, then sides
function computeAIMove(squares, ai = 'O', human = 'X') {
  const emptyIndices = squares
    .map((v, idx) => (v ? null : idx))
    .filter((v) => v !== null);

  if (emptyIndices.length === 0) return null;

  // Try to win
  for (const idx of emptyIndices) {
    const copy = squares.slice();
    copy[idx] = ai;
    if (calculateWinner(copy).winner === ai) return idx;
  }
  // Try to block human
  for (const idx of emptyIndices) {
    const copy = squares.slice();
    copy[idx] = human;
    if (calculateWinner(copy).winner === human) return idx;
  }
  // Take center
  if (emptyIndices.includes(4)) return 4;
  // Take a corner
  const corners = [0, 2, 6, 8].filter((i) => emptyIndices.includes(i));
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  // Take a side
  const sides = [1, 3, 5, 7].filter((i) => emptyIndices.includes(i));
  if (sides.length) return sides[Math.floor(Math.random() * sides.length)];

  return emptyIndices[0];
}

/**
 * UI Components
 */

function Header({ themeMode, onToggleTheme }) {
  return (
    <div className="topbar">
      <div className="brand">
        <div className="logo-dot" />
        <span className="brand-name">TicTac</span>
        <span className="brand-accent">Ocean</span>
      </div>
      <button className="btn ghost" onClick={onToggleTheme} aria-label="Toggle theme">
        {themeMode === 'light' ? '🌙 Dark' : '☀️ Light'}
      </button>
    </div>
  );
}

function ModeSelector({ mode, setMode, firstPlayer, setFirstPlayer }) {
  return (
    <div className="panel">
      <div className="panel-row">
        <div className="field">
          <label className="label">Game Mode</label>
          <div className="segmented">
            <button
              className={`seg ${mode === 'pvp' ? 'active' : ''}`}
              onClick={() => setMode('pvp')}
            >
              Player vs Player
            </button>
            <button
              className={`seg ${mode === 'ai' ? 'active' : ''}`}
              onClick={() => setMode('ai')}
            >
              Player vs AI
            </button>
          </div>
        </div>
        {mode === 'ai' && (
          <div className="field">
            <label className="label">First Move</label>
            <div className="segmented">
              <button
                className={`seg ${firstPlayer === 'human' ? 'active' : ''}`}
                onClick={() => setFirstPlayer('human')}
              >
                You (X)
              </button>
              <button
                className={`seg ${firstPlayer === 'ai' ? 'active' : ''}`}
                onClick={() => setFirstPlayer('ai')}
              >
                AI (X)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Scoreboard({ scores }) {
  return (
    <div className="scoreboard">
      <div className="score x">
        <span className="score-label">X</span>
        <span className="score-value">{scores.X}</span>
      </div>
      <div className="score o">
        <span className="score-label">O</span>
        <span className="score-value">{scores.O}</span>
      </div>
      <div className="score tie">
        <span className="score-label">Draw</span>
        <span className="score-value">{scores.draws}</span>
      </div>
    </div>
  );
}

function StatusBar({ status, onReset, onUndo, canUndo }) {
  return (
    <div className="statusbar">
      <div className={`status ${status.type}`}>{status.message}</div>
      <div className="status-actions">
        <button className="btn secondary" onClick={onUndo} disabled={!canUndo}>
          ⟲ Undo
        </button>
        <button className="btn primary" onClick={onReset}>
          ↻ New Round
        </button>
      </div>
    </div>
  );
}

function Square({ value, onClick, highlight }) {
  return (
    <button
      className={`square ${highlight ? 'highlight' : ''}`}
      onClick={onClick}
      aria-label={`Square ${value ? value : 'empty'}`}
    >
      {value}
    </button>
  );
}

function Board({ squares, onPlay, highlightLine }) {
  const renderSquare = (i) => (
    <Square
      key={i}
      value={squares[i]}
      onClick={() => onPlay(i)}
      highlight={highlightLine?.includes(i)}
    />
  );
  return (
    <div className="board">
      {[0, 1, 2].map((r) => (
        <div className="board-row" key={r}>
          {renderSquare(r * 3)}
          {renderSquare(r * 3 + 1)}
          {renderSquare(r * 3 + 2)}
        </div>
      ))}
    </div>
  );
}

/**
 * PUBLIC_INTERFACE
 * Main App component for Tic Tac Toe
 */
function App() {
  const [themeMode, setThemeMode] = useState('light');
  const [mode, setMode] = useState('ai'); // 'ai' | 'pvp'
  const [firstPlayer, setFirstPlayer] = useState('human'); // when AI: 'human' or 'ai'
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [step, setStep] = useState(0);
  const [xIsNext, setXIsNext] = useState(true);
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const currentSquares = history[step];

  // Apply theme to document
  useEffect(() => {
    document.body.style.background = THEME.background;
    document.body.style.color = THEME.text;
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--ocean-primary', THEME.primary);
    document.documentElement.style.setProperty('--ocean-secondary', THEME.secondary);
    document.documentElement.style.setProperty('--ocean-error', THEME.error);
    document.documentElement.style.setProperty('--ocean-bg', THEME.background);
    document.documentElement.style.setProperty('--ocean-surface', THEME.surface);
    document.documentElement.style.setProperty('--ocean-text', THEME.text);
    document.documentElement.setAttribute('data-theme', themeMode);
  }, [themeMode]);

  // Winner logic
  const { winner, line } = useMemo(
    () => calculateWinner(currentSquares),
    [currentSquares]
  );
  const isBoardFull = useMemo(
    () => currentSquares.every((s) => s !== null),
    [currentSquares]
  );
  const isGameOver = winner || isBoardFull;

  // Update scores when game ends
  useEffect(() => {
    if (!isGameOver) return;
    setScores((prev) => {
      if (winner === 'X') return { ...prev, X: prev.X + 1 };
      if (winner === 'O') return { ...prev, O: prev.O + 1 };
      return { ...prev, draws: prev.draws + 1 };
    });
  }, [isGameOver, winner]);

  // AI move when it's AI's turn in 'ai' mode
  useEffect(() => {
    if (mode !== 'ai') return;
    if (isGameOver) return;

    const currentPlayer = xIsNext ? 'X' : 'O';
    const humanSymbol =
      firstPlayer === 'human' ? 'X' : 'O';
    const aiSymbol = humanSymbol === 'X' ? 'O' : 'X';

    if (currentPlayer !== aiSymbol) return;

    const timeout = setTimeout(() => {
      const move = computeAIMove(currentSquares, aiSymbol, humanSymbol);
      if (move !== null && currentSquares[move] === null) {
        handlePlay(move);
      }
    }, 400); // small delay for UX

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, xIsNext, currentSquares, isGameOver, firstPlayer]);

  function startNewRound(resetScores = false) {
    setHistory([Array(9).fill(null)]);
    setStep(0);
    // Determine who starts based on mode and selection
    if (mode === 'ai') {
      const humanIsX = firstPlayer === 'human';
      setXIsNext(true); // X always starts; X is human if human first
      if (!humanIsX) {
        // AI is X and should move first after render
        // defer AI move via effect by leaving board empty and xIsNext true
      }
    } else {
      setXIsNext(true);
    }
    if (resetScores) {
      setScores({ X: 0, O: 0, draws: 0 });
    }
  }

  function jumpTo(moveIndex) {
    setStep(moveIndex);
    setXIsNext(moveIndex % 2 === 0);
  }

  function handlePlay(i) {
    if (winner || currentSquares[i]) return;
    const nextSquares = currentSquares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    const nextHistory = history.slice(0, step + 1).concat([nextSquares]);
    setHistory(nextHistory);
    setStep(nextHistory.length - 1);
    setXIsNext(!xIsNext);
  }

  function handleUndo() {
    if (step === 0) return;
    // In AI mode, undo twice if last move was AI to give control back to player
    if (mode === 'ai') {
      const humanIsX = firstPlayer === 'human';
      const lastPlayer = (step % 2 === 1) ? 'X' : 'O';
      const aiSymbol = humanIsX ? 'O' : 'X';
      const decrement = lastPlayer === aiSymbol && step > 1 ? 2 : 1;
      const newStep = Math.max(0, step - decrement);
      jumpTo(newStep);
    } else {
      jumpTo(step - 1);
    }
  }

  const status = useMemo(() => {
    if (winner) {
      return { type: 'win', message: `Winner: ${winner} 🎉` };
    }
    if (!winner && isBoardFull) {
      return { type: 'draw', message: "It's a draw." };
    }
    return { type: 'turn', message: `Next player: ${xIsNext ? 'X' : 'O'}` };
  }, [winner, isBoardFull, xIsNext]);

  // On mode or firstPlayer change, start a new round
  useEffect(() => {
    startNewRound(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, firstPlayer]);

  return (
    <div className="app-root">
      <Header
        themeMode={themeMode}
        onToggleTheme={() =>
          setThemeMode((m) => (m === 'light' ? 'dark' : 'light'))
        }
      />

      <main className="container">
        <div className="game-card">
          <div className="game-header">
            <div className="title-wrap">
              <h1 className="title">Tic Tac Toe</h1>
              <p className="subtitle">Modern • Ocean Professional</p>
            </div>
            <Scoreboard scores={scores} />
          </div>

          <ModeSelector
            mode={mode}
            setMode={setMode}
            firstPlayer={firstPlayer}
            setFirstPlayer={setFirstPlayer}
          />

          <StatusBar
            status={status}
            onReset={() => startNewRound(false)}
            onUndo={handleUndo}
            canUndo={step > 0}
          />

          <Board
            squares={currentSquares}
            onPlay={handlePlay}
            highlightLine={line}
          />

          <div className="history">
            <div className="history-title">History</div>
            <div className="history-list">
              {history.map((_, move) => {
                const desc = move ? `Go to move #${move}` : 'Go to game start';
                return (
                  <button
                    key={move}
                    className={`history-item ${move === step ? 'active' : ''}`}
                    onClick={() => jumpTo(move)}
                  >
                    {desc}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="footer-actions">
            <button className="btn danger" onClick={() => startNewRound(true)}>
              Reset Scores
            </button>
          </div>
        </div>
      </main>

      <footer className="footer">
        <span>Crafted with ♟ by Ocean Professional Theme</span>
      </footer>
    </div>
  );
}

export default App;
