import Phaser from 'phaser';
import { Position, PowerUpType } from '../types';
import { TILE_SIZE, COLORS, HUD_HEIGHT } from '../data/constants';
import { gridToPixel } from '../utils/grid';

export class PowerUp {
  scene: Phaser.Scene;
  sprite: Phaser.GameObjects.Graphics;
  position: Position;
  gridCol: number;
  gridRow: number;
  powerUpType: PowerUpType;
  isCollected: boolean = false;
  displayTimer: number = 0;
  maxDisplayTime: number = 15000;
  glowTimer: number = 0;

  constructor(scene: Phaser.Scene, col: number, row: number, type: PowerUpType) {
    this.scene = scene;
    this.gridCol = col;
    this.gridRow = row;
    const pos = gridToPixel(col, row);
    this.position = { x: pos.x, y: pos.y + HUD_HEIGHT };
    this.powerUpType = type;
    this.sprite = scene.add.graphics();
    this.sprite.setDepth(5);
    this.draw();
  }

  update(delta: number): boolean {
    if (this.isCollected) return false;
    this.displayTimer += delta;
    this.glowTimer += delta;
    if (this.displayTimer >= this.maxDisplayTime) {
      this.destroy();
      return false;
    }
    this.draw();
    return true;
  }

  draw(): void {
    this.sprite.clear();
    if (this.isCollected) return;

    const x = this.position.x;
    const y = this.position.y;
    const glow = 0.5 + Math.sin(this.glowTimer / 200) * 0.5;

    switch (this.powerUpType) {
      case PowerUpType.SPEED_BOOST:
        this.sprite.fillStyle(0x00ff00, 0.3 + glow * 0.3);
        this.sprite.fillCircle(x, y, 6);
        this.sprite.fillStyle(0x00ff00, 1);
        this.sprite.fillTriangle(x + 4, y, x - 2, y - 3, x - 2, y + 3);
        break;

      case PowerUpType.SHIELD:
        this.sprite.fillStyle(0x0088ff, 0.3 + glow * 0.3);
        this.sprite.fillCircle(x, y, 6);
        this.sprite.lineStyle(2, 0x0088ff, 1);
        this.sprite.strokeCircle(x, y, 5);
        this.sprite.fillStyle(0xffffff, 0.8);
        this.sprite.fillRect(x - 1, y - 3, 2, 6);
        break;

      case PowerUpType.TELEPORT:
        this.sprite.fillStyle(0xff00ff, 0.3 + glow * 0.3);
        this.sprite.fillCircle(x, y, 6);
        this.sprite.fillStyle(0xff00ff, 1);
        this.sprite.fillCircle(x - 2, y, 2);
        this.sprite.fillCircle(x + 2, y, 2);
        this.sprite.lineStyle(1, 0xff00ff, 0.5);
        this.sprite.beginPath();
        this.sprite.moveTo(x - 2, y);
        this.sprite.lineTo(x + 2, y);
        this.sprite.strokePath();
        break;
    }
  }

  collect(): PowerUpType | null {
    if (this.isCollected) return null;
    this.isCollected = true;
    this.sprite.clear();
    return this.powerUpType;
  }

  destroy(): void {
    this.sprite.destroy();
  }
}
