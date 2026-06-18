import Phaser from 'phaser';
import { Position } from '../types';
import { TILE_SIZE, COLORS, HUD_HEIGHT } from '../data/constants';
import { gridToPixel } from '../utils/grid';

export class Dot {
  scene: Phaser.Scene;
  sprite: Phaser.GameObjects.Graphics;
  position: Position;
  gridCol: number;
  gridRow: number;
  isEaten: boolean = false;

  constructor(scene: Phaser.Scene, col: number, row: number) {
    this.scene = scene;
    this.gridCol = col;
    this.gridRow = row;
    const pos = gridToPixel(col, row);
    this.position = { x: pos.x, y: pos.y + HUD_HEIGHT };
    this.sprite = scene.add.graphics();
    this.sprite.setDepth(2);
    this.draw();
  }

  draw(): void {
    this.sprite.clear();
    if (!this.isEaten) {
      this.sprite.fillStyle(COLORS.DOT, 1);
      this.sprite.fillCircle(this.position.x, this.position.y, 2);
    }
  }

  eat(): boolean {
    if (this.isEaten) return false;
    this.isEaten = true;
    this.sprite.clear();
    return true;
  }

  destroy(): void {
    this.sprite.destroy();
  }
}
