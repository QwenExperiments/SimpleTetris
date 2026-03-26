export interface HighScore {
  score: number;
  date: string;
  level: number;
  lines: number;
}

export interface ScoreManagerConfig {
  storageKey?: string;
  maxScores?: number;
}

export class ScoreManager {
  private storageKey: string;
  private maxScores: number;

  constructor(config: ScoreManagerConfig = {}) {
    this.storageKey = config.storageKey ?? 'tetris_highscores';
    this.maxScores = config.maxScores ?? 10;
  }

  public getHighScores(): HighScore[] {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Failed to load high scores:', e);
    }
    return [];
  }

  public saveScore(score: number, level: number, lines: number): void {
    const highScores = this.getHighScores();
    
    const newScore: HighScore = {
      score,
      date: new Date().toISOString(),
      level,
      lines
    };

    highScores.push(newScore);
    
    // Sort by score descending
    highScores.sort((a, b) => b.score - a.score);
    
    // Keep only top scores
    highScores.splice(this.maxScores);
    
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(highScores));
    } catch (e) {
      console.warn('Failed to save high scores:', e);
    }
  }

  public isHighScore(score: number): boolean {
    const highScores = this.getHighScores();
    
    if (highScores.length < this.maxScores) {
      return true;
    }
    
    return score > highScores[highScores.length - 1].score;
  }

  public getTopScore(): number {
    const highScores = this.getHighScores();
    return highScores.length > 0 ? highScores[0].score : 0;
  }

  public clearScores(): void {
    try {
      localStorage.removeItem(this.storageKey);
    } catch (e) {
      console.warn('Failed to clear scores:', e);
    }
  }

  public getFormattedDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }
}
