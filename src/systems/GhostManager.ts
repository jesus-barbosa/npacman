import Phaser from 'phaser';
import { GhostMode, Direction, GhostName } from '../types';
import { SCATTER_TIMINGS, CHASE_TIMINGS } from '../data/constants';

interface GhostState {
  name: GhostName;
  mode: GhostMode;
  direction: Direction;
  released: boolean;
}

export class GhostManager {
  private scene: Phaser.Scene;
  private ghostStates: Map<GhostName, GhostState> = new Map();
  private globalMode: 'scatter' | 'chase' = 'scatter';
  private modeTimer: number = 0;
  private modeIndex: number = 0;
  private frightenedTimer: number = 0;
  private scatterChaseTimings: number[] = [];
  private level: number = 1;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.initGhostStates();
  }

  private initGhostStates(): void {
    const names = [GhostName.BLINKY, GhostName.PINKY, GhostName.INKY, GhostName.CLYDE];
    names.forEach(name => {
      this.ghostStates.set(name, {
        name,
        mode: GhostMode.SCATTER,
        direction: Direction.LEFT,
        released: false,
      });
    });
  }

  setLevel(level: number): void {
    this.level = level;
    const idx = Math.min(level - 1, SCATTER_TIMINGS.length - 1);
    this.scatterChaseTimings = [];

    for (let i = 0; i < SCATTER_TIMINGS.length; i++) {
      if (i % 2 === 0) {
        this.scatterChaseTimings.push(SCATTER_TIMINGS[idx]);
      } else {
        this.scatterChaseTimings.push(CHASE_TIMINGS[idx]);
      }
    }

    this.modeIndex = 0;
    this.globalMode = 'scatter';
    this.modeTimer = this.scatterChaseTimings[0] || 0;
  }

  getGlobalMode(): 'scatter' | 'chase' {
    return this.globalMode;
  }

  getGhostState(name: GhostName): GhostState | undefined {
    return this.ghostStates.get(name);
  }

  getGhostMode(name: GhostName): GhostMode {
    return this.ghostStates.get(name)?.mode || GhostMode.SCATTER;
  }

  releaseGhost(name: GhostName): void {
    const state = this.ghostStates.get(name);
    if (state) {
      state.released = true;
      state.mode = this.globalMode === 'scatter' ? GhostMode.SCATTER : GhostMode.CHASE;
    }
  }

  setFrightened(): void {
    const diff = this.getFrightenedDuration();
    this.frightenedTimer = diff;

    this.ghostStates.forEach((state) => {
      if (state.released && state.mode !== GhostMode.EATEN) {
        state.mode = GhostMode.FRIGHTENED;
      }
    });
  }

  private getFrightenedDuration(): number {
    const durations = [6000, 5500, 5000, 4500, 4000, 3500, 3000, 2500, 2000, 1500];
    const idx = Math.min(this.level - 1, durations.length - 1);
    return durations[idx];
  }

  setEaten(name: GhostName): void {
    const state = this.ghostStates.get(name);
    if (state) {
      state.mode = GhostMode.EATEN;
    }
  }

  restoreMode(name: GhostName): void {
    const state = this.ghostStates.get(name);
    if (state && state.mode === GhostMode.EATEN) {
      state.mode = this.globalMode === 'scatter' ? GhostMode.SCATTER : GhostMode.CHASE;
    }
  }

  update(delta: number): void {
    if (this.frightenedTimer > 0) {
      this.frightenedTimer -= delta;
      if (this.frightenedTimer <= 0) {
        this.frightenedTimer = 0;
        this.restoreAllGhosts();
      }
      return;
    }

    if (this.modeTimer > 0) {
      this.modeTimer -= delta;
      if (this.modeTimer <= 0) {
        this.switchGlobalMode();
      }
    }
  }

  private switchGlobalMode(): void {
    this.modeIndex++;
    if (this.modeIndex >= this.scatterChaseTimings.length) {
      this.modeIndex = this.scatterChaseTimings.length - 1;
    }

    this.globalMode = this.modeIndex % 2 === 0 ? 'scatter' : 'chase';
    this.modeTimer = this.scatterChaseTimings[this.modeIndex] || 0;

    this.ghostStates.forEach((state) => {
      if (state.released && state.mode !== GhostMode.FRIGHTENED && state.mode !== GhostMode.EATEN) {
        state.mode = this.globalMode === 'scatter' ? GhostMode.SCATTER : GhostMode.CHASE;
      }
    });
  }

  private restoreAllGhosts(): void {
    this.ghostStates.forEach((state) => {
      if (state.released && state.mode !== GhostMode.EATEN) {
        state.mode = this.globalMode === 'scatter' ? GhostMode.SCATTER : GhostMode.CHASE;
      }
    });
  }

  isFrightenedEnding(): boolean {
    return this.frightenedTimer > 0 && this.frightenedTimer < 2000;
  }

  getFrightenedTimer(): number {
    return this.frightenedTimer;
  }

  reset(): void {
    this.ghostStates.clear();
    this.initGhostStates();
    this.globalMode = 'scatter';
    this.modeTimer = 0;
    this.modeIndex = 0;
    this.frightenedTimer = 0;
  }
}
