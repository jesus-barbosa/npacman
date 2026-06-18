import { describe, it, expect, beforeEach } from 'vitest';
import { GameManager } from '../../src/systems/GameManager';
import { INITIAL_LIVES, EXTRA_LIFE_SCORE } from '../../src/data/constants';

describe('GameManager Integration', () => {
  let gameManager: GameManager;

  beforeEach(() => {
    const mockScene = {
      sound: { play: () => {} },
    } as any;
    gameManager = new GameManager(mockScene);
  });

  describe('score tracking', () => {
    it('should start with score 0', () => {
      expect(gameManager.getScore()).toBe(0);
    });

    it('should add score correctly', () => {
      gameManager.addScore(100);
      expect(gameManager.getScore()).toBe(100);
    });

    it('should accumulate score', () => {
      gameManager.addScore(100);
      gameManager.addScore(200);
      expect(gameManager.getScore()).toBe(300);
    });

    it('should award extra life at 10000 points', () => {
      const initialLives = gameManager.getLives();
      gameManager.addScore(EXTRA_LIFE_SCORE - 100);
      expect(gameManager.getLives()).toBe(initialLives);
      
      gameManager.addScore(100);
      expect(gameManager.getLives()).toBe(initialLives + 1);
    });
  });

  describe('life management', () => {
    it('should start with 3 lives', () => {
      expect(gameManager.getLives()).toBe(INITIAL_LIVES);
    });

    it('should lose life correctly', () => {
      const gameOver = gameManager.loseLife();
      expect(gameManager.getLives()).toBe(INITIAL_LIVES - 1);
      expect(gameOver).toBe(false);
    });

    it('should return game over when no lives left', () => {
      gameManager.loseLife();
      gameManager.loseLife();
      const gameOver = gameManager.loseLife();
      expect(gameOver).toBe(true);
      expect(gameManager.isGameOver()).toBe(true);
    });
  });

  describe('ghost combo', () => {
    it('should track ghost combo', () => {
      expect(gameManager.addGhostEaten()).toBe(0);
      expect(gameManager.addGhostEaten()).toBe(1);
      expect(gameManager.addGhostEaten()).toBe(2);
    });

    it('should reset ghost combo', () => {
      gameManager.addGhostEaten();
      gameManager.addGhostEaten();
      gameManager.resetGhostCombo();
      expect(gameManager.addGhostEaten()).toBe(0);
    });

    it('should reset ghost combo when losing a life', () => {
      gameManager.addGhostEaten();
      gameManager.addGhostEaten();
      gameManager.loseLife();
      expect(gameManager.getGameData().ghostsEatenCombo).toBe(0);
    });
  });

  describe('level progression', () => {
    it('should start at level 1', () => {
      expect(gameManager.getLevel()).toBe(1);
    });

    it('should advance to next level', () => {
      gameManager.nextLevel();
      expect(gameManager.getLevel()).toBe(2);
    });

    it('should reset dots eaten on new level', () => {
      gameManager.addDot();
      gameManager.addDot();
      gameManager.nextLevel();
      expect(gameManager.getGameData().dotsEaten).toBe(0);
    });
  });

  describe('game reset', () => {
    it('should reset all game data', () => {
      gameManager.addScore(5000);
      gameManager.loseLife();
      gameManager.nextLevel();
      
      gameManager.resetGame();
      
      expect(gameManager.getScore()).toBe(0);
      expect(gameManager.getLives()).toBe(INITIAL_LIVES);
      expect(gameManager.getLevel()).toBe(1);
    });
  });
});
