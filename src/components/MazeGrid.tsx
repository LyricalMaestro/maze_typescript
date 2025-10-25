import { useMemo } from 'react';
import { Maze, Point } from '../types';

type MazeGridProps = {
  maze: Maze;
  player: Point;
};

function MazeGrid({ maze, player }: MazeGridProps) {
  const cells = useMemo(() => {
    return maze.grid.flatMap((row, rowIndex) =>
      row.map((cell, colIndex) => {
        const isPlayer = rowIndex === player.row && colIndex === player.col;
        const classes = ['cell', `cell-${cell}`];
        if (isPlayer) {
          classes.push('cell-player');
        }
        return (
          <div
            key={`${rowIndex}-${colIndex}`}
            className={classes.join(' ')}
            role="presentation"
            aria-hidden={true}
          >
            {isPlayer && <span className="player-token" />}
          </div>
        );
      })
    );
  }, [maze, player]);

  return (
    <div
      className="maze-grid"
      style={{ gridTemplateColumns: `repeat(${maze.size}, 1fr)` }}
      aria-label="迷路"
    >
      {cells}
    </div>
  );
}

export default MazeGrid;
