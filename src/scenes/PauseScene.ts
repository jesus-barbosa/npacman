import Phaser from 'phaser';
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from '../data/constants';
import { GameScene } from './GameScene';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PauseScene' });
  }

  create(): void {
    this.cameras.main.setBackgroundColor(0x000000);

    this.add.rectangle(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_WIDTH, CANVAS_HEIGHT, 0x000000, 0.7);

    const title = this.add.text(CANVAS_WIDTH / 2, 120, 'PAUSED', {
      fontFamily: 'Arial',
      fontSize: '36px',
      color: '#ffff00',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5);

    this.createButton(CANVAS_WIDTH / 2, 200, 'RESUME', () => {
      const gameScene = this.scene.get('GameScene') as GameScene;
      gameScene.resumeGame();
      this.scene.stop();
    });

    this.createButton(CANVAS_WIDTH / 2, 260, 'RESTART', () => {
      const gameScene = this.scene.get('GameScene') as GameScene;
      gameScene.restartGame();
      this.scene.stop();
    });

    this.createButton(CANVAS_WIDTH / 2, 320, 'SETTINGS', () => {
      this.scene.launch('SettingsScene');
    });

    this.createButton(CANVAS_WIDTH / 2, 380, 'QUIT', () => {
      const gameScene = this.scene.get('GameScene') as GameScene;
      gameScene.goToMenu();
      this.scene.stop();
    });
  }

  private createButton(x: number, y: number, text: string, callback: () => void): Phaser.GameObjects.Container {
    const bg = this.add.graphics();
    bg.fillStyle(0x2121de, 1);
    bg.fillRoundedRect(-80, -18, 160, 36, 6);

    const label = this.add.text(0, 0, text, {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    label.setOrigin(0.5);

    const container = this.add.container(x, y, [bg, label]);
    container.setSize(160, 36);
    container.setInteractive();

    container.on('pointerdown', callback);

    container.on('pointerover', () => {
      bg.clear();
      bg.fillStyle(0x4444ff, 1);
      bg.fillRoundedRect(-80, -18, 160, 36, 6);
    });

    container.on('pointerout', () => {
      bg.clear();
      bg.fillStyle(0x2121de, 1);
      bg.fillRoundedRect(-80, -18, 160, 36, 6);
    });

    return container;
  }
}
