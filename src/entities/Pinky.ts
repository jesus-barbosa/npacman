import { Ghost } from './Ghost';
import { GhostName, GridPosition, Direction } from '../types';
import { COLORS } from '../data/constants';
import { getDirectionVector, wrapPosition } from '../utils/grid';

export class Pinky extends Ghost {
  constructor(scene: Phaser.Scene, maze: number[][], startCol: number, startRow: number) {
    super(scene, maze, GhostName.PINKY, COLORS.PINK, { col: 2, row: 0 }, startCol, startRow, 1000);
  }

  protected calculateChaseTarget(pacmanPos: GridPosition, _blinkyPos?: GridPosition): GridPosition {
    return { col: pacmanPos.col + 4, row: pacmanPos.row };
  }
}
