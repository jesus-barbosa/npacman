import { ScoreValues } from '../types';

export const SCORE_VALUES: ScoreValues = {
  dot: 10,
  powerPellet: 50,
  ghostCombo: [200, 400, 800, 1600],
  fruit: 100,
  extraLife: 10000,
};

export function getGhostScore(comboIndex: number): number {
  const idx = Math.min(comboIndex, SCORE_VALUES.ghostCombo.length - 1);
  return SCORE_VALUES.ghostCombo[idx];
}
