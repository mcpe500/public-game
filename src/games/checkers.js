class CheckersGame {
  constructor(id, players) {
    this.id = id;
    this.players = players;
    this.currentPlayerIndex = 0;
    this.board = this.initializeBoard();
    this.gameStatus = 'active'; // active, finished
    this.winner = null;
    this.moveHistory = [];
    this.capturedPieces = { player1: [], player2: [] };
    
    // Validate players count
    if (players.length !== 2) {
      throw new Error('Checkers requires exactly 2 players');
    }
  }
  
  initializeBoard() {
    // Create 8x8 board
    const board = Array(8).fill(null).map(() => Array(8).fill(null));
    
    // Set up player 1 pieces (top of board)
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 8; col++) {
        // Only place pieces on dark squares
        if ((row + col) % 2 === 1) {
          board[row][col] = { type: 'man', player: 1, isKing: false };
        }
      }
    }
    
    // Set up player 2 pieces (bottom of board)
    for (let row = 5; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        // Only place pieces on dark squares
        if ((row + col) % 2 === 1) {
          board[row][col] = { type: 'man', player: 2, isKing: false };
        }
      }
    }
    
    return board;
  }
  
  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }
  
  getPlayerNumber(player) {
    return player === this.players[0] ? 1 : 2;
  }
  
  makeMove(move) {
    const { player, from, to } = move;
    
    // Validate it's the player's turn
    if (player !== this.getCurrentPlayer()) {
      throw new Error('Not your turn');
    }
    
    const playerNumber = this.getPlayerNumber(player);
    const fromRow = from[0];
    const fromCol = from[1];
    const toRow = to[0];
    const toCol = to[1];
    
    // Validate coordinates
    if (!this.isValidCoordinate(fromRow, fromCol) || !this.isValidCoordinate(toRow, toCol)) {
      throw new Error('Invalid coordinates');
    }
    
    const piece = this.board[fromRow][fromCol];
    
    // Validate piece exists and belongs to player
    if (!piece || piece.player !== playerNumber) {
      throw new Error('Invalid piece selection');
    }
    
    // Validate move is legal
    const moveValidation = this.isValidMove(piece, fromRow, fromCol, toRow, toCol);
    if (!moveValidation.valid) {
      throw new Error('Invalid move');
    }
    
    // Process captures
    if (moveValidation.captured) {
      const { capturedRow, capturedCol } = moveValidation.captured;
      const capturedPiece = this.board[capturedRow][capturedCol];
      
      // Add to captured pieces
      if (playerNumber === 1) {
        this.capturedPieces.player1.push(capturedPiece);
      } else {
        this.capturedPieces.player2.push(capturedPiece);
      }
      
      // Remove captured piece
      this.board[capturedRow][capturedCol] = null;
    }
    
    // Move piece
    this.board[toRow][toCol] = piece;
    this.board[fromRow][fromCol] = null;
    
    // Check for king promotion
    if (!piece.isKing) {
      if ((playerNumber === 1 && toRow === 7) || (playerNumber === 2 && toRow === 0)) {
        piece.isKing = true;
      }
    }
    
    // Add to move history
    this.moveHistory.push({
      player,
      from: [fromRow, fromCol],
      to: [toRow, toCol],
      captured: moveValidation.captured
    });
    
    // Check for win
    const gameResult = this.checkGameResult();
    if (gameResult) {
      this.gameStatus = 'finished';
      this.winner = gameResult.winner;
      return;
    }
    
    // Switch players if no additional moves are required
    if (!moveValidation.mustContinue) {
      this.currentPlayerIndex = 1 - this.currentPlayerIndex;
    }
  }
  
  isValidCoordinate(row, col) {
    return row >= 0 && row < 8 && col >= 0 && col < 8;
  }
  
 isValidMove(piece, fromRow, fromCol, toRow, toCol) {
    // Must move diagonally
    const rowDiff = toRow - fromRow;
    const colDiff = toCol - fromCol;
    
    // Check if moving to a dark square
    if ((toRow + toCol) % 2 === 0) {
      return { valid: false };
    }
    
    // Check if square is empty
    if (this.board[toRow][toCol]) {
      return { valid: false };
    }
    
    const playerNumber = piece.player;
    const direction = playerNumber === 1 ? 1 : -1; // Player 1 moves down, Player 2 moves up
    
    // Regular move (1 diagonal)
    if (Math.abs(rowDiff) === 1 && Math.abs(colDiff) === 1) {
      // Regular pieces can only move forward unless king
      if (!piece.isKing && rowDiff !== direction) {
        return { valid: false };
      }
      return { valid: true };
    }
    
    // Capture move (2 diagonals)
    if (Math.abs(rowDiff) === 2 && Math.abs(colDiff) === 2) {
      // Regular pieces can only capture forward unless king
      if (!piece.isKing && rowDiff !== 2 * direction) {
        return { valid: false };
      }
      
      // Check if there's an opponent piece to capture
      const middleRow = fromRow + rowDiff / 2;
      const middleCol = fromCol + colDiff / 2;
      const middlePiece = this.board[middleRow][middleCol];
      
      if (!middlePiece || middlePiece.player === playerNumber) {
        return { valid: false };
      }
      
      return { 
        valid: true, 
        captured: { 
          piece: middlePiece, 
          capturedRow: middleRow, 
          capturedCol: middleCol 
        }
      };
    }
    
    // Multiple capture moves for kings
    if (piece.isKing && Math.abs(rowDiff) === Math.abs(colDiff) && Math.abs(rowDiff) > 2) {
      // Check if path is clear except for one opponent piece
      const rowStep = rowDiff > 0 ? 1 : -1;
      const colStep = colDiff > 0 ? 1 : -1;
      
      let capturedPiece = null;
      let capturedPos = null;
      let steps = 0;
      
      let currentRow = fromRow + rowStep;
      let currentCol = fromCol + colStep;
      
      while (currentRow !== toRow && currentCol !== toCol) {
        const currentPiece = this.board[currentRow][currentCol];
        
        if (currentPiece) {
          if (currentPiece.player === playerNumber) {
            // Can't jump over own piece
            return { valid: false };
          }
          
          if (capturedPiece) {
            // Can't jump over multiple opponent pieces
            return { valid: false };
          }
          
          capturedPiece = currentPiece;
          capturedPos = { row: currentRow, col: currentCol };
        }
        
        currentRow += rowStep;
        currentCol += colStep;
        steps++;
      }
      
      if (capturedPiece && steps === 2) {
        return { 
          valid: true, 
          captured: { 
            piece: capturedPiece, 
            capturedRow: capturedPos.row, 
            capturedCol: capturedPos.col 
          },
          mustContinue: this.hasAdditionalCaptures(toRow, toCol)
        };
      }
    }
    
    return { valid: false };
  }
  
  hasAdditionalCaptures(row, col) {
    const piece = this.board[row][col];
    if (!piece) return false;
    
    const directions = piece.isKing ? 
      [[-1, -1], [-1, 1], [1, -1], [1, 1]] : 
      (piece.player === 1 ? [[1, -1], [1, 1]] : [[-1, -1], [-1, 1]]);
    
    for (const [rowDir, colDir] of directions) {
      const captureRow = row + rowDir * 2;
      const captureCol = col + colDir * 2;
      
      if (this.isValidCoordinate(captureRow, captureCol) && !this.board[captureRow][captureCol]) {
        const middleRow = row + rowDir;
        const middleCol = col + colDir;
        const middlePiece = this.board[middleRow][middleCol];
        
        if (middlePiece && middlePiece.player !== piece.player) {
          return true;
        }
      }
    }
    
    return false;
 }
  
  checkGameResult() {
    let player1Pieces = 0;
    let player2Pieces = 0;
    
    // Count pieces for each player
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = this.board[row][col];
        if (piece) {
          if (piece.player === 1) {
            player1Pieces++;
          } else {
            player2Pieces++;
          }
        }
      }
    }
    
    if (player1Pieces === 0) {
      return { winner: this.players[1] }; // Player 2 wins
    }
    
    if (player2Pieces === 0) {
      return { winner: this.players[0] }; // Player 1 wins
    }
    
    return null; // Game continues
  }
  
  getState() {
    return {
      id: this.id,
      players: this.players,
      currentPlayer: this.getCurrentPlayer(),
      board: this.board,
      gameStatus: this.gameStatus,
      winner: this.winner,
      moveHistory: this.moveHistory,
      capturedPieces: this.capturedPieces
    };
  }
}

module.exports = CheckersGame;