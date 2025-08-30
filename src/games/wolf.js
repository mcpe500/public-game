class WolfGame {
  constructor(id, players) {
    this.id = id;
    this.players = players;
    this.currentPlayerIndex = 0;
    this.board = this.initializeBoard();
    this.gameStatus = 'active'; // active, finished
    this.winner = null;
    
    // Validate players count
    if (players.length < 2) {
      throw new Error('Wolf Game requires at least 2 players');
    }
  }
  
  initializeBoard() {
    // Create game board
    // Implementation depends on specific rules of the Wolf Game
    const board = Array(8).fill(null).map(() => Array(8).fill(null));
    return board;
  }
  
  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }
  
  makeMove(move) {
    // Implementation of wolf game move logic
  }
  
  getState() {
    return {
      id: this.id,
      players: this.players,
      currentPlayer: this.getCurrentPlayer(),
      board: this.board,
      gameStatus: this.gameStatus,
      winner: this.winner
    };
  }
}

module.exports = WolfGame;