import { LevelDifficulty } from '../types';
import { LEVEL_DIFFICULTIES } from '../data/levels';
import { PACMAN_START, GHOST_START_POSITIONS, MAZE_DATA } from '../data/mazes';
import { PACMAN_BASE_SPEED, GHOST_BASE_SPEED, FRIGHTENED_BASE_SPEED, EATEN_GHOST_SPEED } from '../data/constants';

export class LevelManager {
  private currentLevel: number = 1;

  setLevel(level: number): void {
    this.currentLevel = level;
  }

  getLevel(): number {
    return this.currentLevel;
  }

  getDifficulty(): LevelDifficulty {
    const idx = Math.min(this.currentLevel - 1, LEVEL_DIFFICULTIES.length - 1);
    return LEVEL_DIFFICULTIES[idx];
  }

  getPacmanSpeed(): number {
    const diff = this.getDifficulty();
    return PACMAN_BASE_SPEED * diff.pacmanSpeed;
  }

  getGhostSpeed(): number {
    const diff = this.getDifficulty();
    return GHOST_BASE_SPEED * diff.ghostSpeed;
  }

  getFrightenedSpeed(): number {
    const diff = this.getDifficulty();
    return FRIGHTENED_BASE_SPEED * diff.frightenedSpeed;
  }

  getEatenSpeed(): number {
    return EATEN_GHOST_SPEED;
  }

  getScatterDuration(): number {
    return this.getDifficulty().scatterDuration;
  }

  getChaseDuration(): number {
    return this.getDifficulty().chaseDuration;
  }

  getFrightenedDuration(): number {
    return this.getDifficulty().frightenedDuration;
  }

  getGhostsReleased(): number {
    return this.getDifficulty().ghostsReleased;
  }

  getMaze(): number[][] {
    return MAZE_DATA.map(row => [...row]);
  }

  getPacmanStart() {
    return { ...PACMAN_START };
  }

  getGhostStartPositions() {
    return GHOST_START_POSITIONS.map(pos => ({ ...pos }));
  }

  countDots(maze: number[][]): number {
    let count = 0;
    for (const row of maze) {
      for (const tile of row) {
        if (tile === 2 || tile === 3) count++;
      }
    }
    return count;
  }
}
