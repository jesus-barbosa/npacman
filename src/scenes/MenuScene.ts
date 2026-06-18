import Phaser from 'phaser';
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from '../data/constants';
import { ScoreManager } from '../systems/ScoreManager';

export class MenuScene extends Phaser.Scene {
  private scoreManager!: ScoreManager;

  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    this.scoreManager = new ScoreManager();

    this.cameras.main.setBackgroundColor(COLORS.BLACK);

    const title = this.add.text(CANVAS_WIDTH / 2, 60, 'PAC-MAN', {
      fontFamily: 'Arial',
      fontSize: '48px',
      color: '#ffff00',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5);

    this.createAnimatedPacMan(CANVAS_WIDTH / 2, 130);

    const playButton = this.createButton(CANVAS_WIDTH / 2, 220, 'PLAY', () => {
      this.scene.start('GameScene', { level: 1 });
    });

    const settingsButton = this.createButton(CANVAS_WIDTH / 2, 280, 'SETTINGS', () => {
      this.scene.start('SettingsScene');
    });

    const highScoresTitle = this.add.text(CANVAS_WIDTH / 2, 340, 'HIGH SCORES', {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#00ffff',
    });
    highScoresTitle.setOrigin(0.5);

    const highScores = this.scoreManager.getFormattedHighScores();
    if (highScores.length > 0) {
      highScores.slice(0, 5).forEach((score, i) => {
        const scoreText = this.add.text(CANVAS_WIDTH / 2, 370 + i * 22, score, {
          fontFamily: 'Arial',
          fontSize: '14px',
          color: '#ffffff',
        });
        scoreText.setOrigin(0.5);
      });
    } else {
      const noScores = this.add.text(CANVAS_WIDTH / 2, 370, 'No high scores yet', {
        fontFamily: 'Arial',
        fontSize: '14px',
        color: '#888888',
      });
      noScores.setOrigin(0.5);
    }

    const controls = this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT - 40, 'Controls: Arrow Keys or WASD', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#888888',
    });
    controls.setOrigin(0.5);

    this.tweens.add({
      targets: playButton,
      scaleX: 1.05,
      scaleY: 1.05,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createAnimatedPacMan(x: number, y: number): void {
    const graphics = this.add.graphics();
    let mouthAngle = 0;
    let mouthDir = 1;

    this.time.addEvent({
      delay: 16,
      callback: () => {
        mouthAngle += mouthDir * 0.1;
        if (mouthAngle >= 1) mouthDir = -1;
        if (mouthAngle <= 0) mouthDir = 1;

        graphics.clear();
        graphics.fillStyle(COLORS.YELLOW, 1);
        graphics.beginPath();
        graphics.moveTo(x, y);
        graphics.arc(x, y, 20, mouthAngle * 0.8, Math.PI * 2 - mouthAngle * 0.8, false);
        graphics.closePath();
        graphics.fillPath();
      },
      loop: true,
    });
  }

  private createButton(x: number, y: number, text: string, callback: () => void): Phaser.GameObjects.Container {
    const bg = this.add.graphics();
    bg.fillStyle(0x2121de, 1);
    bg.fillRoundedRect(-80, -20, 160, 40, 8);

    const label = this.add.text(0, 0, text, {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    label.setOrigin(0.5);

    const container = this.add.container(x, y, [bg, label]);
    container.setSize(160, 40);
    container.setInteractive();

    container.on('pointerdown', callback);

    container.on('pointerover', () => {
      bg.clear();
      bg.fillStyle(0x4444ff, 1);
      bg.fillRoundedRect(-80, -20, 160, 40, 8);
    });

    container.on('pointerout', () => {
      bg.clear();
      bg.fillStyle(0x2121de, 1);
      bg.fillRoundedRect(-80, -20, 160, 40, 8);
    });

    return container;
  }
}
