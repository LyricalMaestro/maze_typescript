import { CellType, Maze, MazeGrid, Point } from '../types';

const CARVE_DIRECTIONS: Array<Point> = [
  { row: -2, col: 0 },
  { row: 2, col: 0 },
  { row: 0, col: -2 },
  { row: 0, col: 2 }
];

const MOVE_DELTAS: Array<Point> = [
  { row: -1, col: 0 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
  { row: 0, col: 1 }
];

function randomOdd(size: number): number {
  const odds: number[] = [];
  for (let value = 1; value < size - 1; value += 2) {
    odds.push(value);
  }
  if (odds.length === 0) {
    return 1;
  }
  const index = Math.floor(Math.random() * odds.length);
  return odds[index];
}

function inBounds(size: number, row: number, col: number): boolean {
  return row > 0 && row < size - 1 && col > 0 && col < size - 1;
}

function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function carvePassages(grid: MazeGrid, start: Point): void {
  const size = grid.length;
  const stack: Point[] = [start];

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const directions = shuffle(CARVE_DIRECTIONS);

    let carved = false;
    for (const dir of directions) {
      const nextRow = current.row + dir.row;
      const nextCol = current.col + dir.col;
      if (inBounds(size, nextRow, nextCol) && grid[nextRow][nextCol] === 'wall') {
        const betweenRow = current.row + dir.row / 2;
        const betweenCol = current.col + dir.col / 2;
        grid[betweenRow][betweenCol] = 'floor';
        grid[nextRow][nextCol] = 'floor';
        stack.push({ row: nextRow, col: nextCol });
        carved = true;
        break;
      }
    }

    if (!carved) {
      stack.pop();
    }
  }
}

function findStart(grid: MazeGrid): Point {
  let candidate: Point | null = null;
  grid.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      if (cell !== 'wall') {
        if (!candidate || rowIndex + colIndex < candidate.row + candidate.col) {
          candidate = { row: rowIndex, col: colIndex };
        }
      }
    });
  });
  if (!candidate) {
    return { row: 1, col: 1 };
  }
  return candidate;
}

function findFarthestReachable(grid: MazeGrid, start: Point): Point {
  const size = grid.length;
  const visited = Array.from({ length: size }, () => Array(size).fill(false));
  const queue: Array<{ point: Point; dist: number }> = [{ point: start, dist: 0 }];
  visited[start.row][start.col] = true;

  let farthest = { point: start, dist: 0 };

  while (queue.length > 0) {
    const { point, dist } = queue.shift()!;
    if (dist > farthest.dist || (dist === farthest.dist && point.row + point.col > farthest.point.row + farthest.point.col)) {
      farthest = { point, dist };
    }

    for (const delta of MOVE_DELTAS) {
      const nextRow = point.row + delta.row;
      const nextCol = point.col + delta.col;
      if (
        nextRow >= 0 &&
        nextRow < size &&
        nextCol >= 0 &&
        nextCol < size &&
        !visited[nextRow][nextCol] &&
        grid[nextRow][nextCol] !== 'wall'
      ) {
        visited[nextRow][nextCol] = true;
        queue.push({ point: { row: nextRow, col: nextCol }, dist: dist + 1 });
      }
    }
  }

  return farthest.point;
}

function fallbackGoal(grid: MazeGrid, start: Point): Point {
  for (let row = 0; row < grid.length; row += 1) {
    for (let col = 0; col < grid[row].length; col += 1) {
      if (grid[row][col] !== 'wall' && (row !== start.row || col !== start.col)) {
        return { row, col };
      }
    }
  }
  return start;
}

export function generateMaze(size: number): Maze {
  const boundedSize = Math.max(5, size);
  const grid: MazeGrid = Array.from({ length: boundedSize }, () => Array<CellType>(boundedSize).fill('wall'));

  const carveStart = {
    row: randomOdd(boundedSize),
    col: randomOdd(boundedSize)
  };
  grid[carveStart.row][carveStart.col] = 'floor';
  carvePassages(grid, carveStart);

  const start = findStart(grid);
  let goal = findFarthestReachable(grid, start);
  if (goal.row === start.row && goal.col === start.col) {
    goal = fallbackGoal(grid, start);
  }

  const decoratedGrid = grid.map((row, rowIndex) =>
    row.map((cell, colIndex) => {
      if (rowIndex === start.row && colIndex === start.col) {
        return 'start';
      }
      if (rowIndex === goal.row && colIndex === goal.col) {
        return 'goal';
      }
      return cell;
    })
  );

  return {
    size: boundedSize,
    grid: decoratedGrid,
    start,
    goal
  };
}

export function isWalkable(cell: CellType): boolean {
  return cell === 'floor' || cell === 'start' || cell === 'goal';
}

export const deltas = {
  ArrowUp: { row: -1, col: 0 },
  ArrowDown: { row: 1, col: 0 },
  ArrowLeft: { row: 0, col: -1 },
  ArrowRight: { row: 0, col: 1 }
} as const;

export type DirectionKey = keyof typeof deltas;
