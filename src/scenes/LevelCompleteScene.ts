import Phaser from 'phaser';
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from '../data/constants';

export class LevelCompleteScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelCompleteScene' });
  }

  init(data: { score: number; level: number }): void {
    this.registry.set('score', data.score);
    this.registry.set('completedLevel', data.level);
  }

  create(): void {
    this.cameras.main.setBackgroundColor(COLORS.BLACK);

    const score = this.registry.get('score') || 0;
    const level = this.registry.get('completedLevel') || 1;

    const title = this.add.text(CANVAS_WIDTH / 2, 80, 'LEVEL COMPLETE!', {
      fontFamily: 'Arial',
      fontSize: '28px',
      color: '#00ff00',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5);

    const levelText = this.add.text(CANVAS_WIDTH / 2, 130, `Level ${level} Cleared`, {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#ffffff',
    });
    levelText.setOrigin(0.5);

    const scoreText = this.add.text(CANVAS_WIDTH / 2, 180, `Score: ${score.toLocaleString()}`, {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#ffff00',
    });
    scoreText.setOrigin(0.5);

    const bonusText = this.add.text(CANVAS_WIDTH / 2, 220, `Bonus: ${level * 100} points`, {
      fontFamily: 'Arial',
      fontSize: '16px',
      color: '#00ffff',
    });
    bonusText.setOrigin(0.5);

    this.createButton(CANVAS_WIDTH / 2, 300, 'NEXT LEVEL', () => {
      this.scene.start('GameScene', { level: level + 1 });
    });

    this.createButton(CANVAS_WIDTH / 2, 360, 'MENU', () => {
      this.scene.start('MenuScene');
    });

    this.tweens.add({
      targets: title,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 500,
      yoyo: true,
      repeat: -1,
    });
  }

  private createButton(x: number, y: number, text: string, callback: () => void): Phaser.GameObjects.Container {
    const bg = this.add.graphics();
    bg.fillStyle(0x2121de, 1);
    bg.fillRoundedRect(-90, -20, 180, 40, 8);

    const label = this.add.text(0, 0, text, {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    label.setOrigin(0.5);

    const container = this.add.container(x, y, [bg, label]);
    container.setSize(180, 40);
    container.setInteractive();

    container.on('pointerdown', callback);

    container.on('pointerover', () => {
      bg.clear();
      bg.fillStyle(0x4444ff, 1);
      bg.fillRoundedRect(-90, -20, 180, 40, 8);
    });

    container.on('pointerout', () => {
      bg.clear();
      bg.fillStyle(0x2121de, 1);
      bg.fillRoundedRect(-90, -20, 180, 40, 8);
    });

    return container;
  }
}
