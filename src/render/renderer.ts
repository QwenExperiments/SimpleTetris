import { GameState, TETROMINOES, BOARD_WIDTH, BOARD_HEIGHT } from '../core/types';

export interface RenderConfig {
  canvas: HTMLCanvasElement;
  cellSize?: number;
  backgroundColor?: string;
  gridColor?: string;
  borderColor?: string;
}

export class TetrisRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cellSize: number;
  private backgroundColor: string;
  private gridColor: string;
  private borderColor: string;
  private boardOffsetX: number = 0;
  private boardOffsetY: number = 0;

  constructor(config: RenderConfig) {
    this.canvas = config.canvas;
    this.ctx = this.canvas.getContext('2d')!;
    this.cellSize = config.cellSize ?? 30;
    this.backgroundColor = config.backgroundColor ?? '#1a1a2e';
    this.gridColor = config.gridColor ?? '#16213e';
    this.borderColor = config.borderColor ?? '#0f3460';

    this.calculateOffsets();
    this.resizeCanvas();
  }

  private calculateOffsets(): void {
    const boardWidthPx = BOARD_WIDTH * this.cellSize;
    const boardHeightPx = BOARD_HEIGHT * this.cellSize;
    
    // Center the board with space for next piece display
    this.boardOffsetX = Math.floor((this.canvas.width - boardWidthPx) / 2);
    this.boardOffsetY = 20;
  }

  private resizeCanvas(): void {
    const boardWidthPx = BOARD_WIDTH * this.cellSize;
    const extraSpace = 150; // Space for next piece and score
    this.canvas.width = boardWidthPx + extraSpace;
    this.canvas.height = BOARD_HEIGHT * this.cellSize + 40;
    
    this.calculateOffsets();
  }

  public setCellSize(size: number): void {
    this.cellSize = size;
    this.resizeCanvas();
  }

  public render(state: GameState, showGhost?: boolean): void {
    // Clear canvas
    this.ctx.fillStyle = this.backgroundColor;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw border around board area
    this.drawBoardBorder();

    // Draw grid
    this.drawGrid();

    // Draw locked pieces
    this.drawBoard(state.board);

    // Draw ghost piece (optional)
    if (showGhost && state.activePiece) {
      this.drawGhostPiece(state);
    }

    // Draw active piece
    if (state.activePiece) {
      this.drawActivePiece(state.activePiece);
    }

    // Draw next piece preview
    this.drawNextPiece(state.nextPiece);

    // Draw score and level
    this.drawInfo(state);

    // Draw game over or pause overlay
    if (state.gameOver) {
      this.drawGameOver();
    } else if (state.paused) {
      this.drawPaused();
    }
  }

  private drawBoardBorder(): void {
    const width = BOARD_WIDTH * this.cellSize;
    const height = BOARD_HEIGHT * this.cellSize;
    
    this.ctx.strokeStyle = this.borderColor;
    this.ctx.lineWidth = 3;
    this.ctx.strokeRect(
      this.boardOffsetX - 2,
      this.boardOffsetY - 2,
      width + 4,
      height + 4
    );
  }

  private drawGrid(): void {
    this.ctx.strokeStyle = this.gridColor;
    this.ctx.lineWidth = 1;

    for (let x = 0; x <= BOARD_WIDTH; x++) {
      this.ctx.beginPath();
      this.ctx.moveTo(this.boardOffsetX + x * this.cellSize, this.boardOffsetY);
      this.ctx.lineTo(this.boardOffsetX + x * this.cellSize, this.boardOffsetY + BOARD_HEIGHT * this.cellSize);
      this.ctx.stroke();
    }

    for (let y = 0; y <= BOARD_HEIGHT; y++) {
      this.ctx.beginPath();
      this.ctx.moveTo(this.boardOffsetX, this.boardOffsetY + y * this.cellSize);
      this.ctx.lineTo(this.boardOffsetX + BOARD_WIDTH * this.cellSize, this.boardOffsetY + y * this.cellSize);
      this.ctx.stroke();
    }
  }

  private drawBoard(board: (string | null)[][]): void {
    for (let y = 0; y < BOARD_HEIGHT; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        const color = board[y][x];
        if (color) {
          this.drawCell(x, y, color);
        }
      }
    }
  }

  private drawCell(x: number, y: number, color: string, alpha: number = 1): void {
    const px = this.boardOffsetX + x * this.cellSize;
    const py = this.boardOffsetY + y * this.cellSize;
    const size = this.cellSize - 1;

    this.ctx.globalAlpha = alpha;
    
    // Fill
    this.ctx.fillStyle = color;
    this.ctx.fillRect(px + 1, py + 1, size, size);

    // Highlight (top-left)
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.fillRect(px + 1, py + 1, size, 3);
    this.ctx.fillRect(px + 1, py + 1, 3, size);

    // Shadow (bottom-right)
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.fillRect(px + size - 2, py + 1, 3, size);
    this.ctx.fillRect(px + 1, py + size - 2, size, 3);

    this.ctx.globalAlpha = 1;
  }

  private drawActivePiece(piece: GameState['activePiece']): void {
    if (!piece) return;

    const tetromino = TETROMINOES[piece.type];
    const shape = tetromino.shapes[piece.rotation];
    const color = tetromino.color;

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col] === 1) {
          this.drawCell(piece.position.x + col, piece.position.y + row, color);
        }
      }
    }
  }

  private drawGhostPiece(state: GameState): void {
    if (!state.activePiece) return;

    const piece = state.activePiece;
    const tetromino = TETROMINOES[piece.type];
    const shape = tetromino.shapes[piece.rotation];
    const color = tetromino.color;

    // Find drop position
    let ghostY = piece.position.y;
    while (this.isValidGhostPosition(piece, ghostY + 1)) {
      ghostY++;
    }

    // Draw ghost
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col] === 1) {
          this.drawCell(piece.position.x + col, ghostY + row, color, 0.3);
        }
      }
    }
  }

  private isValidGhostPosition(piece: GameState['activePiece'], y: number): boolean {
    if (!piece) return false;

    const tetromino = TETROMINOES[piece.type];
    const shape = tetromino.shapes[piece.rotation];

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col] === 1) {
          const newX = piece.position.x + col;
          const newY = y + row;

          if (newY >= BOARD_HEIGHT) return false;
          if (newY >= 0 && piece && 
              this.checkCollision(newX, newY, piece.type, piece.rotation)) {
            return false;
          }
        }
      }
    }
    return true;
  }

  private checkCollision(x: number, y: number, type: keyof typeof TETROMINOES, rotation: number): boolean {
    // Simplified collision check for ghost piece
    return false; // For now, just let it drop to bottom
  }

  private drawNextPiece(nextType: keyof typeof TETROMINOES): void {
    const previewX = this.boardOffsetX + BOARD_WIDTH * this.cellSize + 20;
    const previewY = this.boardOffsetY + 20;

    // Draw "NEXT" label
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 16px Arial';
    this.ctx.fillText('NEXT', previewX, previewY);

    const tetromino = TETROMINOES[nextType];
    const shape = tetromino.shapes[0]; // Always show first rotation
    const color = tetromino.color;
    const previewCellSize = this.cellSize * 0.7;

    // Center the piece in preview area
    const shapeWidth = shape[0].length * previewCellSize;
    const shapeHeight = shape.length * previewCellSize;
    const offsetX = previewX + (100 - shapeWidth) / 2;
    const offsetY = previewY + 30;

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col] === 1) {
          this.drawPreviewCell(offsetX + col * previewCellSize, offsetY + row * previewCellSize, color, previewCellSize);
        }
      }
    }
  }

  private drawPreviewCell(x: number, y: number, color: string, size: number): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, size - 1, size - 1);

    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.fillRect(x, y, size - 1, 2);
    this.ctx.fillRect(x, y, 2, size - 1);

    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.fillRect(x + size - 3, y, 2, size - 1);
    this.ctx.fillRect(x, y + size - 3, size - 1, 2);
  }

  private drawInfo(state: GameState): void {
    const infoX = this.boardOffsetX + BOARD_WIDTH * this.cellSize + 20;
    const infoY = this.boardOffsetY + 150;

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '14px Arial';
    
    this.ctx.fillText(`Score: ${state.score}`, infoX, infoY);
    this.ctx.fillText(`Level: ${state.level}`, infoX, infoY + 25);
    this.ctx.fillText(`Lines: ${state.linesCleared}`, infoX, infoY + 50);

    // Controls hint
    this.ctx.fillStyle = '#888888';
    this.ctx.font = '11px Arial';
    const controlsY = this.canvas.height - 80;
    this.ctx.fillText('← → Move', infoX, controlsY);
    this.ctx.fillText('↑ Rotate', infoX, controlsY + 15);
    this.ctx.fillText('↓ Soft Drop', infoX, controlsY + 30);
    this.ctx.fillText('Space Hard Drop', infoX, controlsY + 45);
    this.ctx.fillText('P Pause', infoX, controlsY + 60);
  }

  private drawGameOver(): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#ff0000';
    this.ctx.font = 'bold 36px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 20);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '20px Arial';
    this.ctx.fillText('Press R to Restart', this.canvas.width / 2, this.canvas.height / 2 + 30);

    this.ctx.textAlign = 'left';
  }

  private drawPaused(): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 36px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2);

    this.ctx.font = '20px Arial';
    this.ctx.fillText('Press P to Resume', this.canvas.width / 2, this.canvas.height / 2 + 40);

    this.ctx.textAlign = 'left';
  }
}
