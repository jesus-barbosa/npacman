import { describe, it, expect } from 'vitest';
import { getGhostScore, SCORE_VALUES } from '../../src/data/scoring';

describe('Scoring', () => {
  describe('getGhostScore', () => {
    it('should return 200 for first ghost in combo', () => {
      expect(getGhostScore(0)).toBe(200);
    });

    it('should return 400 for second ghost in combo', () => {
      expect(getGhostScore(1)).toBe(400);
    });

    it('should return 800 for third ghost in combo', () => {
      expect(getGhostScore(2)).toBe(800);
    });

    it('should return 1600 for fourth ghost in combo', () => {
      expect(getGhostScore(3)).toBe(1600);
    });

    it('should cap at 1600 for combo index beyond 3', () => {
      expect(getGhostScore(4)).toBe(1600);
      expect(getGhostScore(10)).toBe(1600);
    });
  });

  describe('SCORE_VALUES', () => {
    it('should have correct dot value', () => {
      expect(SCORE_VALUES.dot).toBe(10);
    });

    it('should have correct power pellet value', () => {
      expect(SCORE_VALUES.powerPellet).toBe(50);
    });

    it('should have correct ghost combo values', () => {
      expect(SCORE_VALUES.ghostCombo).toEqual([200, 400, 800, 1600]);
    });

    it('should have correct extra life threshold', () => {
      expect(SCORE_VALUES.extraLife).toBe(10000);
    });
  });
});
