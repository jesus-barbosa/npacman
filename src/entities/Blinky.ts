import { Ghost } from './Ghost';
import { GhostName, GridPosition } from '../types';
import { COLORS } from '../data/constants';

export class Blinky extends Ghost {
  constructor(scene: Phaser.Scene, maze: number[][], startCol: number, startRow: number) {
    super(scene, maze, GhostName.BLINKY, COLORS.RED, { col: 25, row: 0 }, startCol, startRow, 0);
  }

  protected calculateChaseTarget(pacmanPos: GridPosition): GridPosition {
    return { col: pacmanPos.col, row: pacmanPos.row };
  }
}
