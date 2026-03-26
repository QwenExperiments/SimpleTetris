import { TetrisGame } from '../core/game';
import { GameState, TetrominoType, TETROMINOES } from '../core/types';

/**
 * Base class for creating Tetris mods
 * Extend this class to create custom game modifications
 */
export abstract class TetrisMod {
  protected game: TetrisGame;
  
  public readonly name: string;
  public readonly version: string;
  public readonly description: string;

  constructor(name: string, version: string, description: string) {
    this.name = name;
    this.version = version;
    this.description = description;
    // Game will be set by the mod loader
    this.game = null as any;
  }

  /**
   * Called when the mod is loaded
   */
  public onLoad(game: TetrisGame): void {
    this.game = game;
    this.init();
  }

  /**
   * Initialize your mod here
   */
  protected init(): void {}

  /**
   * Called before each piece spawns
   */
  public onPieceSpawn?(piece: TetrominoType): void;

  /**
   * Called when lines are cleared
   */
  public onLinesCleared?(lines: number): void;

  /**
   * Called when the game state changes
   */
  public onStateChange?(state: GameState): void;

  /**
   * Called when the game is over
   */
  public onGameOver?(score: number): void;

  /**
   * Override to modify the next piece that will spawn
   */
  public getNextPiece?(currentNext: TetrominoType): TetrominoType;

  /**
   * Override to modify scoring
   */
  public calculateScore?(baseScore: number, lines: number, level: number): number;

  /**
   * Override to modify gravity speed
   */
  public getDropSpeed?(baseSpeed: number, level: number): number;

  /**
   * Called every frame during game loop
   */
  public onUpdate?(deltaTime: number): void;
}

/**
 * Mod Loader - manages loading and execution of mods
 */
export class ModLoader {
  private mods: TetrisMod[] = [];
  private game: TetrisGame | null = null;

  public loadMod(mod: TetrisMod): void {
    console.log(`Loading mod: ${mod.name} v${mod.version}`);
    this.mods.push(mod);
    
    if (this.game) {
      mod.onLoad(this.game);
    }
  }

  public unloadMod(mod: TetrisMod): void {
    const index = this.mods.indexOf(mod);
    if (index !== -1) {
      this.mods.splice(index, 1);
      console.log(`Unloaded mod: ${mod.name}`);
    }
  }

  public unloadAllMods(): void {
    this.mods = [];
    console.log('All mods unloaded');
  }

  public setGame(game: TetrisGame): void {
    this.game = game;
    
    // Initialize all loaded mods with the game instance
    for (const mod of this.mods) {
      mod.onLoad(game);
    }
  }

  public getMods(): TetrisMod[] {
    return [...this.mods];
  }

  // Hook into game events
  public notifyPieceSpawn(piece: TetrominoType): void {
    for (const mod of this.mods) {
      if (mod.onPieceSpawn) {
        mod.onPieceSpawn(piece);
      }
    }
  }

  public notifyLinesCleared(lines: number): void {
    for (const mod of this.mods) {
      if (mod.onLinesCleared) {
        mod.onLinesCleared(lines);
      }
    }
  }

  public notifyStateChange(state: GameState): void {
    for (const mod of this.mods) {
      if (mod.onStateChange) {
        mod.onStateChange(state);
      }
    }
  }

  public notifyGameOver(score: number): void {
    for (const mod of this.mods) {
      if (mod.onGameOver) {
        mod.onGameOver(score);
      }
    }
  }

  public modifyNextPiece(currentNext: TetrominoType): TetrominoType {
    let result = currentNext;
    for (const mod of this.mods) {
      if (mod.getNextPiece) {
        result = mod.getNextPiece(result);
      }
    }
    return result;
  }

  public modifyScore(baseScore: number, lines: number, level: number): number {
    let result = baseScore;
    for (const mod of this.mods) {
      if (mod.calculateScore) {
        result = mod.calculateScore(result, lines, level);
      }
    }
    return result;
  }

  public modifyDropSpeed(baseSpeed: number, level: number): number {
    let result = baseSpeed;
    for (const mod of this.mods) {
      if (mod.getDropSpeed) {
        result = mod.getDropSpeed(result, level);
      }
    }
    return result;
  }

  public update(deltaTime: number): void {
    for (const mod of this.mods) {
      if (mod.onUpdate) {
        mod.onUpdate(deltaTime);
      }
    }
  }
}

// Export singleton instance
export const modLoader = new ModLoader();
