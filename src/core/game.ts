import {
  GameState,
  ActivePiece,
  TetrominoType,
  TETROMINOES,
  BOARD_WIDTH,
  BOARD_HEIGHT,
  createEmptyBoard,
  getRandomTetromino,
  Position
} from './types';

export interface GameCallbacks {
  onStateChange?: (state: GameState) => void;
  onGameOver?: (score: number) => void;
  onLineClear?: (lines: number) => void;
}

export interface GameConfig {
  initialSpeed?: number; // milliseconds per drop
  speedIncreasePerLevel?: number;
  linesPerLevel?: number;
}

export class TetrisGame {
  private state: GameState;
  private callbacks: GameCallbacks = {};
  private config: Required<GameConfig>;
  private dropInterval: number;
  private lastDropTime: number = 0;
  private isRunning: boolean = false;

  constructor(config: GameConfig = {}) {
    this.config = {
      initialSpeed: config.initialSpeed ?? 1000,
      speedIncreasePerLevel: config.speedIncreasePerLevel ?? 50,
      linesPerLevel: config.linesPerLevel ?? 10
    };
    
    this.dropInterval = this.config.initialSpeed;
    this.state = this.createInitialState();
  }

  private createInitialState(): GameState {
    return {
      board: createEmptyBoard(),
      activePiece: null,
      nextPiece: getRandomTetromino(),
      score: 0,
      level: 1,
      linesCleared: 0,
      gameOver: false,
      paused: false
    };
  }

  public getState(): GameState {
    return { ...this.state };
  }

  public setCallbacks(callbacks: GameCallbacks): void {
    this.callbacks = callbacks;
  }

  public start(): void {
    if (this.isRunning) return;
    
    this.state = this.createInitialState();
    this.spawnPiece();
    this.isRunning = true;
    this.lastDropTime = performance.now();
    
    this.notifyStateChange();
  }

  public stop(): void {
    this.isRunning = false;
  }

  public pause(): void {
    if (this.state.gameOver || !this.isRunning) return;
    this.state.paused = !this.state.paused;
    this.notifyStateChange();
  }

  public reset(): void {
    this.stop();
    this.state = this.createInitialState();
    this.notifyStateChange();
  }

  private spawnPiece(): void {
    const type = this.state.nextPiece;
    this.state.activePiece = {
      type,
      position: { x: Math.floor(BOARD_WIDTH / 2) - 2, y: 0 },
      rotation: 0
    };
    this.state.nextPiece = getRandomTetromino();

    // Check if new piece can be placed (game over check)
    if (!this.isValidPosition(this.state.activePiece)) {
      this.state.gameOver = true;
      this.isRunning = false;
      if (this.callbacks.onGameOver) {
        this.callbacks.onGameOver(this.state.score);
      }
    }

    this.notifyStateChange();
  }

  private getCurrentShape(): number[][] {
    if (!this.state.activePiece) return [];
    const tetromino = TETROMINOES[this.state.activePiece.type];
    return tetromino.shapes[this.state.activePiece.rotation];
  }

  private isValidPosition(piece: ActivePiece, offset: Position = { x: 0, y: 0 }): boolean {
    const shape = TETROMINOES[piece.type].shapes[piece.rotation];
    
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col] === 1) {
          const newX = piece.position.x + col + offset.x;
          const newY = piece.position.y + row + offset.y;

          // Check boundaries
          if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
            return false;
          }

          // Check collision with locked pieces (only if within board)
          if (newY >= 0 && this.state.board[newY][newX] !== null) {
            return false;
          }
        }
      }
    }
    return true;
  }

  public moveLeft(): boolean {
    if (!this.state.activePiece || this.state.paused || this.state.gameOver) return false;
    
    if (this.isValidPosition(this.state.activePiece, { x: -1, y: 0 })) {
      this.state.activePiece.position.x -= 1;
      this.notifyStateChange();
      return true;
    }
    return false;
  }

  public moveRight(): boolean {
    if (!this.state.activePiece || this.state.paused || this.state.gameOver) return false;
    
    if (this.isValidPosition(this.state.activePiece, { x: 1, y: 0 })) {
      this.state.activePiece.position.x += 1;
      this.notifyStateChange();
      return true;
    }
    return false;
  }

  public moveDown(): boolean {
    if (!this.state.activePiece || this.state.paused || this.state.gameOver) return false;
    
    if (this.isValidPosition(this.state.activePiece, { x: 0, y: 1 })) {
      this.state.activePiece.position.y += 1;
      this.notifyStateChange();
      return true;
    }
    return false;
  }

  public hardDrop(): boolean {
    if (!this.state.activePiece || this.state.paused || this.state.gameOver) return false;
    
    let dropped = 0;
    while (this.isValidPosition(this.state.activePiece, { x: 0, y: 1 })) {
      this.state.activePiece.position.y += 1;
      dropped++;
    }
    
    if (dropped > 0) {
      this.state.score += dropped * 2; // Bonus points for hard drop
    }
    
    this.lockPiece();
    this.notifyStateChange();
    return true;
  }

  public rotate(): boolean {
    if (!this.state.activePiece || this.state.paused || this.state.gameOver) return false;
    
    const newRotation = (this.state.activePiece.rotation + 1) % 4;
    const originalRotation = this.state.activePiece.rotation;
    this.state.activePiece.rotation = newRotation;

    // Try basic rotation
    if (this.isValidPosition(this.state.activePiece)) {
      this.notifyStateChange();
      return true;
    }

    // Wall kick attempts
    const kicks = [
      { x: -1, y: 0 },
      { x: 1, y: 0 },
      { x: -2, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: -1 }
    ];

    for (const kick of kicks) {
      if (this.isValidPosition(this.state.activePiece, kick)) {
        this.state.activePiece.position.x += kick.x;
        this.state.activePiece.position.y += kick.y;
        this.notifyStateChange();
        return true;
      }
    }

    // Rotation failed, restore original
    this.state.activePiece.rotation = originalRotation;
    return false;
  }

  public rotateCounterClockwise(): boolean {
    if (!this.state.activePiece || this.state.paused || this.state.gameOver) return false;
    
    const newRotation = (this.state.activePiece.rotation + 3) % 4;
    const originalRotation = this.state.activePiece.rotation;
    this.state.activePiece.rotation = newRotation;

    if (this.isValidPosition(this.state.activePiece)) {
      this.notifyStateChange();
      return true;
    }

    const kicks = [
      { x: -1, y: 0 },
      { x: 1, y: 0 },
      { x: -2, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: -1 }
    ];

    for (const kick of kicks) {
      if (this.isValidPosition(this.state.activePiece, kick)) {
        this.state.activePiece.position.x += kick.x;
        this.state.activePiece.position.y += kick.y;
        this.notifyStateChange();
        return true;
      }
    }

    this.state.activePiece.rotation = originalRotation;
    return false;
  }

  private lockPiece(): void {
    if (!this.state.activePiece) return;

    const shape = this.getCurrentShape();
    const color = TETROMINOES[this.state.activePiece.type].color;

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col] === 1) {
          const boardY = this.state.activePiece.position.y + row;
          const boardX = this.state.activePiece.position.x + col;
          
          if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
            this.state.board[boardY][boardX] = color;
          }
        }
      }
    }

    this.clearLines();
    this.state.activePiece = null;
    this.spawnPiece();
  }

  private clearLines(): void {
    let linesCleared = 0;

    for (let row = BOARD_HEIGHT - 1; row >= 0; row--) {
      if (this.state.board[row].every(cell => cell !== null)) {
        this.state.board.splice(row, 1);
        this.state.board.unshift(Array.from({ length: BOARD_WIDTH }, () => null));
        linesCleared++;
        row++; // Check the same row again since we shifted down
      }
    }

    if (linesCleared > 0) {
      this.state.linesCleared += linesCleared;
      
      // Scoring: 100, 300, 500, 800 for 1, 2, 3, 4 lines
      const points = [0, 100, 300, 500, 800];
      this.state.score += points[linesCleared] * this.state.level;

      // Level up
      const newLevel = Math.floor(this.state.linesCleared / this.config.linesPerLevel) + 1;
      if (newLevel > this.state.level) {
        this.state.level = newLevel;
        this.dropInterval = Math.max(
          100,
          this.config.initialSpeed - (this.state.level - 1) * this.config.speedIncreasePerLevel
        );
      }

      if (this.callbacks.onLineClear) {
        this.callbacks.onLineClear(linesCleared);
      }
    }
  }

  public update(timestamp: number): void {
    if (!this.isRunning || this.state.paused || this.state.gameOver) return;

    if (timestamp - this.lastDropTime > this.dropInterval) {
      if (!this.moveDown()) {
        this.lockPiece();
      }
      this.lastDropTime = timestamp;
    }
  }

  private notifyStateChange(): void {
    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange(this.getState());
    }
  }

  // Public API for modding
  public getBoard(): (string | null)[][] {
    return this.state.board.map(row => [...row]);
  }

  public getScore(): number {
    return this.state.score;
  }

  public getLevel(): number {
    return this.state.level;
  }

  public getNextPiece(): TetrominoType {
    return this.state.nextPiece;
  }

  public isGameOver(): boolean {
    return this.state.gameOver;
  }

  public isPaused(): boolean {
    return this.state.paused;
  }
}
