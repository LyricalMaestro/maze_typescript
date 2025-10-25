export type Point = {
  row: number;
  col: number;
};

export type CellType = 'wall' | 'floor' | 'start' | 'goal';

export type MazeGrid = CellType[][];

export interface Maze {
  size: number;
  grid: MazeGrid;
  start: Point;
  goal: Point;
}
