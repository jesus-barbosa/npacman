import { describe, it, expect } from 'vitest';
import { gridToPixel, pixelToGrid, isAligned, getDirectionVector, getOppositeDirection, distance, wrapPosition } from '../../src/utils/grid';
import { Direction } from '../../src/types';
import { TILE_SIZE, MAZE_COLS, MAZE_ROWS } from '../../src/data/constants';

describe('Grid Utilities', () => {
  describe('gridToPixel', () => {
    it('should convert grid coordinates to pixel coordinates', () => {
      const result = gridToPixel(0, 0);
      expect(result.x).toBe(TILE_SIZE / 2);
      expect(result.y).toBe(TILE_SIZE / 2);
    });

    it('should convert grid coordinates to correct pixel position', () => {
      const result = gridToPixel(5, 10);
      expect(result.x).toBe(5 * TILE_SIZE + TILE_SIZE / 2);
      expect(result.y).toBe(10 * TILE_SIZE + TILE_SIZE / 2);
    });
  });

  describe('pixelToGrid', () => {
    it('should convert pixel coordinates to grid coordinates', () => {
      const result = pixelToGrid(TILE_SIZE / 2, TILE_SIZE / 2);
      expect(result.col).toBe(0);
      expect(result.row).toBe(0);
    });

    it('should floor pixel coordinates to grid coordinates', () => {
      const result = pixelToGrid(TILE_SIZE * 2 + 5, TILE_SIZE * 3 + 7);
      expect(result.col).toBe(2);
      expect(result.row).toBe(3);
    });
  });

  describe('isAligned', () => {
    it('should return true when position is aligned to grid', () => {
      const pos = { x: TILE_SIZE / 2, y: TILE_SIZE / 2 };
      expect(isAligned(pos)).toBe(true);
    });

    it('should return false when position is not aligned', () => {
      const pos = { x: TILE_SIZE / 2 + 5, y: TILE_SIZE / 2 };
      expect(isAligned(pos)).toBe(false);
    });
  });

  describe('getDirectionVector', () => {
    it('should return correct vector for UP', () => {
      const result = getDirectionVector(Direction.UP);
      expect(result).toEqual({ col: 0, row: -1 });
    });

    it('should return correct vector for RIGHT', () => {
      const result = getDirectionVector(Direction.RIGHT);
      expect(result).toEqual({ col: 1, row: 0 });
    });

    it('should return correct vector for DOWN', () => {
      const result = getDirectionVector(Direction.DOWN);
      expect(result).toEqual({ col: 0, row: 1 });
    });

    it('should return correct vector for LEFT', () => {
      const result = getDirectionVector(Direction.LEFT);
      expect(result).toEqual({ col: -1, row: 0 });
    });

    it('should return zero vector for NONE', () => {
      const result = getDirectionVector(Direction.NONE);
      expect(result).toEqual({ col: 0, row: 0 });
    });
  });

  describe('getOppositeDirection', () => {
    it('should return opposite direction', () => {
      expect(getOppositeDirection(Direction.UP)).toBe(Direction.DOWN);
      expect(getOppositeDirection(Direction.RIGHT)).toBe(Direction.LEFT);
      expect(getOppositeDirection(Direction.DOWN)).toBe(Direction.UP);
      expect(getOppositeDirection(Direction.LEFT)).toBe(Direction.RIGHT);
    });
  });

  describe('distance', () => {
    it('should calculate distance between two grid positions', () => {
      const result = distance({ col: 0, row: 0 }, { col: 3, row: 4 });
      expect(result).toBe(5);
    });

    it('should return 0 for same position', () => {
      const result = distance({ col: 5, row: 5 }, { col: 5, row: 5 });
      expect(result).toBe(0);
    });
  });

  describe('wrapPosition', () => {
    it('should wrap negative column to right side', () => {
      expect(wrapPosition(-1)).toBe(MAZE_COLS - 1);
    });

    it('should wrap column beyond maze to left side', () => {
      expect(wrapPosition(MAZE_COLS)).toBe(0);
    });

    it('should keep valid column unchanged', () => {
      expect(wrapPosition(5)).toBe(5);
    });
  });
});
