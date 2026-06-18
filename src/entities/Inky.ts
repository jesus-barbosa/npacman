import { Ghost } from './Ghost';
import { GhostName, GridPosition } from '../types';
import { COLORS } from '../data/constants';

export class Inky extends Ghost {
  constructor(scene: Phaser.Scene, maze: number[][], startCol: number, startRow: number) {
    super(scene, maze, GhostName.INKY, COLORS.CYAN, { col: 27, row: 30 }, startCol, startRow, 3000);
  }

  protected calculateChaseTarget(pacmanPos: GridPosition, blinkyPos?: GridPosition): GridPosition {
    if (!blinkyPos) {
      return { col: pacmanPos.col, row: pacmanPos.row };
    }

    const pivotX = pacmanPos.col + 2;
    const pivotY = pacmanPos.row;

    const dx = pivotX - blinkyPos.col;
    const dy = pivotY - blinkyPos.row;

    return {
      col: pivotX + dx,
      row: pivotY + dy,
    };
  }
}
