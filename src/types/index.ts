import Phaser from 'phaser';

export enum TileType {
  EMPTY = 0,
  WALL = 1,
  DOT = 2,
  POWER_PELLET = 3,
  GHOST_HOUSE = 4,
  GHOST_DOOR = 5,
  TUNNEL = 6,
}

export enum Direction {
  NONE = -1,
  UP = 0,
  RIGHT = 1,
  DOWN = 2,
  LEFT = 3,
}

export enum GhostMode {
  SCATTER = 'scatter',
  CHASE = 'chase',
  FRIGHTENED = 'frightened',
  EATEN = 'eaten',
  IN_HOUSE = 'in_house',
}

export enum GhostName {
  BLINKY = 'blinky',
  PINKY = 'pinky',
  INKY = 'inky',
  CLYDE = 'clyde',
}

export enum PowerUpType {
  SPEED_BOOST = 'speed_boost',
  SHIELD = 'shield',
  TELEPORT = 'teleport',
}

export enum FruitType {
  CHERRY = 'cherry',
  STRAWBERRY = 'strawberry',
  ORANGE = 'orange',
  APPLE = 'apple',
  MELON = 'melon',
  GALAXIAN = 'galaxian',
}

export interface Position {
  x: number;
  y: number;
}

export interface GridPosition {
  col: number;
  row: number;
}

export interface LevelDifficulty {
  pacmanSpeed: number;
  ghostSpeed: number;
  frightenedSpeed: number;
  scatterDuration: number;
  chaseDuration: number;
  frightenedDuration: number;
  ghostsReleased: number;
}

export interface FruitDefinition {
  type: FruitType;
  points: number;
  color: number;
}

export interface ScoreValues {
  dot: number;
  powerPellet: number;
  ghostCombo: number[];
  fruit: number;
  extraLife: number;
}

export interface GhostConfig {
  name: GhostName;
  color: number;
  scatterTarget: GridPosition;
  releaseDelay: number;
}

export interface GameData {
  score: number;
  lives: number;
  level: number;
  dotsEaten: number;
  ghostsEatenCombo: number;
}

export interface HighScore {
  name: string;
  score: number;
  level: number;
  date: string;
}

export interface GameScene extends Phaser.Scene {
  pacman: any;
  ghosts: any[];
  dots: Phaser.GameObjects.Group;
  powerPellets: Phaser.GameObjects.Group;
  fruits: Phaser.GameObjects.Group;
  powerUps: Phaser.GameObjects.Group;
  walls: Phaser.GameObjects.Group;
  maze: number[][];
  gameData: GameData;
}
