# Tetris Game

A mod-friendly web-based Tetris game built with TypeScript.

## Features

- 🎮 Classic Tetris gameplay
- 🎨 Modern, responsive design
- 🏆 High score tracking (localStorage)
- 🔌 Extensible modding API
- 📦 TypeScript for type safety
- ⚡ Vite for fast builds
- 🚀 GitHub Actions deployment to GitHub Pages

## Quick Start

### Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open http://localhost:3000 in your browser.

### Build

```bash
# Build for production
npm run build
```

The built files will be in the `dist` directory.

### Deploy to GitHub Pages

```bash
# Deploy to gh-pages branch
npm run deploy
```

Or manually configure GitHub Pages in your repository settings to use GitHub Actions.

## Controls

| Key | Action |
|-----|--------|
| ← → | Move piece left/right |
| ↑ | Rotate clockwise |
| ↓ | Soft drop |
| Space | Hard drop |
| P | Pause/Resume |
| R | Restart (when game over) |
| Shift+Z | Rotate counter-clockwise |

## Project Structure

```
tetris-game/
├── src/
│   ├── core/           # Game engine and types
│   │   ├── types.ts    # Type definitions
│   │   └── game.ts     # Game logic
│   ├── render/         # Canvas rendering
│   │   └── renderer.ts
│   ├── input/          # Input handling
│   │   └── input.ts
│   ├── storage/        # High score management
│   │   └── score.ts
│   ├── mods/           # Modding API
│   │   └── modloader.ts
│   └── main.ts         # Main application
├── public/
│   ├── index.html      # HTML entry point
│   └── main.ts         # Browser entry point
├── .github/
│   └── workflows/
│       └── deploy.yml  # GitHub Actions workflow
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Modding API

The game includes a powerful modding API that allows you to customize gameplay. See [MODDING.md](./MODDING.md) for detailed documentation.

### Example Mod

```typescript
import { TetrisMod, TetrominoType } from './main';

class DoublePointsMod extends TetrisMod {
  constructor() {
    super('Double Points', '1.0.0', 'Doubles all scores');
  }

  calculateScore(baseScore: number, lines: number, level: number): number {
    return baseScore * 2;
  }
}

// Load the mod
window.tetrisApp.getModLoader().loadMod(new DoublePointsMod());
```

## API Reference

### TetrisApp

Main application class:

```typescript
const app = new TetrisApp({
  customCanvas: canvasElement,
  cellSize: 30,
  showGhost: true
});

app.start();      // Start the game
app.pause();      // Pause/resume
app.reset();      // Reset the game
app.stop();       // Stop the game loop

// Access components
app.getGame();           // TetrisGame instance
app.getRenderer();       // TetrisRenderer instance
app.getInputHandler();   // InputHandler instance
app.getScoreManager();   // ScoreManager instance
app.getHighScores();     // Get high scores array
```

### TetrisGame

Core game logic:

```typescript
game.moveLeft();
game.moveRight();
game.moveDown();
game.rotate();
game.hardDrop();
game.pause();
game.reset();

// Get state
game.getState();      // Current game state
game.getScore();      // Current score
game.getLevel();      // Current level
game.isGameOver();    // Check if game over
```

## License

ISC
