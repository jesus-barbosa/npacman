import { describe, it, expect, vi } from 'vitest';
import { MAZE_DATA } from '../../src/data/mazes';
import { Blinky } from '../../src/entities/Blinky';
import { Pinky } from '../../src/entities/Pinky';
import { Inky } from '../../src/entities/Inky';
import { Clyde } from '../../src/entities/Clyde';
import { GhostMode } from '../../src/types';

const mockGraphics = {
  setDepth: vi.fn(),
  clear: vi.fn(),
  fillStyle: vi.fn(),
  fillCircle: vi.fn(),
  fillRect: vi.fn(),
  fillTriangle: vi.fn(),
  fillPath: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  strokePath: vi.fn(),
  lineStyle: vi.fn(),
  strokeCircle: vi.fn(),
  arc: vi.fn(),
  closePath: vi.fn(),
};

const mockScene = {
  add: {
    graphics: vi.fn(() => mockGraphics),
  },
} as any;

describe('Ghost AI Targeting', () => {
  describe('Blinky', () => {
    it('should target pacman position directly', () => {
      const ghost = new Blinky(mockScene, MAZE_DATA, 14, 11);
      const pacmanPos = { col: 10, row: 20 };
      const target = (ghost as any).calculateChaseTarget(pacmanPos);
      expect(target).toEqual({ col: 10, row: 20 });
    });
  });

  describe('Pinky', () => {
    it('should target 4 tiles ahead of pacman', () => {
      const ghost = new Pinky(mockScene, MAZE_DATA, 12, 14);
      const pacmanPos = { col: 10, row: 20 };
      const target = (ghost as any).calculateChaseTarget(pacmanPos);
      expect(target).toEqual({ col: 14, row: 20 });
    });
  });

  describe('Inky', () => {
    it('should use vector from blinky to pivot point', () => {
      const ghost = new Inky(mockScene, MAZE_DATA, 14, 14);
      const pacmanPos = { col: 10, row: 20 };
      const blinkyPos = { col: 5, row: 15 };
      const target = (ghost as any).calculateChaseTarget(pacmanPos, blinkyPos);

      // pivot = (10+2, 20) = (12, 20)
      // vector = (12-5, 20-15) = (7, 5)
      // target = (12+7, 20+5) = (19, 25)
      expect(target).toEqual({ col: 19, row: 25 });
    });

    it('should fall back to pacman position if no blinky position', () => {
      const ghost = new Inky(mockScene, MAZE_DATA, 14, 14);
      const pacmanPos = { col: 10, row: 20 };
      const target = (ghost as any).calculateChaseTarget(pacmanPos);
      expect(target).toEqual({ col: 10, row: 20 });
    });
  });

  describe('Clyde', () => {
    it('should target pacman when far away', () => {
      const ghost = new Clyde(mockScene, MAZE_DATA, 0, 30);
      ghost.gridPosition = { col: 0, row: 30 };
      const pacmanPos = { col: 25, row: 5 };
      const target = (ghost as any).calculateChaseTarget(pacmanPos);
      expect(target).toEqual({ col: 25, row: 5 });
    });

    it('should target scatter position when close', () => {
      const ghost = new Clyde(mockScene, MAZE_DATA, 0, 30);
      ghost.gridPosition = { col: 5, row: 25 };
      const pacmanPos = { col: 6, row: 26 };
      const target = (ghost as any).calculateChaseTarget(pacmanPos);
      expect(target).toEqual({ col: 0, row: 30 });
    });
  });
});
