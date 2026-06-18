import Phaser from 'phaser';
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from '../data/constants';
import { ScoreManager } from '../systems/ScoreManager';

export class GameOverScene extends Phaser.Scene {
  private scoreManager!: ScoreManager;

  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data: { score: number }): void {
    this.registry.set('finalScore', data.score || 0);
  }

  create(): void {
    this.cameras.main.setBackgroundColor(COLORS.BLACK);
    this.scoreManager = new ScoreManager();

    const score = this.registry.get('finalScore') || 0;

    const title = this.add.text(CANVAS_WIDTH / 2, 60, 'GAME OVER', {
      fontFamily: 'Arial',
      fontSize: '40px',
      color: '#ff0000',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5);

    this.tweens.add({
      targets: title,
      alpha: 0.3,
      duration: 800,
      yoyo: true,
      repeat: -1,
    });

    const scoreText = this.add.text(CANVAS_WIDTH / 2, 120, `Final Score: ${score.toLocaleString()}`, {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#ffff00',
    });
    scoreText.setOrigin(0.5);

    const highScoresTitle = this.add.text(CANVAS_WIDTH / 2, 170, 'HIGH SCORES', {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#00ffff',
    });
    highScoresTitle.setOrigin(0.5);

    const highScores = this.scoreManager.getFormattedHighScores();
    if (highScores.length > 0) {
      highScores.slice(0, 5).forEach((hs, i) => {
        const isCurrentScore = hs.includes(score.toLocaleString());
        const color = isCurrentScore ? '#ffff00' : '#ffffff';
        const text = this.add.text(CANVAS_WIDTH / 2, 200 + i * 24, hs, {
          fontFamily: 'Arial',
          fontSize: '14px',
          color,
        });
        text.setOrigin(0.5);
      });
    } else {
      const noScores = this.add.text(CANVAS_WIDTH / 2, 200, 'No high scores yet', {
        fontFamily: 'Arial',
        fontSize: '14px',
        color: '#888888',
      });
      noScores.setOrigin(0.5);
    }

    this.createButton(CANVAS_WIDTH / 2, 370, 'RETRY', () => {
      this.scene.start('GameScene', { level: 1 });
    });

    this.createButton(CANVAS_WIDTH / 2, 420, 'MENU', () => {
      this.scene.start('MenuScene');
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
