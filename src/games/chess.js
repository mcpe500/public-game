class ChessGame {
  constructor(id, players) {
    this.id = id;
    this.players = players;
    this.currentPlayerIndex = 0;
    this.board = this.initializeBoard();
    this.gameStatus = 'active'; // active, finished
    this.winner = null;
    this.moveHistory = [];
    
    // Validate players count
    if (players.length !== 2) {
      throw new Error('Chess requires exactly 2 players');
    }
  }
  
  initializeBoard() {
    // Create 8x8 board
    const board = Array(8).fill(null).map(() => Array(8).fill(null));
    
    // Set up pawns
    for (let col = 0; col < 8; col++) {
      board[1][col] = { type: 'pawn', player: 1 }; // Player 1 pawns
      board[6][col] = { type: 'pawn', player: 2 }; // Player 2 pawns
    }
    
    // Set up other pieces
    const backRow = [
      'rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'
    ];
    
    for (let col = 0; col < 8; col++) {
      board[0][col] = { type: backRow[col], player: 1 }; // Player 1 back row
      board[7][col] = { type: backRow[col], player: 2 }; // Player 2 back row
    }
    
    return board;
  }
  
  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }
  
  makeMove(move) {
    // Implementation of chess move logic
    // This would handle all chess rules, piece movements, captures, etc.
  }
  
  getState() {
    return {
      id: this.id,
      players: this.players,
      currentPlayer: this.getCurrentPlayer(),
      board: this.board,
      gameStatus: this.gameStatus,
      winner: this.winner,
      moveHistory: this.moveHistory
    };
  }
}

module.exports = ChessGame;