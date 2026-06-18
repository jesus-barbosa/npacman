import { GridPosition, Direction, Position } from '../types';
import { TILE_SIZE, MAZE_COLS, MAZE_ROWS } from '../data/constants';

export function gridToPixel(col: number, row: number): Position {
  return {
    x: col * TILE_SIZE + TILE_SIZE / 2,
    y: row * TILE_SIZE + TILE_SIZE / 2,
  };
}

export function pixelToGrid(x: number, y: number): GridPosition {
  return {
    col: Math.floor(x / TILE_SIZE),
    row: Math.floor(y / TILE_SIZE),
  };
}

export function isAligned(pos: Position): boolean {
  const gridPos = pixelToGrid(pos.x, pos.y);
  const gridPixel = gridToPixel(gridPos.col, gridPos.row);
  return Math.abs(pos.x - gridPixel.x) < 1 && Math.abs(pos.y - gridPixel.y) < 1;
}

export function getDirectionVector(dir: Direction): GridPosition {
  switch (dir) {
    case Direction.UP: return { col: 0, row: -1 };
    case Direction.RIGHT: return { col: 1, row: 0 };
    case Direction.DOWN: return { col: 0, row: 1 };
    case Direction.LEFT: return { col: -1, row: 0 };
    default: return { col: 0, row: 0 };
  }
}

export function getOppositeDirection(dir: Direction): Direction {
  switch (dir) {
    case Direction.UP: return Direction.DOWN;
    case Direction.RIGHT: return Direction.LEFT;
    case Direction.DOWN: return Direction.UP;
    case Direction.LEFT: return Direction.RIGHT;
    default: return Direction.NONE;
  }
}

export function isWalkable(maze: number[][], col: number, row: number): boolean {
  if (col < 0 || col >= MAZE_COLS || row < 0 || row >= MAZE_ROWS) {
    return col >= 0 && col < MAZE_COLS && row >= 0 && row < MAZE_ROWS;
  }
  const tile = maze[row][col];
  return tile !== 1; // Not a wall
}

export function isWall(maze: number[][], col: number, row: number): boolean {
  if (row < 0 || row >= MAZE_ROWS || col < 0 || col >= MAZE_COLS) {
    return true;
  }
  return maze[row][col] === 1;
}

export function distance(a: GridPosition, b: GridPosition): number {
  const dx = a.col - b.col;
  const dy = a.row - b.row;
  return Math.sqrt(dx * dx + dy * dy);
}

export function wrapPosition(col: number): number {
  if (col < 0) return MAZE_COLS - 1;
  if (col >= MAZE_COLS) return 0;
  return col;
}
