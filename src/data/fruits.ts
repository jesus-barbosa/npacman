import { FruitType, FruitDefinition } from '../types';

export const FRUIT_DEFINITIONS: Record<number, FruitDefinition> = {
  1: { type: FruitType.CHERRY, points: 100, color: 0xff0000 },
  2: { type: FruitType.STRAWBERRY, points: 300, color: 0xff69b4 },
  3: { type: FruitType.ORANGE, points: 500, color: 0xffb852 },
  4: { type: FruitType.APPLE, points: 700, color: 0xff0000 },
  5: { type: FruitType.MELON, points: 1000, color: 0x00ff00 },
};

export function getFruitForLevel(level: number): FruitDefinition {
  if (level <= 5) {
    return FRUIT_DEFINITIONS[level];
  }
  return { type: FruitType.GALAXIAN, points: 2000 + (level - 5) * 500, color: 0x00ffff };
}
