import { GridPosition, Direction } from '../types';
import { MAZE_COLS, MAZE_ROWS } from '../data/constants';
import { isWalkable, getDirectionVector, distance } from './grid';

export function getBestDirection(
  maze: number[][],
  currentPos: GridPosition,
  target: GridPosition,
  allowedDirections: Direction[],
  currentDirection: Direction,
  canReverse: boolean = false
): Direction {
  const opposite = currentDirection === Direction.UP ? Direction.DOWN :
    currentDirection === Direction.DOWN ? Direction.UP :
    currentDirection === Direction.LEFT ? Direction.RIGHT :
    currentDirection === Direction.RIGHT ? Direction.LEFT :
    Direction.NONE;

  let bestDir = currentDirection;
  let bestDist = Infinity;

  const dirs = allowedDirections.length > 0 ? allowedDirections :
    [Direction.UP, Direction.RIGHT, Direction.DOWN, Direction.LEFT];

  for (const dir of dirs) {
    if (dir === opposite && !canReverse) continue;

    const vec = getDirectionVector(dir);
    const newCol = currentPos.col + vec.col;
    const newRow = currentPos.row + vec.row;

    if (newCol < 0 || newCol >= MAZE_COLS || newRow < 0 || newRow >= MAZE_ROWS) continue;

    if (isWalkable(maze, newCol, newRow)) {
      const dist = distance({ col: newCol, row: newRow }, target);
      if (dist < bestDist) {
        bestDist = dist;
        bestDir = dir;
      }
    }
  }

  return bestDir;
}

export function getRandomDirection(
  maze: number[][],
  currentPos: GridPosition,
  currentDirection: Direction,
  canReverse: boolean = false
): Direction {
  const opposite = currentDirection === Direction.UP ? Direction.DOWN :
    currentDirection === Direction.DOWN ? Direction.UP :
    currentDirection === Direction.LEFT ? Direction.RIGHT :
    currentDirection === Direction.RIGHT ? Direction.LEFT :
    Direction.NONE;

  const possibleDirections: Direction[] = [];

  for (const dir of [Direction.UP, Direction.RIGHT, Direction.DOWN, Direction.LEFT]) {
    if (dir === opposite && !canReverse) continue;

    const vec = getDirectionVector(dir);
    const newCol = currentPos.col + vec.col;
    const newRow = currentPos.row + vec.row;

    if (isWalkable(maze, newCol, newRow)) {
      possibleDirections.push(dir);
    }
  }

  if (possibleDirections.length === 0) {
    return currentDirection;
  }

  return possibleDirections[Math.floor(Math.random() * possibleDirections.length)];
}
