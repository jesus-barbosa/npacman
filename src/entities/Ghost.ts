import Phaser from 'phaser';
import { Direction, Position, GridPosition, GhostMode, GhostName } from '../types';
import { TILE_SIZE, COLORS, HUD_HEIGHT, MAZE_COLS, MAZE_ROWS } from '../data/constants';
import { gridToPixel, pixelToGrid, isAligned, getDirectionVector, wrapPosition, getOppositeDirection } from '../utils/grid';
import { isWalkable } from '../utils/grid';
import { getBestDirection, getRandomDirection } from '../utils/pathfinding';

export abstract class Ghost {
  scene: Phaser.Scene;
  sprite: Phaser.GameObjects.Graphics;
  position: Position;
  gridPosition: GridPosition;
  direction: Direction = Direction.LEFT;
  speed: number = 100;
  mode: GhostMode = GhostMode.SCATTER;
  name: GhostName;
  color: number;
  scatterTarget: GridPosition;
  isReleased: boolean = false;
  releaseDelay: number = 0;
  private releaseTimer: number = 0;
  protected maze: number[][];
  private frightenedBlinkTimer: number = 0;

  constructor(
    scene: Phaser.Scene,
    maze: number[][],
    name: GhostName,
    color: number,
    scatterTarget: GridPosition,
    startCol: number,
    startRow: number,
    releaseDelay: number
  ) {
    this.scene = scene;
    this.maze = maze;
    this.name = name;
    this.color = color;
    this.scatterTarget = scatterTarget;
    this.releaseDelay = releaseDelay;
    this.releaseTimer = releaseDelay;

    const startPos = gridToPixel(startCol, startRow);
    this.position = { x: startPos.x, y: startPos.y + HUD_HEIGHT };
    this.gridPosition = { col: startCol, row: startRow };
    this.sprite = scene.add.graphics();
    this.sprite.setDepth(8);
  }

  setSpeed(speed: number): void {
    this.speed = speed;
  }

  setMode(mode: GhostMode): void {
    this.mode = mode;
    if (mode !== GhostMode.FRIGHTENED) {
      this.frightenedBlinkTimer = 0;
    }
  }

  getTargetTile(pacmanPos: GridPosition, blinkyPos?: GridPosition): GridPosition {
    switch (this.mode) {
      case GhostMode.SCATTER:
        return this.scatterTarget;
      case GhostMode.CHASE:
        return this.calculateChaseTarget(pacmanPos, blinkyPos);
      case GhostMode.FRIGHTENED:
        return { col: Math.floor(Math.random() * MAZE_COLS), row: Math.floor(Math.random() * MAZE_ROWS) };
      case GhostMode.EATEN:
        return { col: 14, row: 11 };
      default:
        return this.scatterTarget;
    }
  }

  protected abstract calculateChaseTarget(pacmanPos: GridPosition, blinkyPos?: GridPosition): GridPosition;

  update(delta: number, maze: number[][], pacmanPos: GridPosition, blinkyPos?: GridPosition): void {
    this.maze = maze;

    if (!this.isReleased) {
      this.releaseTimer -= delta;
      if (this.releaseTimer <= 0) {
        this.isReleased = true;
        this.mode = GhostMode.SCATTER;
      }
      this.draw();
      return;
    }

    if (this.mode === GhostMode.FRIGHTENED) {
      this.frightenedBlinkTimer += delta;
    }

    if (isAligned(this.position)) {
      this.gridPosition = pixelToGrid(this.position.x, this.position.y - HUD_HEIGHT);

      const target = this.getTargetTile(pacmanPos, blinkyPos);

      if (this.mode === GhostMode.FRIGHTENED) {
        this.direction = getRandomDirection(maze, this.gridPosition, this.direction, false);
      } else if (this.mode === GhostMode.EATEN) {
        if (this.gridPosition.col === 14 && this.gridPosition.row === 11) {
          this.mode = GhostMode.SCATTER;
          this.direction = Direction.LEFT;
        } else {
          this.direction = getBestDirection(
            maze,
            this.gridPosition,
            target,
            [Direction.UP, Direction.RIGHT, Direction.DOWN, Direction.LEFT],
            this.direction,
            true
          );
        }
      } else {
        const allowedDirs = this.getAllowedDirections();
        this.direction = getBestDirection(
          maze,
          this.gridPosition,
          target,
          allowedDirs,
          this.direction,
          false
        );
      }
    }

    if (this.direction !== Direction.NONE) {
      const moveSpeed = this.speed * (delta / 1000);
      const vec = getDirectionVector(this.direction);

      let newX = this.position.x + vec.col * moveSpeed;
      let newY = this.position.y + vec.row * moveSpeed;

      if (newX < -TILE_SIZE / 2) {
        newX = MAZE_COLS * TILE_SIZE + TILE_SIZE / 2;
      } else if (newX > MAZE_COLS * TILE_SIZE + TILE_SIZE / 2) {
        newX = -TILE_SIZE / 2;
      }

      this.position.x = newX;
      this.position.y = newY;
    }

    this.draw();
  }

  private getAllowedDirections(): Direction[] {
    const dirs: Direction[] = [];
    for (const dir of [Direction.UP, Direction.RIGHT, Direction.DOWN, Direction.LEFT]) {
      const vec = getDirectionVector(dir);
      const newCol = wrapPosition(this.gridPosition.col + vec.col);
      const newRow = this.gridPosition.row + vec.row;

      if (isWalkable(this.maze, newCol, newRow)) {
        dirs.push(dir);
      }
    }
    return dirs;
  }

  draw(): void {
    this.sprite.clear();

    const x = this.position.x;
    const y = this.position.y;
    const radius = TILE_SIZE / 2 - 1;

    if (this.mode === GhostMode.FRIGHTENED) {
      const isBlinking = this.frightenedBlinkTimer > 3000 && Math.floor(this.frightenedBlinkTimer / 200) % 2 === 0;
      const bodyColor = isBlinking ? COLORS.GHOST_FRIGHTENED_END : COLORS.GHOST_FRIGHTENED;

      this.sprite.fillStyle(bodyColor, 1);
      this.sprite.fillCircle(x, y - 2, radius);

      this.sprite.fillStyle(bodyColor, 1);
      this.sprite.fillRect(x - radius, y - 2, radius * 2, radius * 0.8);

      for (let i = 0; i < 3; i++) {
        const waveX = x - radius + (i * radius * 2) / 2 + radius / 4;
        this.sprite.fillCircle(waveX, y + radius * 0.6, radius * 0.3);
      }

      this.sprite.fillStyle(COLORS.WHITE, 1);
      this.sprite.fillCircle(x - 3, y - 3, 2);
      this.sprite.fillCircle(x + 3, y - 3, 2);
    } else if (this.mode === GhostMode.EATEN) {
      this.sprite.fillStyle(this.color, 0.3);

      this.sprite.fillCircle(x, y - 2, radius);

      this.sprite.fillStyle(COLORS.WHITE, 1);
      this.sprite.fillCircle(x - 3, y - 3, 2);
      this.sprite.fillCircle(x + 3, y - 3, 2);
    } else {
      this.sprite.fillStyle(this.color, 1);
      this.sprite.fillCircle(x, y - 2, radius);

      this.sprite.fillStyle(this.color, 1);
      this.sprite.fillRect(x - radius, y - 2, radius * 2, radius * 0.8);

      for (let i = 0; i < 3; i++) {
        const waveX = x - radius + (i * radius * 2) / 2 + radius / 4;
        this.sprite.fillCircle(waveX, y + radius * 0.6, radius * 0.3);
      }

      this.sprite.fillStyle(COLORS.WHITE, 1);
      this.sprite.fillCircle(x - 3, y - 3, 3);
      this.sprite.fillCircle(x + 3, y - 3, 3);

      this.sprite.fillStyle(this.color === COLORS.RED ? 0xff0000 : 0x2121de, 1);
      let eyeOffsetX = 0;
      let eyeOffsetY = 0;

      switch (this.direction) {
        case Direction.UP: eyeOffsetY = -1; break;
        case Direction.DOWN: eyeOffsetY = 1; break;
        case Direction.LEFT: eyeOffsetX = -1; break;
        case Direction.RIGHT: eyeOffsetX = 1; break;
      }

      this.sprite.fillCircle(x - 3 + eyeOffsetX, y - 3 + eyeOffsetY, 1.5);
      this.sprite.fillCircle(x + 3 + eyeOffsetX, y - 3 + eyeOffsetY, 1.5);
    }
  }

  reset(startCol: number, startRow: number): void {
    const startPos = gridToPixel(startCol, startRow);
    this.position = { x: startPos.x, y: startPos.y + HUD_HEIGHT };
    this.gridPosition = { col: startCol, row: startRow };
    this.direction = Direction.LEFT;
    this.mode = GhostMode.SCATTER;
    this.isReleased = false;
    this.releaseTimer = this.releaseDelay;
    this.frightenedBlinkTimer = 0;
  }

  getPosition(): Position {
    return { x: this.position.x, y: this.position.y - HUD_HEIGHT };
  }

  destroy(): void {
    this.sprite.destroy();
  }
}
