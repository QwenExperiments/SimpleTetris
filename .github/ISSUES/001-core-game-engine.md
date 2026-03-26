---
name: Core Game Engine
about: Implement the core Tetris game logic and API
title: '[MVP] Implement Core Game Engine with Mod-Friendly API'
labels: enhancement, mvp
assignees: ''
---

## User Story
As a developer/modder, I want a clean, well-documented game engine API so that I can easily extend or modify the game behavior without rewriting core logic.

## Description
Implement the core Tetris game engine with a modular architecture that exposes a clear API for game state management, piece movement, collision detection, and line clearing. The design should prioritize extensibility for future mods.

## Acceptance Criteria
- [ ] Implement Tetromino shapes (I, O, T, S, Z, J, L) with rotation states
- [ ] Create game board/grid system (10x20 standard)
- [ ] Implement piece spawning mechanism
- [ ] Implement piece movement (left, right, down, rotate)
- [ ] Implement collision detection system
- [ ] Implement line clearing logic with scoring
- [ ] Implement game over detection
- [ ] Create public API interface for all game actions
- [ ] Write TypeScript interfaces for all public types
- [ ] Add JSDoc documentation for all public methods

## Technical Requirements
- Use TypeScript classes/interfaces for strong typing
- Implement event emitter pattern for game state changes
- Create separate modules for:
  - `Tetromino` - piece definitions and rotations
  - `Board` - grid management
  - `GameEngine` - main game loop and state
  - `CollisionDetector` - collision logic
- Expose API through a main `TetrisGame` class
- Support custom piece sets via configuration
- Support custom board sizes via configuration
- No external dependencies for core logic

## Priority
**MVP** - Critical for all other features

## Additional Context
The API should allow modders to:
- Create custom piece types
- Modify gravity/speed settings
- Add custom rules (e.g., different line clear requirements)
- Listen to game events (piece placed, lines cleared, game over)

Example API structure:
```typescript
interface TetrisConfig {
  boardWidth: number;
  boardHeight: number;
  initialSpeed: number;
  customPieces?: PieceDefinition[];
}

class TetrisGame {
  constructor(config?: TetrisConfig);
  start(): void;
  pause(): void;
  moveLeft(): boolean;
  moveRight(): boolean;
  rotate(): boolean;
  softDrop(): boolean;
  hardDrop(): number;
  getState(): GameState;
  on(event: string, callback: Function): void;
}
```
