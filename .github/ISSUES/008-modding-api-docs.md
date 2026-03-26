---
name: Modding API & Documentation
about: Create extensible API and documentation for modders
title: '[MVP] Design Modding API and Developer Documentation'
labels: enhancement, mvp, documentation
assignees: ''
---

## User Story
As a modder/developer, I want clear APIs and documentation so that I can easily create custom game modes, pieces, themes, and rules without modifying core code.

## Description
Design and document a comprehensive modding API that exposes game extension points. Create developer documentation with examples showing how to create common mods like custom pieces, new game modes, and visual themes.

## Acceptance Criteria
- [ ] Define extension points in core engine
  - Custom piece definitions
  - Custom rule sets
  - Custom scoring systems
  - Custom win/lose conditions
- [ ] Create plugin/loader system architecture
- [ ] Implement event hooks for game lifecycle
  - onGameStart
  - onPieceSpawned
  - onPieceMoved
  - onPiecePlaced
  - onLineCleared
  - onLevelUp
  - onGameOver
- [ ] Create example mods:
  - Custom piece set (e.g., pentominoes)
  - Alternative gravity rules
  - Custom color theme
  - Modified scoring system
- [ ] Write API reference documentation
- [ ] Create "Getting Started" guide for modders
- [ ] Document all interfaces and types
- [ ] Provide mod template/starter project
- [ ] Add inline code examples in JSDoc

## Technical Requirements
- Use TypeScript interfaces for all extension points
- Implement observer/event emitter pattern
- Support loading external JavaScript modules
- Sandboxed execution for untrusted mods (future consideration)
- Version the API for backward compatibility
- Clear separation between core and extension code
- Dependency injection for swappable components
- Configuration-driven customization

## Priority
**MVP** - Core differentiator for the project

## Additional Context
Example extension interfaces:
```typescript
// Custom piece definition
interface PieceDefinition {
  type: string;
  color: string;
  rotations: number[][][];
  spawnX: number;
  spawnY: number;
}

// Custom rule set
interface GameRules {
  calculateScore(lines: number, level: number): number;
  calculateSpeed(level: number): number;
  checkWinCondition(state: GameState): boolean;
  checkLossCondition(state: GameState): boolean;
}

// Event listener interface
interface GameEventListener {
  onGameStart(state: GameState): void;
  onPieceSpawned(piece: Piece): void;
  onPieceMoved(piece: Piece, success: boolean): void;
  onPiecePlaced(piece: Piece): void;
  onLineCleared(lines: number[]): void;
  onLevelUp(newLevel: number): void;
  onGameOver(score: number): void;
}

// Plugin interface
interface TetrisPlugin {
  name: string;
  version: string;
  init(game: TetrisGame): void;
  destroy?(): void;
}
```

Example mod usage:
```typescript
// Register custom piece
game.registerPiece({
  type: 'U',
  color: '#FF00FF',
  rotations: [
    [[1, 0], [1, 1], [1, 2], [0, 1]],
    // ... more rotations
  ],
  spawnX: 4,
  spawnY: 0
});

// Add event listener
game.on('lineCleared', (lines) => {
  console.log(`Cleared ${lines.length} lines!`);
  if (lines.length === 4) {
    // Tetris!
    playSpecialEffect();
  }
});

// Register plugin
game.use({
  name: 'MyCustomMod',
  version: '1.0.0',
  init: (game) => {
    // Modify game behavior
  }
});
```

Documentation structure:
```
/docs
├── README.md (overview)
├── getting-started.md
├── api-reference.md
├── examples/
│   ├── custom-pieces.md
│   ├── custom-rules.md
│   └── custom-themes.md
└── mod-template/
    ├── package.json
    ├── tsconfig.json
    └── src/index.ts
```
