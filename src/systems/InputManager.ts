import Phaser from 'phaser';
import { Direction } from '../types';

export class InputManager {
  private scene: Phaser.Scene;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };
  private escKey!: Phaser.Input.Keyboard.Key;
  private pauseKey!: Phaser.Input.Keyboard.Key;
  private lastDirection: Direction = Direction.NONE;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.setupKeyboard();
    this.setupTouch();
  }

  private setupKeyboard(): void {
    if (!this.scene.input.keyboard) return;

    this.cursors = this.scene.input.keyboard.createCursorKeys();
    this.wasd = {
      W: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };
    this.escKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.pauseKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
  }

  private setupTouch(): void {
    this.scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const screenWidth = this.scene.cameras.main.width;
      const screenHeight = this.scene.cameras.main.height;

      if (pointer.x < screenWidth / 2) {
        const dx = pointer.x - screenWidth / 4;
        const dy = pointer.y - screenHeight / 2;

        if (Math.abs(dx) > Math.abs(dy)) {
          this.lastDirection = dx > 0 ? Direction.RIGHT : Direction.LEFT;
        } else {
          this.lastDirection = dy > 0 ? Direction.DOWN : Direction.UP;
        }
      }
    });
  }

  getDirection(): Direction {
    if (this.cursors?.up?.isDown || this.wasd?.W?.isDown) {
      return Direction.UP;
    }
    if (this.cursors?.down?.isDown || this.wasd?.S?.isDown) {
      return Direction.DOWN;
    }
    if (this.cursors?.left?.isDown || this.wasd?.A?.isDown) {
      return Direction.LEFT;
    }
    if (this.cursors?.right?.isDown || this.wasd?.D?.isDown) {
      return Direction.RIGHT;
    }

    const touchDir = this.lastDirection;
    this.lastDirection = Direction.NONE;
    return touchDir;
  }

  isPausePressed(): boolean {
    return (
      Phaser.Input.Keyboard.JustDown(this.escKey) ||
      Phaser.Input.Keyboard.JustDown(this.pauseKey)
    );
  }

  destroy(): void {
    // Cleanup if needed
  }
}
