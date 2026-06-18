# SPEC.md - Pac-Man Game Specification

## 1. Overview

A faithful recreation of the classic Pac-Man arcade game built with modern web technologies. The game features original arcade mechanics, classic ghost AI, multiple levels with gradual difficulty scaling, and mobile support via touch controls.

**Target:** Commercial-quality, open-source Pac-Man game deployed as a web application.

---

## 2. Technology Stack

| Component         | Technology                          |
|-------------------|-------------------------------------|
| Language          | TypeScript                          |
| Rendering         | HTML5 Canvas via Phaser 3           |
| Framework         | Phaser 3 (latest stable)            |
| Bundler           | Vite                                |
| Audio             | Howler.js                           |
| Persistence       | localStorage                        |
| Deployment        | GitHub Pages                        |
| Testing           | Vitest (unit/integration) + manual  |
| CI/CD             | GitHub Actions                      |

---

## 3. Architecture

### 3.1 Scene-Based Structure (Phaser 3 default)

```
Scenes/
├── BootScene          # Asset loading, initialization
├── MenuScene          # Title screen, play button, options
├── GameScene          # Main gameplay
├── PauseScene         # Pause overlay (overlay on GameScene)
├── LevelCompleteScene # Level transition, score summary
├── GameOverScene      # Final score, high scores, retry
└── SettingsScene      # Audio, controls, graphics options
```

### 3.2 Core Systems

- **GameManager** – Orchestrates scenes, level progression, game state
- **InputManager** – Keyboard, touch, and gamepad handling
- **AudioManager** – Sound effects and music via Howler.js
- **ScoreManager** – Score tracking, high score persistence
- **LevelManager** – Maze data, level definitions, difficulty scaling
- **GhostManager** – Ghost spawning, AI state machine, scatter/chase modes

---

## 4. Game Design

### 4.1 Maze

- **Original arcade maze** – Faithful recreation of the 1980 Pac-Man maze
- Maze data stored as 2D tile arrays (TypeScript constants)
- Tile types: wall, dot, power pellet, ghost house, tunnel, empty

### 4.2 Levels

- **10 levels** with gradual difficulty scaling
- Difficulty parameters that increase per level:
  - Pac-Man speed
  - Ghost speed (normal, frightened)
  - Ghost AI mode timing (scatter/chase duration)
  - Frightened mode duration (shorter in later levels)
  - Number of ghosts released from house per level
  - Fruit type and point value per level

### 4.3 Characters

#### Pac-Man
- Animated sprite (mouth open/close cycle)
- Movement: 4 directions, grid-based
- Speed: increases slightly per level
- Lives: 3 (with extra life at 10,000 points)

#### Ghosts (Classic Behaviors)

Each ghost has a unique targeting tile when in **CHASE** mode:

| Ghost  | Color  | Targeting Behavior                                      |
|--------|--------|---------------------------------------------------------|
| Blinky | Red    | Targets tile directly ahead of Pac-Man                  |
| Pinky  | Pink   | Targets 4 tiles ahead of Pac-Man                        |
| Inky   | Cyan   | Complex: vector from Blinky to 2 tiles ahead of Pac-Man |
| Clyde  | Orange | Scatter when far, chase (target tile) when close        |

**Ghost Modes:**
- **SCATTER** – Each ghost heads to its assigned corner of the maze
- **CHASE** – Each ghost uses its unique targeting formula
- **FRIGHTENED** – Random movement, vulnerable to Pac-Man (blue ghosts)
- **EATEN** – Returns to ghost house (eyes only, fast speed)

Mode timing per level:
- Scatter → Chase → Scatter → Chase → ... (pattern gets shorter per level)
- Frightened duration decreases per level

### 4.4 Dots & Pellets

| Item          | Points | Count per Level |
|---------------|--------|-----------------|
| Small dot     | 10     | ~240            |
| Power pellet  | 50     | 4               |

### 4.5 Fruit Bonuses

Fruits appear after eating 70 and 170 dots. Type varies by level:

| Level | Fruit      | Points |
|-------|------------|--------|
| 1     | Cherry     | 100    |
| 2     | Strawberry | 300    |
| 3     | Orange     | 500    |
| 4     | Apple      | 700    |
| 5     | Melon      | 1,000  |
| 6+    | Galaxian   | 2,000+ |

### 4.6 Power-Ups (Beyond Classic)

In addition to power pellets, the following power-ups can appear:

| Power-Up      | Effect                                  | Duration |
|---------------|------------------------------------------|----------|
| Speed Boost   | Pac-Man moves 2x speed                  | 5 sec    |
| Shield        | Invincibility (one hit protection)       | 3 sec    |
| Teleport      | Creates paired exit portals in maze      | Until used|

Power-ups spawn randomly with decreasing rarity:
- Speed Boost: Common (40%)
- Shield: Uncommon (35%)
- Teleport: Rare (25%)

### 4.7 Scoring

Original arcade scoring system:

| Action                  | Points              |
|-------------------------|---------------------|
| Eat small dot           | 10                  |
| Eat power pellet        | 50                  |
| Eat ghost (1st in combo)| 200                 |
| Eat ghost (2nd in combo)| 400                 |
| Eat ghost (3rd in combo)| 800                 |
| Eat ghost (4th in combo)| 1,600               |
| Eat fruit               | 100-2,000 (varies)  |
| Extra life              | Awarded at 10,000 pts|

### 4.8 Difficulty Scaling

Per level, the following parameters increase:

```typescript
interface LevelDifficulty {
  pacmanSpeed: number;        // Starting: 80% of max, +2% per level
  ghostSpeed: number;         // Starting: 75% of max, +3% per level
  frightenedSpeed: number;    // Starting: 50% of max, +2% per level
  scatterDuration: number;    // Starting: 7 sec, -0.5 sec per level
  chaseDuration: number;      // Starting: 20 sec, +1 sec per level
  frightenedDuration: number; // Starting: 6 sec, -0.5 sec per level
  ghostsReleased: number;     // Starting: 4, varies per level
}
```

---

## 5. Controls

### 5.1 Keyboard

| Action      | Player 1 |
|-------------|----------|
| Move Up     | W / ↑    |
| Move Down   | S / ↓    |
| Move Left   | A / ←    |
| Move Right  | D / →    |
| Pause       | Esc/P    |

### 5.2 Touch (Mobile)

- **On-screen virtual joystick** (4-directional d-pad)
- Responsive layout adapts to screen size
- Portrait and landscape support
- Touch zones: left half for movement, right half for pause

### 5.3 Gamepad

- Basic gamepad support via Phaser's Gamepad plugin
- D-pad or analog stick for movement
- Start button for pause

---

## 6. Game States & Screens

### 6.1 Start Screen (MenuScene)
- Game title with animated Pac-Man
- "Play" button
- "Settings" button
- High scores display
- Controls instruction overlay

### 6.2 Gameplay (GameScene)
- Maze rendered with dots, walls, ghosts, Pac-Man
- HUD: Score, Lives, Level, High Score
- Fruit spawn indicators
- Power-up active indicators

### 6.3 Pause Screen (PauseScene)
- Overlay on GameScene
- Resume button
- Restart button
- Settings button
- Quit to menu button

### 6.4 Level Complete Screen (LevelCompleteScene)
- "Level Complete!" message
- Score summary (dots eaten, ghosts eaten, fruit bonuses)
- Bonus points for remaining time/lives
- "Next Level" button

### 6.5 Game Over Screen (GameOverScene)
- "Game Over" message
- Final score display
- High score list (top 10)
- "Retry" button
- "Menu" button

### 6.6 Settings Screen (SettingsScene)
- Sound effects volume slider
- Music volume slider
- Mute toggle
- Graphics quality (if applicable)

---

## 7. Audio

### 7.1 Implementation

- **Howler.js** for cross-browser audio
- Web Audio API backend
- Sprite-based audio for efficient memory usage

### 7.2 Sound Effects (Original Arcade + Custom)

| Sound                | Description                           |
|----------------------|---------------------------------------|
| waka-waka            | Pac-Man eating dots (classic)         |
| power-pellet         | Power pellet consumed                 |
| ghost-eaten          | Ghost eaten by Pac-Man                |
| death                | Pac-Man loses a life                  |
| fruit-eaten          | Fruit collected                       |
| extra-life           | Extra life awarded                    |
| game-over            | All lives lost                        |
| level-complete       | Level cleared                         |
| start-game           | Game start jingle                     |
| siren                | Background ambient (classic)          |
| power-up-activated   | New: power-up collected               |
| shield-hit           | New: shield blocks ghost              |
| teleport             | New: teleport portal used             |

### 7.3 Background Music

- Title screen music (retro synth or classic arcade style)
- Game over music
- Level complete jingle

---

## 8. Graphics

### 8.1 Style

- **Modern vector style** - Clean, smooth geometric shapes
- No pixel art; crisp at any resolution
- Consistent color palette

### 8.2 Code-Generated Sprites

All game characters rendered programmatically using Phaser graphics:

- **Pac-Man** - Circle with animated mouth (arc animation)
- **Ghosts** - Dome shape with eyes (direction-aware)
- **Dots** - Small filled circles
- **Power Pellets** - Larger circles with pulsing animation
- **Walls** - Rounded rectangles with glow effect
- **Fruits** - Simple geometric fruit shapes
- **Power-ups** - Colored geometric icons with glow

### 8.3 Animations

- Pac-Man: Mouth open/close cycle (4 frames)
- Ghosts: Body wobble, eye direction change
- Dots: Subtle pulse on power pellets
- Death: Pac-Man shrinking/deflating animation
- Ghost eaten: Eyes-only return to ghost house
- Fruit: Appear with bounce, disappear after timer

---

## 9. Project Structure

```
npacman/
├── public/
│   └── assets/
│       └── audio/          # Sound effect files (.mp3/.ogg)
├── src/
│   ├── main.ts            # Entry point, Phaser config
│   ├── scenes/
│   │   ├── BootScene.ts
│   │   ├── MenuScene.ts
│   │   ├── GameScene.ts
│   │   ├── PauseScene.ts
│   │   ├── LevelCompleteScene.ts
│   │   ├── GameOverScene.ts
│   │   └── SettingsScene.ts
│   ├── entities/
│   │   ├── PacMan.ts
│   │   ├── Ghost.ts
│   │   ├── Blinky.ts
│   │   ├── Pinky.ts
│   │   ├── Inky.ts
│   │   ├── Clyde.ts
│   │   ├── Dot.ts
│   │   ├── PowerPellet.ts
│   │   ├── Fruit.ts
│   │   └── PowerUp.ts
│   ├── systems/
│   │   ├── GameManager.ts
│   │   ├── InputManager.ts
│   │   ├── AudioManager.ts
│   │   ├── ScoreManager.ts
│   │   ├── LevelManager.ts
│   │   └── GhostManager.ts
│   ├── data/
│   │   ├── mazes.ts          # Maze layout data
│   │   ├── levels.ts         # Level difficulty configs
│   │   ├── fruits.ts         # Fruit definitions
│   │   ├── scoring.ts        # Score values
│   │   └── constants.ts      # Game constants
│   ├── utils/
│   │   ├── grid.ts           # Grid math helpers
│   │   ├── pathfinding.ts    # Ghost pathfinding
│   │   └── storage.ts        # localStorage wrapper
│   └── types/
│       └── index.ts          # TypeScript type definitions
├── tests/
│   ├── unit/
│   │   ├── ghost.test.ts
│   │   ├── scoring.test.ts
│   │   ├── level.test.ts
│   │   └── grid.test.ts
│   └── integration/
│       └── gameplay.test.ts
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── SPEC.md
└── .github/
    └── workflows/
        └── ci.yml           # CI/CD pipeline
```

---

## 10. Testing Strategy

### 10.1 Unit Tests (Vitest)
- Ghost AI targeting calculations
- Score calculation functions
- Grid math and pathfinding
- Level difficulty parameter generation
- localStorage persistence

### 10.2 Integration Tests
- Scene transitions
- Ghost spawning and mode switching
- Power-up effects on gameplay
- Score persistence across sessions
- Level completion detection

### 10.3 Manual Testing
- Playtesting each level
- Mobile touch controls
- Cross-browser compatibility
- Performance profiling
- Audio playback verification

### 10.4 CI/CD (GitHub Actions)
- Lint (ESLint + Prettier)
- Type check (TypeScript)
- Unit/Integration tests
- Build verification
- Deploy to GitHub Pages on main branch push

---

## 11. Deployment

- **GitHub Pages** for hosting
- Auto-deploy on push to `main`
- Build output in `dist/` directory
- Custom domain support (optional)

---

## 12. Performance Targets

- **60 FPS** on desktop
- **30+ FPS** on mobile devices
- **< 2 sec** initial load time
- **< 50 MB** total asset size (audio + code)
- Smooth gameplay on devices from 2018+

---

## 13. Non-Goals (Explicitly Excluded)

- Multiplayer / online features
- Accessibility features (colorblind modes, screen reader, etc.)
- Monetization (ads, IAP, etc.)
- Level editor
- Backend server / online leaderboard

---

## 14. Success Criteria

1. Faithful recreation of classic Pac-Man gameplay
2. All 4 ghosts exhibit distinct, classic AI behaviors
3. Smooth controls on desktop (keyboard) and mobile (touch)
4. 10 playable levels with progressive difficulty
5. All 6 game screens functional
6. Audio system with classic arcade sounds
7. High score persistence via localStorage
8. 90%+ test coverage on core systems
9. Passes Lighthouse performance audit (90+)
10. Deployed and playable on GitHub Pages
