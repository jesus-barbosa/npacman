export const TILE_SIZE = 16;
export const MAZE_COLS = 28;
export const MAZE_ROWS = 31;
export const CANVAS_WIDTH = MAZE_COLS * TILE_SIZE;
export const CANVAS_HEIGHT = MAZE_ROWS * TILE_SIZE + 32;
export const HUD_HEIGHT = 32;

export const PACMAN_BASE_SPEED = 120;
export const GHOST_BASE_SPEED = 100;
export const FRIGHTENED_BASE_SPEED = 60;
export const EATEN_GHOST_SPEED = 200;

export const INITIAL_LIVES = 3;
export const EXTRA_LIFE_SCORE = 10000;

export const FRIGHTENED_DURATION = 6000;
export const POWER_UP_SPEED_BOOST_DURATION = 5000;
export const POWER_UP_SHIELD_DURATION = 3000;

export const FRUIT_SPAWN_THRESHOLD_1 = 70;
export const FRUIT_SPAWN_THRESHOLD_2 = 170;
export const FRUIT_DISPLAY_TIME = 10000;

export const SCATTER_TIMINGS = [
  7000, 7000, 5000, 5000, 3000, 3000, 1000, 1000, 0, 0,
];
export const CHASE_TIMINGS = [
  20000, 20000, 20000, 20000, 20000, 20000, 20000, 20000, 0, 0,
];

export const COLORS = {
  BLACK: 0x000000,
  WHITE: 0xffffff,
  YELLOW: 0xffff00,
  PINK: 0xffb8ff,
  RED: 0xff0000,
  CYAN: 0x00ffff,
  ORANGE: 0xffb852,
  BLUE: 0x2121de,
  DARK_BLUE: 0x0000bd,
  GHOST_FRIGHTENED: 0x2121de,
  GHOST_FRIGHTENED_END: 0xffffff,
  WALL: 0x2121de,
  DOT: 0xffb8ae,
  POWER_PELLET: 0xffb8ae,
  TUNNEL: 0x000000,
};
