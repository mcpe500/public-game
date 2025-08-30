class UnoGame {
  constructor(id, players) {
    this.id = id;
    this.players = players;
    this.currentPlayerIndex = 0;
    this.deck = this.createDeck();
    this.discardPile = [];
    this.hands = {};
    this.gameStatus = 'waiting'; // waiting, active, finished
    this.winner = null;
    this.direction = 1; // 1 for clockwise, -1 for counter-clockwise
    this.drawCount = 0; // For +2 and +4 cards
    
    // Initialize hands for each player
    players.forEach(player => {
      this.hands[player] = [];
    });
    
    // Shuffle deck and deal cards
    this.shuffleDeck();
    this.dealCards();
    
    // Start the game
    this.gameStatus = 'active';
    this.startGame();
  }
  
  createDeck() {
    const colors = ['red', 'blue', 'green', 'yellow'];
    const values = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'skip', 'reverse', '+2'];
    const wilds = ['wild', 'wild+4'];
    
    let deck = [];
    
    // Add number and action cards
    colors.forEach(color => {
      values.forEach(value => {
        // Add one 0 card per color
        if (value === '0') {
          deck.push({ color, value });
        } else {
          // Add two of each other card per color
          deck.push({ color, value });
          deck.push({ color, value });
        }
      });
    });
    
    // Add wild cards
    for (let i = 0; i < 4; i++) {
      deck.push({ color: 'wild', value: 'wild' });
      deck.push({ color: 'wild', value: 'wild+4' });
    }
    
    return deck;
  }
  
  shuffleDeck() {
    for (let i = this.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
    }
  }
  
  dealCards() {
    // Deal 7 cards to each player
    for (let i = 0; i < 7; i++) {
      this.players.forEach(player => {
        if (this.deck.length > 0) {
          this.hands[player].push(this.deck.pop());
        }
      });
    }
    
    // Place first card on discard pile
    if (this.deck.length > 0) {
      this.discardPile.push(this.deck.pop());
    }
  }
  
  startGame() {
    // Game starts with the first player
    this.currentPlayerIndex = 0;
  }
  
  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }
  
  makeMove(move) {
    // Implementation of move logic
    // This would handle playing cards, drawing cards, etc.
  }
  
  getState() {
    return {
      id: this.id,
      players: this.players,
      currentPlayer: this.getCurrentPlayer(),
      hands: this.hands,
      discardPile: this.discardPile,
      gameStatus: this.gameStatus,
      winner: this.winner
    };
  }
}

module.exports = UnoGame;