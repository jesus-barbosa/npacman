import { HighScore } from '../types';
import { getHighScores } from '../utils/storage';

export class ScoreManager {
  private highScores: HighScore[] = [];

  constructor() {
    this.loadHighScores();
  }

  loadHighScores(): void {
    this.highScores = getHighScores();
  }

  getHighScores(): HighScore[] {
    return [...this.highScores];
  }

  isHighScore(score: number): boolean {
    if (this.highScores.length < 10) return true;
    return score > this.highScores[this.highScores.length - 1].score;
  }

  getFormattedHighScores(): string[] {
    return this.highScores.map((hs, i) => {
      return `${i + 1}. ${hs.name} - ${hs.score.toLocaleString()} (Lv.${hs.level})`;
    });
  }
}
