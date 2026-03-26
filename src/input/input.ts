import { TetrisGame } from '../core/game';

export interface InputConfig {
  game: TetrisGame;
  canvas?: HTMLCanvasElement;
}

export class InputHandler {
  private game: TetrisGame;
  private keysPressed: Set<string> = new Set();

  constructor(config: InputConfig) {
    this.game = config.game;
    this.setupKeyboardListeners();
    
    if (config.canvas) {
      this.setupCanvasFocus(config.canvas);
    }
  }

  private setupKeyboardListeners(): void {
    document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    document.addEventListener('keyup', (e) => this.handleKeyUp(e));
  }

  private setupCanvasFocus(canvas: HTMLCanvasElement): void {
    canvas.addEventListener('click', () => {
      canvas.focus();
    });
    
    // Make canvas focusable
    canvas.setAttribute('tabindex', '0');
  }

  private handleKeyDown(e: KeyboardEvent): void {
    // Prevent default for game keys to avoid scrolling
    const gameKeys = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'];
    if (gameKeys.includes(e.code)) {
      e.preventDefault();
    }

    // Prevent repeat events
    if (this.keysPressed.has(e.code)) {
      return;
    }
    this.keysPressed.add(e.code);

    switch (e.code) {
      case 'ArrowLeft':
        this.game.moveLeft();
        break;
      case 'ArrowRight':
        this.game.moveRight();
        break;
      case 'ArrowDown':
        this.game.moveDown();
        break;
      case 'ArrowUp':
        this.game.rotate();
        break;
      case 'Space':
        this.game.hardDrop();
        break;
      case 'KeyP':
        this.game.pause();
        break;
      case 'KeyR':
        if (this.game.isGameOver()) {
          this.game.reset();
          this.game.start();
        }
        break;
      case 'KeyZ':
        if (e.shiftKey || e.ctrlKey) {
          this.game.rotateCounterClockwise();
        }
        break;
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keysPressed.delete(e.code);
  }

  // Public API for custom input handling
  public bindKey(code: string, action: () => void): void {
    document.addEventListener('keydown', (e) => {
      if (e.code === code && !this.keysPressed.has(code)) {
        e.preventDefault();
        this.keysPressed.add(code);
        action();
      }
    });
    
    document.addEventListener('keyup', (e) => {
      if (e.code === code) {
        this.keysPressed.delete(code);
      }
    });
  }

  public unbindKey(code: string): void {
    // In a real implementation, you'd track and remove specific handlers
    console.log(`Unbinding key: ${code}`);
  }

  public setGame(game: TetrisGame): void {
    this.game = game;
  }
}
