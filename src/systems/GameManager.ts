import Phaser from 'phaser';
import { GameData, HighScore } from '../types';
import { INITIAL_LIVES, EXTRA_LIFE_SCORE } from '../data/constants';
import { saveHighScore, isHighScore } from '../utils/storage';

export class GameManager {
  private scene: Phaser.Scene;
  private gameData: GameData;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.gameData = {
      score: 0,
      lives: INITIAL_LIVES,
      level: 1,
      dotsEaten: 0,
      ghostsEatenCombo: 0,
    };
  }

  getScore(): number {
    return this.gameData.score;
  }

  getLives(): number {
    return this.gameData.lives;
  }

  getLevel(): number {
    return this.gameData.level;
  }

  getGameData(): GameData {
    return { ...this.gameData };
  }

  addScore(points: number): boolean {
    const previousScore = this.gameData.score;
    this.gameData.score += points;

    if (previousScore < EXTRA_LIFE_SCORE && this.gameData.score >= EXTRA_LIFE_SCORE) {
      this.gameData.lives++;
      this.scene.sound.play('extra-life', { volume: 0.5 });
      return true;
    }
    return false;
  }

  loseLife(): boolean {
    this.gameData.lives--;
    this.gameData.ghostsEatenCombo = 0;
    return this.gameData.lives <= 0;
  }

  addDot(): void {
    this.gameData.dotsEaten++;
  }

  addGhostEaten(): number {
    const combo = this.gameData.ghostsEatenCombo;
    this.gameData.ghostsEatenCombo++;
    return combo;
  }

  resetGhostCombo(): void {
    this.gameData.ghostsEatenCombo = 0;
  }

  nextLevel(): void {
    this.gameData.level++;
    this.gameData.dotsEaten = 0;
    this.gameData.ghostsEatenCombo = 0;
  }

  resetGame(): void {
    this.gameData = {
      score: 0,
      lives: INITIAL_LIVES,
      level: 1,
      dotsEaten: 0,
      ghostsEatenCombo: 0,
    };
  }

  isGameOver(): boolean {
    return this.gameData.lives <= 0;
  }

  saveHighScore(): void {
    if (isHighScore(this.gameData.score)) {
      const highScore: HighScore = {
        name: 'Player',
        score: this.gameData.score,
        level: this.gameData.level,
        date: new Date().toISOString(),
      };
      saveHighScore(highScore);
    }
  }
}
