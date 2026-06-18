import Phaser from 'phaser';
import { Direction, Position, GridPosition } from '../types';
import { TILE_SIZE, COLORS, CANVAS_WIDTH, CANVAS_HEIGHT, HUD_HEIGHT } from '../data/constants';
import { gridToPixel, pixelToGrid, isAligned, getDirectionVector, wrapPosition } from '../utils/grid';
import { isWalkable } from '../utils/grid';

export class PacMan {
  scene: Phaser.Scene;
  sprite: Phaser.GameObjects.Graphics;
  position: Position;
  gridPosition: GridPosition;
  direction: Direction = Direction.LEFT;
  nextDirection: Direction = Direction.NONE;
  speed: number = 120;
  mouthAngle: number = 0;
  mouthDirection: number = 1;
  isDead: boolean = false;
  hasShield: boolean = false;
  shieldTimer: number = 0;
  hasSpeedBoost: boolean = false;
  speedBoostTimer: number = 0;
  private maze: number[][];

  constructor(scene: Phaser.Scene, maze: number[][], startCol: number, startRow: number) {
    this.scene = scene;
    this.maze = maze;
    const startPos = gridToPixel(startCol, startRow);
    this.position = { x: startPos.x, y: startPos.y + HUD_HEIGHT };
    this.gridPosition = { col: startCol, row: startRow };
    this.sprite = scene.add.graphics();
    this.sprite.setDepth(10);
  }

  setNextDirection(dir: Direction): void {
    this.nextDirection = dir;
  }

  setSpeed(speed: number): void {
    this.speed = this.hasSpeedBoost ? speed * 2 : speed;
  }

  activateSpeedBoost(duration: number): void {
    this.hasSpeedBoost = true;
    this.speedBoostTimer = duration;
    this.speed *= 2;
  }

  activateShield(duration: number): void {
    this.hasShield = true;
    this.shieldTimer = duration;
  }

  update(delta: number, maze: number[][]): void {
    if (this.isDead) return;

    this.maze = maze;

    if (this.hasSpeedBoost) {
      this.speedBoostTimer -= delta;
      if (this.speedBoostTimer <= 0) {
        this.hasSpeedBoost = false;
        this.speed /= 2;
      }
    }

    if (this.hasShield) {
      this.shieldTimer -= delta;
      if (this.shieldTimer <= 0) {
        this.hasShield = false;
      }
    }

    if (isAligned(this.position)) {
      this.gridPosition = pixelToGrid(this.position.x, this.position.y - HUD_HEIGHT);

      if (this.nextDirection !== Direction.NONE) {
        const vec = getDirectionVector(this.nextDirection);
        const newCol = wrapPosition(this.gridPosition.col + vec.col);
        const newRow = this.gridPosition.row + vec.row;

        if (isWalkable(maze, newCol, newRow)) {
          this.direction = this.nextDirection;
          this.nextDirection = Direction.NONE;
        }
      }

      const vec = getDirectionVector(this.direction);
      const newCol = wrapPosition(this.gridPosition.col + vec.col);
      const newRow = this.gridPosition.row + vec.row;

      if (!isWalkable(maze, newCol, newRow) && this.direction !== Direction.NONE) {
        this.direction = Direction.NONE;
      }
    }

    if (this.direction !== Direction.NONE) {
      const moveSpeed = this.speed * (delta / 1000);
      const vec = getDirectionVector(this.direction);

      let newX = this.position.x + vec.col * moveSpeed;
      let newY = this.position.y + vec.row * moveSpeed;

      if (newX < -TILE_SIZE / 2) {
        newX = CANVAS_WIDTH + TILE_SIZE / 2;
      } else if (newX > CANVAS_WIDTH + TILE_SIZE / 2) {
        newX = -TILE_SIZE / 2;
      }

      this.position.x = newX;
      this.position.y = newY;
    }

    this.updateMouth(delta);
    this.draw();
  }

  private updateMouth(delta: number): void {
    if (this.direction === Direction.NONE) return;

    this.mouthAngle += this.mouthDirection * (delta / 1000) * 8;
    if (this.mouthAngle >= 1) {
      this.mouthAngle = 1;
      this.mouthDirection = -1;
    } else if (this.mouthAngle <= 0) {
      this.mouthAngle = 0;
      this.mouthDirection = 1;
    }
  }

  draw(): void {
    this.sprite.clear();

    const radius = TILE_SIZE / 2 - 1;
    const mouthSize = this.mouthAngle * 0.8;

    let startAngle: number;
    let endAngle: number;

    switch (this.direction) {
      case Direction.RIGHT:
        startAngle = mouthSize;
        endAngle = Math.PI * 2 - mouthSize;
        break;
      case Direction.LEFT:
        startAngle = Math.PI + mouthSize;
        endAngle = Math.PI - mouthSize;
        break;
      case Direction.UP:
        startAngle = -Math.PI / 2 + mouthSize;
        endAngle = Math.PI * 1.5 - mouthSize;
        break;
      case Direction.DOWN:
        startAngle = Math.PI / 2 + mouthSize;
        endAngle = Math.PI * 2.5 - mouthSize;
        break;
      default:
        startAngle = mouthSize;
        endAngle = Math.PI * 2 - mouthSize;
    }

    if (this.hasShield) {
      this.sprite.lineStyle(2, 0x00ff00, 0.5);
      this.sprite.strokeCircle(this.position.x, this.position.y, radius + 3);
    }

    this.sprite.fillStyle(COLORS.YELLOW, 1);
    this.sprite.beginPath();
    this.sprite.moveTo(this.position.x, this.position.y);
    this.sprite.arc(this.position.x, this.position.y, radius, startAngle, endAngle, false);
    this.sprite.closePath();
    this.sprite.fillPath();
  }

  die(): void {
    this.isDead = true;
  }

  reset(startCol: number, startRow: number): void {
    const startPos = gridToPixel(startCol, startRow);
    this.position = { x: startPos.x, y: startPos.y + HUD_HEIGHT };
    this.gridPosition = { col: startCol, row: startRow };
    this.direction = Direction.LEFT;
    this.nextDirection = Direction.NONE;
    this.isDead = false;
    this.hasShield = false;
    this.shieldTimer = 0;
    this.hasSpeedBoost = false;
    this.speedBoostTimer = 0;
    this.mouthAngle = 0;
    this.mouthDirection = 1;
  }

  getPosition(): Position {
    return { x: this.position.x, y: this.position.y - HUD_HEIGHT };
  }

  destroy(): void {
    this.sprite.destroy();
  }
}
