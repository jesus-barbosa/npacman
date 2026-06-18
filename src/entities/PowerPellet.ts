import Phaser from 'phaser';
import { Position } from '../types';
import { TILE_SIZE, COLORS, HUD_HEIGHT } from '../data/constants';
import { gridToPixel } from '../utils/grid';

export class PowerPellet {
  scene: Phaser.Scene;
  sprite: Phaser.GameObjects.Graphics;
  position: Position;
  gridCol: number;
  gridRow: number;
  isEaten: boolean = false;
  pulseTimer: number = 0;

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

  update(delta: number): void {
    if (this.isEaten) return;
    this.pulseTimer += delta / 1000;
    this.draw();
  }

  draw(): void {
    this.sprite.clear();
    if (!this.isEaten) {
      const pulse = 0.5 + Math.sin(this.pulseTimer * 4) * 0.5;
      const size = 4 + pulse * 2;
      this.sprite.fillStyle(COLORS.POWER_PELLET, 0.5 + pulse * 0.5);
      this.sprite.fillCircle(this.position.x, this.position.y, size);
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
