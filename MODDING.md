# Modding Guide

This guide explains how to create mods for the Tetris game using the built-in modding API.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Creating Your First Mod](#creating-your-first-mod)
3. [Available Hooks](#available-hooks)
4. [Example Mods](#example-mods)
5. [API Reference](#api-reference)

## Getting Started

Mods are created by extending the `TetrisMod` base class. The modding system provides hooks into various game events and allows you to modify game behavior.

### Accessing the Mod Loader

The mod loader is available through the global `tetrisApp` object:

```typescript
const modLoader = window.tetrisApp.getModLoader();
```

Or import directly if you're building with the project:

```typescript
import { modLoader, TetrisMod } from './mods/modloader';
```

## Creating Your First Mod

### Basic Mod Structure

```typescript
import { TetrisMod } from './mods/modloader';

class MyFirstMod extends TetrisMod {
  constructor() {
    super(
      'My First Mod',      // Mod name
      '1.0.0',             // Version
      'A description of what this mod does'
    );
  }

  protected init(): void {
    console.log(`${this.name} initialized!`);
  }
}

// Load the mod
modLoader.loadMod(new MyFirstMod());
```

## Available Hooks

The `TetrisMod` class provides several optional hooks you can override:

### Lifecycle Hooks

- **`init()`** - Called when the mod is loaded
- **`onLoad(game: TetrisGame)`** - Called when the mod is attached to a game instance

### Event Hooks

- **`onPieceSpawn(piece: TetrominoType)`** - Called before each piece spawns
- **`onLinesCleared(lines: number)`** - Called when lines are cleared
- **`onStateChange(state: GameState)`** - Called when the game state changes
- **`onGameOver(score: number)`** - Called when the game ends
- **`onUpdate(deltaTime: number)`** - Called every frame during the game loop

### Modification Hooks

- **`getNextPiece(currentNext: TetrominoType): TetrominoType`** - Modify the next piece
- **`calculateScore(baseScore: number, lines: number, level: number): number`** - Modify scoring
- **`getDropSpeed(baseSpeed: number, level: number): number`** - Modify gravity speed

## Example Mods

### 1. Double Points Mod

Doubles all scores earned in the game:

```typescript
import { TetrisMod } from './mods/modloader';

class DoublePointsMod extends TetrisMod {
  constructor() {
    super('Double Points', '1.0.0', 'Doubles all scores');
  }

  calculateScore(baseScore: number, lines: number, level: number): number {
    return baseScore * 2;
  }
}

modLoader.loadMod(new DoublePointsMod());
```

### 2. Gravity Modifier Mod

Makes the game faster by increasing gravity:

```typescript
import { TetrisMod } from './mods/modloader';

class FastGravityMod extends TetrisMod {
  constructor() {
    super('Fast Gravity', '1.0.0', 'Increases drop speed by 50%');
  }

  getDropSpeed(baseSpeed: number, level: number): number {
    return baseSpeed * 0.5; // Half the time = twice as fast
  }
}

modLoader.loadMod(new FastGravityMod());
```

### 3. Piece Predictor Mod

Logs upcoming pieces to the console:

```typescript
import { TetrisMod, TetrominoType } from './mods/modloader';

class PiecePredictorMod extends TetrisMod {
  constructor() {
    super('Piece Predictor', '1.0.0', 'Shows upcoming pieces in console');
  }

  onPieceSpawn(piece: TetrominoType): void {
    console.log(`🎯 Spawning: ${piece}`);
  }

  onStateChange(state: GameState): void {
    console.log(`Next piece: ${state.nextPiece}`);
  }
}

modLoader.loadMod(new PiecePredictorMod());
```

### 4. Line Counter Mod

Tracks and announces line clear milestones:

```typescript
import { TetrisMod } from './mods/modloader';

class LineCounterMod extends TetrisMod {
  private totalLines = 0;

  constructor() {
    super('Line Counter', '1.0.0', 'Tracks line clear milestones');
  }

  onLinesCleared(lines: number): void {
    this.totalLines += lines;
    
    if (this.totalLines % 10 === 0) {
      console.log(`🎉 Milestone: ${this.totalLines} lines cleared!`);
    }
  }
}

modLoader.loadMod(new LineCounterMod());
```

### 5. Combo Scoring Mod

Adds bonus points for consecutive line clears:

```typescript
import { TetrisMod } from './mods/modloader';

class ComboScoringMod extends TetrisMod {
  private comboCount = 0;
  private lastClearTime = 0;

  constructor() {
    super('Combo Scoring', '1.0.0', 'Bonus points for quick successive clears');
  }

  onLinesCleared(lines: number): void {
    const now = Date.now();
    
    // Reset combo if more than 5 seconds since last clear
    if (now - this.lastClearTime > 5000) {
      this.comboCount = 0;
    }
    
    this.comboCount++;
    this.lastClearTime = now;
    
    if (this.comboCount > 1) {
      console.log(`🔥 Combo x${this.comboCount}!`);
    }
  }

  calculateScore(baseScore: number, lines: number, level: number): number {
    const comboMultiplier = 1 + (this.comboCount - 1) * 0.1;
    return Math.floor(baseScore * comboMultiplier);
  }
}

modLoader.loadMod(new ComboScoringMod());
```

### 6. Random Piece Mod

Randomizes the next piece (chaos mode!):

```typescript
import { TetrisMod, TetrominoType, TETROMINOES } from './mods/modloader';

class RandomPieceMod extends TetrisMod {
  constructor() {
    super('Chaos Mode', '1.0.0', 'Randomizes incoming pieces');
  }

  getNextPiece(currentNext: TetrominoType): TetrominoType {
    const types = Object.keys(TETROMINOES) as TetrominoType[];
    const randomIndex = Math.floor(Math.random() * types.length);
    return types[randomIndex];
  }
}

modLoader.loadMod(new RandomPieceMod());
```

## API Reference

### TetrisMod Class

```typescript
abstract class TetrisMod {
  // Properties (read-only)
  readonly name: string;
  readonly version: string;
  readonly description: string;
  protected game: TetrisGame;

  // Constructor
  constructor(name: string, version: string, description: string);

  // Lifecycle
  onLoad(game: TetrisGame): void;
  protected init(): void;

  // Event Hooks (optional)
  onPieceSpawn?(piece: TetrominoType): void;
  onLinesCleared?(lines: number): void;
  onStateChange?(state: GameState): void;
  onGameOver?(score: number): void;
  onUpdate?(deltaTime: number): void;

  // Modification Hooks (optional)
  getNextPiece?(currentNext: TetrominoType): TetrominoType;
  calculateScore?(baseScore: number, lines: number, level: number): number;
  getDropSpeed?(baseSpeed: number, level: number): number;
}
```

### ModLoader Class

```typescript
class ModLoader {
  // Load/unload mods
  loadMod(mod: TetrisMod): void;
  unloadMod(mod: TetrisMod): void;
  unloadAllMods(): void;

  // Get loaded mods
  getMods(): TetrisMod[];

  // Internal methods (called by game)
  setGame(game: TetrisGame): void;
  notifyPieceSpawn(piece: TetrominoType): void;
  notifyLinesCleared(lines: number): void;
  notifyStateChange(state: GameState): void;
  notifyGameOver(score: number): void;
  modifyNextPiece(currentNext: TetrominoType): TetrominoType;
  modifyScore(baseScore: number, lines: number, level: number): number;
  modifyDropSpeed(baseSpeed: number, level: number): number;
  update(deltaTime: number): void;
}
```

## Tips for Modding

1. **Multiple Mods**: You can load multiple mods simultaneously. They will be executed in the order they were loaded.

2. **Mod Compatibility**: Be aware that some mods might conflict with each other (e.g., two mods modifying score calculation).

3. **Performance**: Keep `onUpdate` handlers lightweight as they run every frame.

4. **Debugging**: Use `console.log` to debug your mods. Open browser DevTools to see output.

5. **State Access**: Use `this.game.getState()` to access current game state from within your mod.

6. **Testing**: Test your mods thoroughly with different gameplay scenarios.

## Sharing Mods

To share your mods with others:

1. Create a separate file for your mod (e.g., `my-mod.ts`)
2. Export your mod class
3. Share the code via GitHub Gist, repository, or community forums
4. Include installation instructions

## Advanced: Dynamic Mod Loading

For advanced users, you can create a mod management UI:

```typescript
// Toggle mods on/off
const mod = new DoublePointsMod();
modLoader.loadMod(mod);
// ... later ...
modLoader.unloadMod(mod);

// List all loaded mods
modLoader.getMods().forEach(m => {
  console.log(`${m.name} v${m.version}: ${m.description}`);
});
```

---

Happy modding! 🎮
