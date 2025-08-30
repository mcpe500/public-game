class CoupGame {
  constructor(id, players) {
    this.id = id;
    this.players = players;
    this.currentPlayerIndex = 0;
    this.deck = this.createDeck();
    this.playerStates = {};
    this.gameStatus = 'waiting'; // waiting, active, finished
    this.winner = null;
    this.turnHistory = [];
    
    // Validate players count
    if (players.length < 2 || players.length > 6) {
      throw new Error('Coup requires 2-6 players');
    }
    
    // Initialize player states
    players.forEach(player => {
      this.playerStates[player] = {
        coins: 2,
        cards: [],
        isAlive: true
      };
    });
    
    // Shuffle deck and deal cards
    this.shuffleDeck();
    this.dealCards();
    
    // Start the game
    this.gameStatus = 'active';
  }
  
  createDeck() {
    // Coup deck has 15 cards: 3 of each type
    const cardTypes = ['duke', 'captain', 'assassin', 'ambassador', 'contessa'];
    let deck = [];
    
    cardTypes.forEach(type => {
      for (let i = 0; i < 3; i++) {
        deck.push(type);
      }
    });
    
    return deck;
  }
  
  shuffleDeck() {
    for (let i = this.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
    }
  }
  
  dealCards() {
    // Deal 2 cards to each player
    this.players.forEach(player => {
      if (this.deck.length >= 2) {
        this.playerStates[player].cards.push(this.deck.pop());
        this.playerStates[player].cards.push(this.deck.pop());
      }
    });
  }
  
  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }
  
  makeMove(move) {
    // Implementation of coup move logic
    // This would handle all game actions: income, foreign aid, tax, steal, etc.
  }
  
  getState() {
    return {
      id: this.id,
      players: this.players,
      currentPlayer: this.getCurrentPlayer(),
      playerStates: this.playerStates,
      gameStatus: this.gameStatus,
      winner: this.winner,
      turnHistory: this.turnHistory
    };
  }
}

module.exports = CoupGame;