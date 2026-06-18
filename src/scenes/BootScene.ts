import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    const loadingText = this.add.text(width / 2, height / 2 - 30, 'PAC-MAN', {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#ffff00',
    });
    loadingText.setOrigin(0.5);

    const loadText = this.add.text(width / 2, height / 2 + 10, 'Loading...', {
      fontFamily: 'Arial',
      fontSize: '16px',
      color: '#ffffff',
    });
    loadText.setOrigin(0.5);
  }

  create(): void {
    this.scene.start('MenuScene');
  }
}
