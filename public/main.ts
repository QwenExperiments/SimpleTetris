import { TetrisApp, HighScore } from '../src/main';

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('tetris-canvas') as HTMLCanvasElement;
  
  if (!canvas) {
    console.error('Canvas element not found!');
    return;
  }

  // Create the Tetris app
  const app = new TetrisApp({
    customCanvas: canvas,
    cellSize: 30,
    showGhost: true
  });

  // Setup UI elements
  const startBtn = document.getElementById('start-btn') as HTMLButtonElement;
  const pauseBtn = document.getElementById('pause-btn') as HTMLButtonElement;
  const resetBtn = document.getElementById('reset-btn') as HTMLButtonElement;
  const highScoresList = document.getElementById('high-scores') as HTMLElement;
  const statusEl = document.getElementById('status') as HTMLElement;

  // Button event handlers
  startBtn.addEventListener('click', () => {
    app.start();
    statusEl.textContent = 'Game running! Use arrow keys to play.';
    updateHighScoresDisplay();
  });

  pauseBtn.addEventListener('click', () => {
    app.pause();
    const state = app.getGame().getState();
    statusEl.textContent = state.paused ? 'Game paused' : 'Game resumed';
  });

  resetBtn.addEventListener('click', () => {
    app.reset();
    statusEl.textContent = 'Game reset. Press Start to play!';
    updateHighScoresDisplay();
  });

  // Update high scores display
  function updateHighScoresDisplay() {
    const scores = app.getHighScores();
    
    if (scores.length === 0) {
      highScoresList.innerHTML = '<li>No scores yet</li>';
      return;
    }

    highScoresList.innerHTML = scores.map((score: HighScore, index: number) => `
      <li>
        <span>#${index + 1} - ${app.getScoreManager().getFormattedDate(score.date)}</span>
        <span class="score-value">${score.score.toLocaleString()}</span>
      </li>
    `).join('');
  }

  // Initial high scores display
  updateHighScoresDisplay();

  // Expose app globally for debugging and modding
  (window as any).tetrisApp = app;

  console.log('Tetris game initialized! Access via window.tetrisApp');
  console.log('Available methods: start(), stop(), pause(), reset()');
  console.log('Get high scores: tetrisApp.getHighScores()');
  console.log('Create mods: See MODDING.md for examples');
});
