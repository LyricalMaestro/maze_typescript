import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import MazeGrid from './components/MazeGrid';
import { deltas, DirectionKey, generateMaze, isWalkable } from './lib/maze';
import { Maze, Point } from './types';

const SIZE_OPTIONS = [10, 20, 30, 40] as const;
const GOAL_REGENERATION_DELAY_MS = 800;

type SizeOption = (typeof SIZE_OPTIONS)[number];

function isWithinGrid(value: number, size: number): boolean {
  return value >= 0 && value < size;
}

function App() {
  const initialMaze = useMemo(() => generateMaze(10), []);
  const [size, setSize] = useState<SizeOption>(10);
  const [maze, setMaze] = useState<Maze>(initialMaze);
  const [player, setPlayer] = useState<Point>({ ...initialMaze.start });
  const [message, setMessage] = useState<string | null>(null);
  const regenTimerRef = useRef<number | null>(null);

  const regenerateMaze = useCallback(
    (nextSize: SizeOption | number) => {
      if (regenTimerRef.current !== null) {
        window.clearTimeout(regenTimerRef.current);
        regenTimerRef.current = null;
      }
      const freshMaze = generateMaze(nextSize);
      setMaze(freshMaze);
      setPlayer({ ...freshMaze.start });
      setMessage(null);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (regenTimerRef.current !== null) {
        window.clearTimeout(regenTimerRef.current);
      }
    };
  }, []);

  const handleGoalReached = useCallback(() => {
    setMessage('ゴール！新しい迷路を生成します。');
    if (regenTimerRef.current !== null) {
      window.clearTimeout(regenTimerRef.current);
    }
    regenTimerRef.current = window.setTimeout(() => {
      regenerateMaze(size);
      regenTimerRef.current = null;
    }, GOAL_REGENERATION_DELAY_MS);
  }, [regenerateMaze, size]);

  useEffect(() => {
    setPlayer({ ...maze.start });
  }, [maze]);

  const movePlayer = useCallback(
    (delta: Point) => {
      setPlayer((current) => {
        const nextRow = current.row + delta.row;
        const nextCol = current.col + delta.col;
        if (!isWithinGrid(nextRow, maze.size) || !isWithinGrid(nextCol, maze.size)) {
          return current;
        }
        const targetCell = maze.grid[nextRow][nextCol];
        if (!isWalkable(targetCell)) {
          return current;
        }
        if (targetCell === 'goal') {
          handleGoalReached();
        }
        return { row: nextRow, col: nextCol };
      });
    },
    [maze, handleGoalReached]
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const key = event.key as DirectionKey;
      if (key in deltas) {
        event.preventDefault();
        movePlayer(deltas[key]);
      }
    },
    [movePlayer]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleSizeChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      const newSize = Number(event.target.value) as SizeOption;
      setSize(newSize);
      regenerateMaze(newSize);
    },
    [regenerateMaze]
  );

  const handleRegenerateClick = useCallback(() => {
    regenerateMaze(size);
  }, [regenerateMaze, size]);

  const touchControls = useMemo(
    () => [
      { label: '^', key: 'ArrowUp' as DirectionKey },
      { label: '<', key: 'ArrowLeft' as DirectionKey },
      { label: 'v', key: 'ArrowDown' as DirectionKey },
      { label: '>', key: 'ArrowRight' as DirectionKey }
    ],
    []
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1 className="app-title">Maze Runner</h1>
        <p className="app-subtitle">矢印キーでプレイヤーを操作してゴールを目指してください。</p>
      </header>

      <section className="control-panel">
        <label className="control">
          <span className="control-label">迷路サイズ</span>
          <select value={size} onChange={handleSizeChange} className="control-select">
            {SIZE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option} x {option}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={handleRegenerateClick} className="control-button">
          迷路を再生成
        </button>
      </section>

      {message && <div className="status-banner">{message}</div>}

      <MazeGrid maze={maze} player={player} />

      <section className="hint">
        <p>矢印キーまたは下のボタンでも移動できます。</p>
      </section>

      <section className="touch-controls" aria-hidden={true}>
        {touchControls.map(({ label, key }) => (
          <button
            key={key}
            type="button"
            className={`touch-button touch-${key.toLowerCase()}`}
            onClick={() => movePlayer(deltas[key])}
          >
            {label}
          </button>
        ))}
      </section>
    </div>
  );
}

export default App;
