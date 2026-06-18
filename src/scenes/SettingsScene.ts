import Phaser from 'phaser';
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from '../data/constants';
import { getSettings, saveSettings } from '../utils/storage';

export class SettingsScene extends Phaser.Scene {
  private soundVolume: number = 0.8;
  private musicVolume: number = 0.5;
  private muted: boolean = false;
  private soundVolumeText!: Phaser.GameObjects.Text;
  private musicVolumeText!: Phaser.GameObjects.Text;
  private muteText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'SettingsScene' });
  }

  create(): void {
    this.cameras.main.setBackgroundColor(COLORS.BLACK);

    const settings = getSettings();
    this.soundVolume = settings.soundVolume;
    this.musicVolume = settings.musicVolume;
    this.muted = settings.muted;

    const title = this.add.text(CANVAS_WIDTH / 2, 50, 'SETTINGS', {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#ffff00',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5);

    this.createVolumeControl(80, 'Sound Volume', this.soundVolume, (val) => {
      this.soundVolume = val;
      saveSettings({ soundVolume: val });
    });

    this.createVolumeControl(160, 'Music Volume', this.musicVolume, (val) => {
      this.musicVolume = val;
      saveSettings({ musicVolume: val });
    });

    this.createMuteToggle(240);

    this.createButton(CANVAS_WIDTH / 2, 340, 'BACK', () => {
      if (this.scene.isActive('GameScene')) {
        this.scene.stop();
      } else {
        this.scene.start('MenuScene');
      }
    });
  }

  private createVolumeControl(y: number, label: string, value: number, onChange: (val: number) => void): void {
    const text = this.add.text(CANVAS_WIDTH / 2 - 100, y, `${label}:`, {
      fontFamily: 'Arial',
      fontSize: '16px',
      color: '#ffffff',
    });

    const valueText = this.add.text(CANVAS_WIDTH / 2 + 60, y, `${Math.round(value * 100)}%`, {
      fontFamily: 'Arial',
      fontSize: '16px',
      color: '#00ff00',
    });

    const decreaseBtn = this.createSmallButton(CANVAS_WIDTH / 2 + 100, y + 8, '-', () => {
      value = Math.max(0, value - 0.1);
      valueText.setText(`${Math.round(value * 100)}%`);
      onChange(value);
    });

    const increaseBtn = this.createSmallButton(CANVAS_WIDTH / 2 + 140, y + 8, '+', () => {
      value = Math.min(1, value + 0.1);
      valueText.setText(`${Math.round(value * 100)}%`);
      onChange(value);
    });
  }

  private createMuteToggle(y: number): void {
    const text = this.add.text(CANVAS_WIDTH / 2 - 100, y, 'Mute:', {
      fontFamily: 'Arial',
      fontSize: '16px',
      color: '#ffffff',
    });

    this.muteText = this.add.text(CANVAS_WIDTH / 2 + 60, y, this.muted ? 'ON' : 'OFF', {
      fontFamily: 'Arial',
      fontSize: '16px',
      color: this.muted ? '#ff0000' : '#00ff00',
    });

    this.createSmallButton(CANVAS_WIDTH / 2 + 120, y + 8, 'Toggle', () => {
      this.muted = !this.muted;
      this.muteText.setText(this.muted ? 'ON' : 'OFF');
      this.muteText.setColor(this.muted ? '#ff0000' : '#00ff00');
      saveSettings({ muted: this.muted });
    });
  }

  private createSmallButton(x: number, y: number, text: string, callback: () => void): Phaser.GameObjects.Container {
    const bg = this.add.graphics();
    bg.fillStyle(0x2121de, 1);
    bg.fillRoundedRect(-20, -12, 40, 24, 4);

    const label = this.add.text(0, 0, text, {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ffffff',
    });
    label.setOrigin(0.5);

    const container = this.add.container(x, y, [bg, label]);
    container.setSize(40, 24);
    container.setInteractive();

    container.on('pointerdown', callback);

    container.on('pointerover', () => {
      bg.clear();
      bg.fillStyle(0x4444ff, 1);
      bg.fillRoundedRect(-20, -12, 40, 24, 4);
    });

    container.on('pointerout', () => {
      bg.clear();
      bg.fillStyle(0x2121de, 1);
      bg.fillRoundedRect(-20, -12, 40, 24, 4);
    });

    return container;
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
