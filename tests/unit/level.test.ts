import { describe, it, expect, beforeEach } from 'vitest';
import { LevelManager } from '../../src/systems/LevelManager';
import { LEVEL_DIFFICULTIES } from '../../src/data/levels';
import { PACMAN_BASE_SPEED, GHOST_BASE_SPEED, FRIGHTENED_BASE_SPEED, EATEN_GHOST_SPEED } from '../../src/data/constants';

describe('LevelManager', () => {
  let levelManager: LevelManager;

  beforeEach(() => {
    levelManager = new LevelManager();
  });

  describe('setLevel and getLevel', () => {
    it('should set and get level correctly', () => {
      levelManager.setLevel(5);
      expect(levelManager.getLevel()).toBe(5);
    });

    it('should default to level 1', () => {
      expect(levelManager.getLevel()).toBe(1);
    });
  });

  describe('getDifficulty', () => {
    it('should return difficulty for level 1', () => {
      levelManager.setLevel(1);
      const diff = levelManager.getDifficulty();
      expect(diff).toEqual(LEVEL_DIFFICULTIES[0]);
    });

    it('should return last difficulty for levels beyond available', () => {
      levelManager.setLevel(100);
      const diff = levelManager.getDifficulty();
      expect(diff).toEqual(LEVEL_DIFFICULTIES[LEVEL_DIFFICULTIES.length - 1]);
    });
  });

  describe('speed calculations', () => {
    it('should calculate pacman speed based on level', () => {
      levelManager.setLevel(1);
      const speed = levelManager.getPacmanSpeed();
      expect(speed).toBe(PACMAN_BASE_SPEED * LEVEL_DIFFICULTIES[0].pacmanSpeed);
    });

    it('should calculate ghost speed based on level', () => {
      levelManager.setLevel(1);
      const speed = levelManager.getGhostSpeed();
      expect(speed).toBe(GHOST_BASE_SPEED * LEVEL_DIFFICULTIES[0].ghostSpeed);
    });

    it('should calculate frightened speed based on level', () => {
      levelManager.setLevel(1);
      const speed = levelManager.getFrightenedSpeed();
      expect(speed).toBe(FRIGHTENED_BASE_SPEED * LEVEL_DIFFICULTIES[0].frightenedSpeed);
    });

    it('should return fixed eaten speed', () => {
      expect(levelManager.getEatenSpeed()).toBe(EATEN_GHOST_SPEED);
    });
  });

  describe('duration calculations', () => {
    it('should return scatter duration for current level', () => {
      levelManager.setLevel(1);
      expect(levelManager.getScatterDuration()).toBe(LEVEL_DIFFICULTIES[0].scatterDuration);
    });

    it('should return chase duration for current level', () => {
      levelManager.setLevel(1);
      expect(levelManager.getChaseDuration()).toBe(LEVEL_DIFFICULTIES[0].chaseDuration);
    });

    it('should return frightened duration for current level', () => {
      levelManager.setLevel(1);
      expect(levelManager.getFrightenedDuration()).toBe(LEVEL_DIFFICULTIES[0].frightenedDuration);
    });
  });

  describe('maze and positions', () => {
    it('should return a copy of the maze', () => {
      const maze1 = levelManager.getMaze();
      const maze2 = levelManager.getMaze();
      expect(maze1).not.toBe(maze2);
      expect(maze1).toEqual(maze2);
    });

    it('should return pacman start position', () => {
      const start = levelManager.getPacmanStart();
      expect(start).toHaveProperty('col');
      expect(start).toHaveProperty('row');
    });

    it('should return ghost start positions', () => {
      const starts = levelManager.getGhostStartPositions();
      expect(starts).toHaveLength(4);
    });
  });

  describe('countDots', () => {
    it('should count dots and power pellets in maze', () => {
      const maze = [
        [1, 1, 1, 1, 1],
        [1, 2, 2, 2, 1],
        [1, 2, 3, 2, 1],
        [1, 2, 2, 2, 1],
        [1, 1, 1, 1, 1],
      ];
      const count = levelManager.countDots(maze);
      expect(count).toBe(9); // 8 dots + 1 power pellet
    });
  });
});
