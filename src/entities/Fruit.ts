import Phaser from 'phaser';
import { Position, FruitType } from '../types';
import { TILE_SIZE, COLORS, HUD_HEIGHT } from '../data/constants';
import { gridToPixel } from '../utils/grid';

export class Fruit {
  scene: Phaser.Scene;
  sprite: Phaser.GameObjects.Graphics;
  position: Position;
  gridCol: number;
  gridRow: number;
  fruitType: FruitType;
  points: number;
  color: number;
  isEaten: boolean = false;
  displayTimer: number = 0;
  maxDisplayTime: number = 10000;

  constructor(
    scene: Phaser.Scene,
    col: number,
    row: number,
    fruitType: FruitType,
    points: number,
    color: number
  ) {
    this.scene = scene;
    this.gridCol = col;
    this.gridRow = row;
    const pos = gridToPixel(col, row);
    this.position = { x: pos.x, y: pos.y + HUD_HEIGHT };
    this.fruitType = fruitType;
    this.points = points;
    this.color = color;
    this.sprite = scene.add.graphics();
    this.sprite.setDepth(5);
    this.draw();
  }

  update(delta: number): boolean {
    if (this.isEaten) return false;
    this.displayTimer += delta;
    if (this.displayTimer >= this.maxDisplayTime) {
      this.destroy();
      return false;
    }
    return true;
  }

  draw(): void {
    this.sprite.clear();
    if (this.isEaten) return;

    const x = this.position.x;
    const y = this.position.y;

    switch (this.fruitType) {
      case FruitType.CHERRY:
        this.sprite.fillStyle(0xff0000, 1);
        this.sprite.fillCircle(x - 2, y + 2, 3);
        this.sprite.fillCircle(x + 2, y + 2, 3);
        this.sprite.lineStyle(1, 0x8B4513, 1);
        this.sprite.beginPath();
        this.sprite.moveTo(x - 2, y - 1);
        this.sprite.lineTo(x, y - 4);
        this.sprite.lineTo(x + 2, y - 1);
        this.sprite.strokePath();
        break;

      case FruitType.STRAWBERRY:
        this.sprite.fillStyle(0xff69b4, 1);
        this.sprite.fillTriangle(x, y - 3, x - 3, y + 3, x + 3, y + 3);
        this.sprite.fillStyle(0x00ff00, 1);
        this.sprite.fillRect(x - 2, y - 4, 4, 2);
        break;

      case FruitType.ORANGE:
        this.sprite.fillStyle(0xffb852, 1);
        this.sprite.fillCircle(x, y, 4);
        this.sprite.fillStyle(0x00ff00, 1);
        this.sprite.fillRect(x - 1, y - 5, 2, 2);
        break;

      case FruitType.APPLE:
        this.sprite.fillStyle(0xff0000, 1);
        this.sprite.fillCircle(x, y + 1, 4);
        this.sprite.fillStyle(0x8B4513, 1);
        this.sprite.fillRect(x - 1, y - 4, 2, 3);
        break;

      case FruitType.MELON:
        this.sprite.fillStyle(0x00ff00, 1);
        this.sprite.fillCircle(x, y, 5);
        this.sprite.lineStyle(1, 0x008000, 1);
        this.sprite.strokeCircle(x, y, 5);
        break;

      case FruitType.GALAXIAN:
        this.sprite.fillStyle(0x00ffff, 1);
        this.sprite.fillTriangle(x, y - 4, x - 4, y + 2, x + 4, y + 2);
        this.sprite.fillStyle(0xff0000, 1);
        this.sprite.fillRect(x - 2, y + 2, 4, 2);
        break;

      default:
        this.sprite.fillStyle(this.color, 1);
        this.sprite.fillCircle(x, y, 4);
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
