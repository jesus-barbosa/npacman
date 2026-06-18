import Phaser from 'phaser';
import { Direction, GhostMode, GhostName, PowerUpType } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, HUD_HEIGHT, COLORS, TILE_SIZE, FRUIT_SPAWN_THRESHOLD_1, FRUIT_SPAWN_THRESHOLD_2, FRUIT_DISPLAY_TIME, POWER_UP_SPEED_BOOST_DURATION, POWER_UP_SHIELD_DURATION } from '../data/constants';
import { MAZE_DATA, PACMAN_START, GHOST_START_POSITIONS } from '../data/mazes';
import { getFruitForLevel } from '../data/fruits';
import { PacMan } from '../entities/PacMan';
import { Blinky } from '../entities/Blinky';
import { Pinky } from '../entities/Pinky';
import { Inky } from '../entities/Inky';
import { Clyde } from '../entities/Clyde';
import { Dot } from '../entities/Dot';
import { PowerPellet } from '../entities/PowerPellet';
import { Fruit } from '../entities/Fruit';
import { PowerUp } from '../entities/PowerUp';
import { GameManager } from '../systems/GameManager';
import { InputManager } from '../systems/InputManager';
import { AudioManager } from '../systems/AudioManager';
import { LevelManager } from '../systems/LevelManager';
import { GhostManager } from '../systems/GhostManager';
import { getGhostScore } from '../data/scoring';

export class GameScene extends Phaser.Scene {
  pacman!: PacMan;
  ghosts: (Blinky | Pinky | Inky | Clyde)[] = [];
  dots: Dot[] = [];
  powerPellets: PowerPellet[] = [];
  fruits: Fruit[] = [];
  powerUps: PowerUp[] = [];
  maze: number[][] = [];
  gameManager!: GameManager;
  inputManager!: InputManager;
  audioManager!: AudioManager;
  levelManager!: LevelManager;
  ghostManager!: GhostManager;
  private scoreText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private highScoreText!: Phaser.GameObjects.Text;
  private totalDots: number = 0;
  private dotsEaten: number = 0;
  private fruitSpawned1: boolean = false;
  private fruitSpawned2: boolean = false;
  private activeFruit: Fruit | null = null;
  private powerUpSpawnTimer: number = 0;
  private isPaused: boolean = false;
  private isDying: boolean = false;
  private levelComplete: boolean = false;
  private readyTimer: number = 2000;
  private isReady: boolean = false;
  private mazeGraphics!: Phaser.GameObjects.Graphics;
  private hudGraphics!: Phaser.GameObjects.Graphics;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: { level?: number }): void {
    this.isPaused = false;
    this.isDying = false;
    this.levelComplete = false;
    this.readyTimer = 2000;
    this.isReady = false;
    this.fruitSpawned1 = false;
    this.fruitSpawned2 = false;
    this.activeFruit = null;
    this.powerUpSpawnTimer = 0;
    this.dotsEaten = 0;
    this.ghosts = [];
    this.dots = [];
    this.powerPellets = [];
    this.fruits = [];
    this.powerUps = [];

    this.levelManager = new LevelManager();
    this.levelManager.setLevel(data.level || 1);

    this.gameManager = new GameManager(this);
    if (data.level && data.level > 1) {
      for (let i = 1; i < data.level; i++) {
        this.gameManager.nextLevel();
      }
    }
  }

  create(): void {
    this.cameras.main.setBackgroundColor(COLORS.BLACK);

    this.mazeGraphics = this.add.graphics();
    this.mazeGraphics.setDepth(1);
    this.hudGraphics = this.add.graphics();
    this.hudGraphics.setDepth(20);

    this.maze = this.levelManager.getMaze();
    this.inputManager = new InputManager(this);
    this.audioManager = new AudioManager(this);
    this.audioManager.init();
    this.ghostManager = new GhostManager(this);
    this.ghostManager.setLevel(this.levelManager.getLevel());

    this.drawMaze();
    this.createEntities();
    this.createHUD();

    this.audioManager.play('start-game');

    this.time.delayedCall(2000, () => {
      this.isReady = true;
      this.audioManager.playSiren();
    });
  }

  private drawMaze(): void {
    this.mazeGraphics.clear();

    for (let row = 0; row < this.maze.length; row++) {
      for (let col = 0; col < this.maze[row].length; col++) {
        const tile = this.maze[row][col];
        const x = col * TILE_SIZE;
        const y = row * TILE_SIZE + HUD_HEIGHT;

        if (tile === 1) {
          this.mazeGraphics.fillStyle(COLORS.WALL, 1);
          this.mazeGraphics.fillRect(x, y, TILE_SIZE, TILE_SIZE);

          this.mazeGraphics.fillStyle(0x000033, 1);
          this.mazeGraphics.fillRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        } else if (tile === 5) {
          this.mazeGraphics.fillStyle(0xffb8ff, 1);
          this.mazeGraphics.fillRect(x, y + TILE_SIZE / 2 - 1, TILE_SIZE, 2);
        }
      }
    }
  }

  private createEntities(): void {
    const ghostPositions = this.levelManager.getGhostStartPositions();

    this.pacman = new PacMan(
      this,
      this.maze,
      PACMAN_START.col,
      PACMAN_START.row
    );
    this.pacman.setSpeed(this.levelManager.getPacmanSpeed());

    this.ghosts = [
      new Blinky(this, this.maze, ghostPositions[0].col, ghostPositions[0].row),
      new Pinky(this, this.maze, ghostPositions[1].col, ghostPositions[1].row),
      new Inky(this, this.maze, ghostPositions[2].col, ghostPositions[2].row),
      new Clyde(this, this.maze, ghostPositions[3].col, ghostPositions[3].row),
    ];

    this.ghosts.forEach((ghost, i) => {
      ghost.setSpeed(this.levelManager.getGhostSpeed());
    });

    for (let row = 0; row < this.maze.length; row++) {
      for (let col = 0; col < this.maze[row].length; col++) {
        const tile = this.maze[row][col];
        if (tile === 2) {
          this.dots.push(new Dot(this, col, row));
          this.totalDots++;
        } else if (tile === 3) {
          this.powerPellets.push(new PowerPellet(this, col, row));
          this.totalDots++;
        }
      }
    }
  }

  private createHUD(): void {
    this.hudGraphics.clear();
    this.hudGraphics.fillStyle(0x000000, 1);
    this.hudGraphics.fillRect(0, 0, CANVAS_WIDTH, HUD_HEIGHT);

    this.scoreText = this.add.text(8, 8, 'SCORE: 0', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ffffff',
    });
    this.scoreText.setDepth(21);

    this.livesText = this.add.text(CANVAS_WIDTH / 2 - 40, 8, 'LIVES: 3', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ffffff',
    });
    this.livesText.setDepth(21);

    this.levelText = this.add.text(CANVAS_WIDTH - 80, 8, 'LEVEL: 1', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ffffff',
    });
    this.levelText.setDepth(21);

    const highScore = this.gameManager.getScore();
    this.highScoreText = this.add.text(CANVAS_WIDTH / 2, 8, `HI: ${highScore}`, {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ffffff',
    });
    this.highScoreText.setOrigin(0.5, 0);
    this.highScoreText.setDepth(21);
  }

  update(time: number, delta: number): void {
    if (this.isPaused) return;

    if (this.isDying || this.levelComplete) return;

    if (!this.isReady) {
      this.readyTimer -= delta;
      if (this.readyTimer <= 0) {
        this.isReady = true;
        this.audioManager.playSiren();
      }
      return;
    }

    this.handleInput();
    this.updateEntities(delta);
    this.checkCollisions();
    this.updateHUD();
    this.checkLevelComplete();
    this.spawnPowerUps(delta);
  }

  private handleInput(): void {
    const direction = this.inputManager.getDirection();
    if (direction !== Direction.NONE) {
      this.pacman.setNextDirection(direction);
    }

    if (this.inputManager.isPausePressed()) {
      this.togglePause();
    }
  }

  private updateEntities(delta: number): void {
    this.pacman.update(delta, this.maze);

    const pacmanGridPos = this.pacman.gridPosition;
    const blinkyPos = this.ghosts[0]?.gridPosition;

    this.ghostManager.update(delta);

    this.ghosts.forEach((ghost, i) => {
      const ghostState = this.ghostManager.getGhostState(ghost.name);
      if (ghostState) {
        ghost.setMode(ghostState.mode);
        if (ghostState.released && !ghost.isReleased) {
          ghost.isReleased = true;
        }
      }

      const speed = ghost.mode === GhostMode.FRIGHTENED
        ? this.levelManager.getFrightenedSpeed()
        : ghost.mode === GhostMode.EATEN
        ? this.levelManager.getEatenSpeed()
        : this.levelManager.getGhostSpeed();

      ghost.setSpeed(speed);
      ghost.update(delta, this.maze, pacmanGridPos, blinkyPos);
    });

    this.powerPellets.forEach(p => p.update(delta));

    if (this.activeFruit) {
      const alive = this.activeFruit.update(delta);
      if (!alive) {
        this.activeFruit = null;
      }
    }

    this.powerUps = this.powerUps.filter(pu => pu.update(delta));
  }

  private checkCollisions(): void {
    this.checkDotCollisions();
    this.checkPowerPelletCollisions();
    this.checkGhostCollisions();
    this.checkFruitCollisions();
    this.checkPowerUpCollisions();
    this.checkFruitSpawn();
  }

  private checkDotCollisions(): void {
    const pacmanPos = this.pacman.getPosition();

    for (const dot of this.dots) {
      if (!dot.isEaten) {
        const dx = pacmanPos.x - dot.position.x;
        const dy = pacmanPos.y - dot.position.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < TILE_SIZE / 2) {
          if (dot.eat()) {
            this.dotsEaten++;
            this.gameManager.addDot();
            const extraLife = this.gameManager.addScore(10);
            this.audioManager.play('waka');
            if (extraLife) {
              this.showMessage('EXTRA LIFE!', 1500);
            }
          }
        }
      }
    }
  }

  private checkPowerPelletCollisions(): void {
    const pacmanPos = this.pacman.getPosition();

    for (const pellet of this.powerPellets) {
      if (!pellet.isEaten) {
        const dx = pacmanPos.x - pellet.position.x;
        const dy = pacmanPos.y - pellet.position.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < TILE_SIZE / 2) {
          if (pellet.eat()) {
            this.dotsEaten++;
            this.gameManager.addDot();
            this.gameManager.addScore(50);
            this.gameManager.resetGhostCombo();
            this.audioManager.play('power-pellet');
            this.audioManager.stopSiren();

            this.ghostManager.setFrightened();
            this.ghosts.forEach(ghost => {
              if (ghost.isReleased) {
                ghost.setMode(GhostMode.FRIGHTENED);
              }
            });

            this.time.delayedCall(this.levelManager.getFrightenedDuration(), () => {
              this.audioManager.playSiren();
            });
          }
        }
      }
    }
  }

  private checkGhostCollisions(): void {
    if (this.pacman.isDead) return;

    const pacmanPos = this.pacman.getPosition();

    for (const ghost of this.ghosts) {
      if (!ghost.isReleased) continue;

      const ghostPos = ghost.getPosition();
      const dx = pacmanPos.x - ghostPos.x;
      const dy = pacmanPos.y - ghostPos.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < TILE_SIZE / 2) {
        if (ghost.mode === GhostMode.FRIGHTENED) {
          const combo = this.gameManager.addGhostEaten();
          const points = getGhostScore(combo);
          this.gameManager.addScore(points);
          this.ghostManager.setEaten(ghost.name);
          ghost.setMode(GhostMode.EATEN);
          this.audioManager.play('ghost-eaten');
        } else if (ghost.mode !== GhostMode.EATEN) {
          if (this.pacman.hasShield) {
            this.pacman.hasShield = false;
            this.pacman.shieldTimer = 0;
            this.audioManager.play('shield-hit');
          } else {
            this.pacmanDeath();
          }
        }
      }
    }
  }

  private checkFruitCollisions(): void {
    if (!this.activeFruit || this.activeFruit.isEaten) return;

    const pacmanPos = this.pacman.getPosition();
    const fruitPos = this.activeFruit.position;
    const dx = pacmanPos.x - fruitPos.x;
    const dy = pacmanPos.y - fruitPos.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < TILE_SIZE / 2) {
      if (this.activeFruit.eat()) {
        this.gameManager.addScore(this.activeFruit.points);
        this.audioManager.play('fruit-eaten');
        this.activeFruit = null;
      }
    }
  }

  private checkPowerUpCollisions(): void {
    if (this.pacman.isDead) return;

    const pacmanPos = this.pacman.getPosition();

    this.powerUps = this.powerUps.filter(powerUp => {
      if (powerUp.isCollected) return false;

      const puPos = powerUp.position;
      const dx = pacmanPos.x - puPos.x;
      const dy = pacmanPos.y - puPos.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < TILE_SIZE / 2) {
        const type = powerUp.collect();
        if (type) {
          this.audioManager.play('power-up-activated');
          this.applyPowerUp(type);
        }
        return false;
      }
      return true;
    });
  }

  private applyPowerUp(type: PowerUpType): void {
    switch (type) {
      case PowerUpType.SPEED_BOOST:
        this.pacman.activateSpeedBoost(POWER_UP_SPEED_BOOST_DURATION);
        this.showMessage('SPEED BOOST!', 1000);
        break;
      case PowerUpType.SHIELD:
        this.pacman.activateShield(POWER_UP_SHIELD_DURATION);
        this.showMessage('SHIELD!', 1000);
        break;
      case PowerUpType.TELEPORT:
        this.pacman.position.x = CANVAS_WIDTH - this.pacman.position.x;
        this.showMessage('TELEPORT!', 1000);
        break;
    }
  }

  private checkFruitSpawn(): void {
    if (!this.fruitSpawned1 && this.dotsEaten >= FRUIT_SPAWN_THRESHOLD_1) {
      this.spawnFruit();
      this.fruitSpawned1 = true;
    }
    if (!this.fruitSpawned2 && this.dotsEaten >= FRUIT_SPAWN_THRESHOLD_2) {
      this.spawnFruit();
      this.fruitSpawned2 = true;
    }
  }

  private spawnFruit(): void {
    const fruitDef = getFruitForLevel(this.levelManager.getLevel());
    const fruit = new Fruit(this, 14, 17, fruitDef.type, fruitDef.points, fruitDef.color);
    this.activeFruit = fruit;
  }

  private spawnPowerUps(delta: number): void {
    this.powerUpSpawnTimer += delta;
    if (this.powerUpSpawnTimer >= 30000) {
      this.powerUpSpawnTimer = 0;

      if (this.powerUps.length < 3 && Math.random() < 0.3) {
        const types = [PowerUpType.SPEED_BOOST, PowerUpType.SHIELD, PowerUpType.TELEPORT];
        const weights = [0.4, 0.35, 0.25];
        const rand = Math.random();
        let type = types[0];
        let cumulative = 0;
        for (let i = 0; i < types.length; i++) {
          cumulative += weights[i];
          if (rand < cumulative) {
            type = types[i];
            break;
          }
        }

        let col: number, row: number;
        do {
          col = Math.floor(Math.random() * 28);
          row = Math.floor(Math.random() * 31);
        } while (this.maze[row][col] !== 2);

        this.powerUps.push(new PowerUp(this, col, row, type));
      }
    }
  }

  private checkLevelComplete(): void {
    if (this.levelComplete) return;

    const allDotsEaten = this.dots.every(d => d.isEaten) && this.powerPellets.every(p => p.isEaten);

    if (allDotsEaten) {
      this.levelComplete = true;
      this.audioManager.stopSiren();
      this.audioManager.stop('siren');
      this.audioManager.play('level-complete');

      this.time.delayedCall(2000, () => {
        this.gameManager.nextLevel();
        this.scene.start('LevelCompleteScene', {
          score: this.gameManager.getScore(),
          level: this.gameManager.getLevel() - 1,
        });
      });
    }
  }

  private pacmanDeath(): void {
    if (this.isDying) return;
    this.isDying = true;
    this.audioManager.stopSiren();
    this.audioManager.play('death');

    this.pacman.die();

    this.time.delayedCall(1500, () => {
      const gameOver = this.gameManager.loseLife();

      if (gameOver) {
        this.gameManager.saveHighScore();
        this.scene.start('GameOverScene', { score: this.gameManager.getScore() });
      } else {
        this.resetAfterDeath();
      }
    });
  }

  private resetAfterDeath(): void {
    const pacmanStart = this.levelManager.getPacmanStart();
    const ghostStarts = this.levelManager.getGhostStartPositions();

    this.pacman.reset(pacmanStart.col, pacmanStart.row);
    this.pacman.setSpeed(this.levelManager.getPacmanSpeed());

    this.ghosts.forEach((ghost, i) => {
      ghost.reset(ghostStarts[i].col, ghostStarts[i].row);
      ghost.setSpeed(this.levelManager.getGhostSpeed());
    });

    this.ghostManager.reset();
    this.ghostManager.setLevel(this.levelManager.getLevel());

    this.isDying = false;
    this.readyTimer = 2000;
    this.isReady = false;

    this.time.delayedCall(2000, () => {
      this.isReady = true;
      this.audioManager.playSiren();
    });
  }

  private togglePause(): void {
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.scene.launch('PauseScene');
      this.scene.pause();
    }
  }

  private updateHUD(): void {
    this.scoreText.setText(`SCORE: ${this.gameManager.getScore()}`);
    this.livesText.setText(`LIVES: ${this.gameManager.getLives()}`);
    this.levelText.setText(`LEVEL: ${this.gameManager.getLevel()}`);
    this.highScoreText.setText(`HI: ${this.gameManager.getScore()}`);
  }

  private showMessage(text: string, duration: number): void {
    const msg = this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, text, {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#ffff00',
      fontStyle: 'bold',
    });
    msg.setOrigin(0.5);
    msg.setDepth(25);

    this.time.delayedCall(duration, () => {
      msg.destroy();
    });
  }

  resumeGame(): void {
    this.isPaused = false;
    this.scene.resume();
  }

  restartGame(): void {
    this.scene.restart({ level: 1 });
  }

  goToMenu(): void {
    this.scene.start('MenuScene');
  }

  shutdown(): void {
    this.ghosts.forEach(g => g.destroy());
    this.dots.forEach(d => d.destroy());
    this.powerPellets.forEach(p => p.destroy());
    this.fruits.forEach(f => f.destroy());
    this.powerUps.forEach(p => p.destroy());
    if (this.pacman) this.pacman.destroy();
    if (this.audioManager) this.audioManager.destroy();
    if (this.inputManager) this.inputManager.destroy();
    if (this.mazeGraphics) this.mazeGraphics.destroy();
    if (this.hudGraphics) this.hudGraphics.destroy();
  }
}
