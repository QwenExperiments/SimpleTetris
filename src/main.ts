import { TetrisGame, GameCallbacks } from './core/game';
import { GameState } from './core/types';
import { TetrisRenderer } from './render/renderer';
import { InputHandler } from './input/input';
import { ScoreManager } from './storage/score';
import { modLoader, TetrisMod } from './mods/modloader';

export interface TetrisAppConfig {
  canvasId?: string;
  customCanvas?: HTMLCanvasElement;
  cellSize?: number;
  showGhost?: boolean;
  enableMods?: boolean;
}

export class TetrisApp {
  private game: TetrisGame;
  private renderer: TetrisRenderer | null = null;
  private inputHandler: InputHandler | null = null;
  private scoreManager: ScoreManager;
  private animationFrameId: number | null = null;
  private isRunning: boolean = false;
  private showGhost: boolean;

  constructor(config: TetrisAppConfig = {}) {
    this.showGhost = config.showGhost ?? true;
    
    // Initialize game
    this.game = new TetrisGame({
      initialSpeed: 1000,
      speedIncreasePerLevel: 50,
      linesPerLevel: 10
    });

    // Initialize score manager
    this.scoreManager = new ScoreManager();

    // Setup renderer if canvas is provided
    const canvas = this.getCanvas(config);
    if (canvas) {
      this.renderer = new TetrisRenderer({
        canvas,
        cellSize: config.cellSize ?? 30
      });
      
      this.inputHandler = new InputHandler({
        game: this.game,
        canvas
      });
    }

    // Setup game callbacks
    this.setupCallbacks();

    // Set game in mod loader
    if (config.enableMods !== false) {
      modLoader.setGame(this.game);
    }
  }

  private getCanvas(config: TetrisAppConfig): HTMLCanvasElement | null {
    if (config.customCanvas) {
      return config.customCanvas;
    }
    
    if (config.canvasId) {
      const canvas = document.getElementById(config.canvasId) as HTMLCanvasElement;
      if (canvas && canvas.tagName === 'CANVAS') {
        return canvas;
      }
    }
    
    return null;
  }

  private setupCallbacks(): void {
    const callbacks: GameCallbacks = {
      onStateChange: (state: GameState) => {
        this.onStateChange(state);
      },
      onGameOver: (score: number) => {
        this.onGameOver(score);
      },
      onLineClear: (lines: number) => {
        this.onLineClear(lines);
      }
    };

    this.game.setCallbacks(callbacks);
  }

  private onStateChange(state: GameState): void {
    if (this.renderer) {
      this.renderer.render(state, this.showGhost);
    }
    
    // Notify mods
    modLoader.notifyStateChange(state);
  }

  private onGameOver(score: number): void {
    this.stop();
    
    // Save score
    this.scoreManager.saveScore(score, this.game.getLevel(), this.game.getState().linesCleared);
    
    // Notify mods
    modLoader.notifyGameOver(score);
    
    // Re-render to show game over screen
    if (this.renderer) {
      this.renderer.render(this.game.getState(), this.showGhost);
    }
  }

  private onLineClear(lines: number): void {
    // Notify mods
    modLoader.notifyLinesCleared(lines);
  }

  public start(): void {
    if (this.isRunning) return;
    
    this.game.start();
    this.isRunning = true;
    this.lastTime = performance.now();
    this.gameLoop();
  }

  public stop(): void {
    this.isRunning = false;
    this.game.stop();
    
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  public pause(): void {
    this.game.pause();
  }

  public reset(): void {
    this.game.reset();
    if (this.renderer) {
      this.renderer.render(this.game.getState(), this.showGhost);
    }
  }

  private lastTime: number = 0;

  private gameLoop = (): void => {
    if (!this.isRunning) return;

    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // Update game state
    this.game.update(currentTime);
    
    // Update mods
    modLoader.update(deltaTime);

    // Render
    if (this.renderer) {
      this.renderer.render(this.game.getState(), this.showGhost);
    }

    this.animationFrameId = requestAnimationFrame(this.gameLoop);
  };

  // Public API
  public getGame(): TetrisGame {
    return this.game;
  }

  public getRenderer(): TetrisRenderer | null {
    return this.renderer;
  }

  public getInputHandler(): InputHandler | null {
    return this.inputHandler;
  }

  public getScoreManager(): ScoreManager {
    return this.scoreManager;
  }

  public getHighScores() {
    return this.scoreManager.getHighScores();
  }

  public setShowGhost(show: boolean): void {
    this.showGhost = show;
  }

  public setCellSize(size: number): void {
    if (this.renderer) {
      this.renderer.setCellSize(size);
    }
  }
}

// Export everything for modding
export * from './core';
export * from './render';
export * from './input';
export * from './storage';
export * from './mods';
