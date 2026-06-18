import { Ghost } from './Ghost';
import { GhostName, GridPosition } from '../types';
import { COLORS } from '../data/constants';
import { distance } from '../utils/grid';

export class Clyde extends Ghost {
  constructor(scene: Phaser.Scene, maze: number[][], startCol: number, startRow: number) {
    super(scene, maze, GhostName.CLYDE, COLORS.ORANGE, { col: 0, row: 30 }, startCol, startRow, 5000);
  }

  protected calculateChaseTarget(pacmanPos: GridPosition): GridPosition {
    const dist = distance(
      { col: this.gridPosition.col, row: this.gridPosition.row },
      pacmanPos
    );

    if (dist > 8) {
      return { col: pacmanPos.col, row: pacmanPos.row };
    } else {
      return this.scatterTarget;
    }
  }
}
