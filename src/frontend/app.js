// DOM Elements
const app = document.getElementById('app');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const profileBtn = document.getElementById('profileBtn');
const logoutBtn = document.getElementById('logoutBtn');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const submitLogin = document.getElementById('submitLogin');
const submitRegister = document.getElementById('submitRegister');
const profileSection = document.getElementById('profileSection');
const gamesSection = document.getElementById('gamesSection');
const gameSection = document.getElementById('gameSection');
const profileInfo = document.getElementById('profileInfo');
const leaderboardList = document.getElementById('leaderboardList');
const createGameBtn = document.getElementById('createGameBtn');
const gamesList = document.getElementById('gamesList');
const gameBoard = document.getElementById('gameBoard');
const gameTitle = document.getElementById('gameTitle');

// State
let currentUser = null;
let currentGame = null;
let socket = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    setupEventListeners();
});

// Check if user is already logged in
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    if (token) {
        // Verify token and get user info
        fetch('/api/users/profile', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                // Token invalid, logout
                logout();
            } else {
                currentUser = data;
                showProfile();
                loadGames();
                loadLeaderboard();
            }
        })
        .catch(() => {
            logout();
        });
    }
}

// Setup event listeners
function setupEventListeners() {
    loginBtn.addEventListener('click', () => {
        hideAllForms();
        loginForm.style.display = 'block';
    });
    
    registerBtn.addEventListener('click', () => {
        hideAllForms();
        registerForm.style.display = 'block';
    });
    
    profileBtn.addEventListener('click', showProfile);
    logoutBtn.addEventListener('click', logout);
    
    submitLogin.addEventListener('click', handleLogin);
    submitRegister.addEventListener('click', handleRegister);
    
    createGameBtn.addEventListener('click', createGame);
}

// Hide all forms
function hideAllForms() {
    loginForm.style.display = 'none';
    registerForm.style.display = 'none';
}

// Handle login
function handleLogin() {
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    fetch('/api/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
        } else {
            // Save token and user data
            localStorage.setItem('token', data.token);
            currentUser = data.user;
            
            // Hide forms and show profile
            hideAllForms();
            showProfile();
            loadGames();
            loadLeaderboard();
        }
    })
    .catch(error => {
        console.error('Login error:', error);
        alert('Login failed');
    });
}

// Handle registration
function handleRegister() {
    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    fetch('/api/auth/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, email, password })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
        } else {
            // Save token and user data
            localStorage.setItem('token', data.token);
            currentUser = data.user;
            
            // Hide forms and show profile
            hideAllForms();
            showProfile();
            loadGames();
            loadLeaderboard();
        }
    })
    .catch(error => {
        console.error('Registration error:', error);
        alert('Registration failed');
    });
}

// Logout
function logout() {
    localStorage.removeItem('token');
    currentUser = null;
    currentGame = null;
    
    // Show auth buttons, hide profile buttons
    loginBtn.style.display = 'inline-block';
    registerBtn.style.display = 'inline-block';
    profileBtn.style.display = 'none';
    logoutBtn.style.display = 'none';
    
    // Hide sections
    profileSection.style.display = 'none';
    gamesSection.style.display = 'none';
    gameSection.style.display = 'none';
    
    // Show auth section
    document.getElementById('authSection').style.display = 'block';
    
    hideAllForms();
}

// Show profile
function showProfile() {
    // Hide auth section and show profile section
    document.getElementById('authSection').style.display = 'none';
    profileSection.style.display = 'block';
    gamesSection.style.display = 'block';
    
    // Show profile buttons, hide auth buttons
    loginBtn.style.display = 'none';
    registerBtn.style.display = 'none';
    profileBtn.style.display = 'inline-block';
    logoutBtn.style.display = 'inline-block';
    
    // Display user info
    profileInfo.innerHTML = `
        <div class="profile-card">
            <h3>User Info</h3>
            <p><strong>Username:</strong> ${currentUser.username}</p>
            <p><strong>Email:</strong> ${currentUser.email}</p>
            <p><strong>Points:</strong> ${currentUser.points}</p>
            <p><strong>Level:</strong> ${currentUser.level}</p>
        </div>
        <div class="profile-card">
            <h3>Badges</h3>
            ${currentUser.badges.length > 0 ? 
                currentUser.badges.map(badge => 
                    `<span class="badge">${badge.name}</span>`
                ).join('') : 
                '<p>No badges yet</p>'
            }
        </div>
        <div class="profile-card">
            <h3>Game History</h3>
            ${currentUser.gameHistory.length > 0 ? 
                `<ul>
                    ${currentUser.gameHistory.slice(0, 5).map(game => 
                        `<li>${game.gameType} - ${game.result} (+${game.pointsEarned} points)</li>`
                    ).join('')}
                </ul>` : 
                '<p>No games played yet</p>'
            }
        </div>
    `;
}

// Load leaderboard
function loadLeaderboard() {
    fetch('/api/users/leaderboard')
    .then(response => response.json())
    .then(data => {
        leaderboardList.innerHTML = data.map((user, index) => `
            <li>
                <span>${index + 1}. ${user.username}</span>
                <span>${user.points} points (Level ${user.level})</span>
            </li>
        `).join('');
    })
    .catch(error => {
        console.error('Leaderboard error:', error);
    });
}

// Load games
function loadGames() {
    const token = localStorage.getItem('token');
    
    fetch('/api/games', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => response.json())
    .then(data => {
        gamesList.innerHTML = data.map(game => `
            <li>
                <div class="game-info">
                    <strong>${game.type.toUpperCase()}</strong> - ${game.status}
                    <br>
                    <small>Players: ${game.players.join(', ')}</small>
                </div>
                <div class="game-actions">
                    <button class="join-btn" onclick="joinGame('${game.id}')">Join</button>
                    <button class="play-btn" onclick="playGame('${game.id}')">Play</button>
                </div>
            </li>
        `).join('');
    })
    .catch(error => {
        console.error('Games error:', error);
    });
}

// Create game
function createGame() {
    const token = localStorage.getItem('token');
    const gameType = document.getElementById('gameType').value;
    const playerNames = document.getElementById('playerNames').value
        .split(',')
        .map(name => name.trim())
        .filter(name => name.length > 0);
    
    // Add current user if not already in the list
    if (!playerNames.includes(currentUser.username)) {
        playerNames.unshift(currentUser.username);
    }
    
    fetch('/api/games', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ gameType, players: playerNames })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
        } else {
            alert('Game created successfully!');
            loadGames();
        }
    })
    .catch(error => {
        console.error('Create game error:', error);
        alert('Failed to create game');
    });
}

// Join game
function joinGame(gameId) {
    const token = localStorage.getItem('token');
    
    fetch(`/api/games/${gameId}/join`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ playerName: currentUser.username })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
        } else {
            alert(data.message);
        }
    })
    .catch(error => {
        console.error('Join game error:', error);
        alert('Failed to join game');
    });
}

// Play game
function playGame(gameId) {
    const token = localStorage.getItem('token');
    
    fetch(`/api/games/${gameId}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
        } else {
            currentGame = data;
            showGame();
        }
    })
    .catch(error => {
        console.error('Play game error:', error);
        alert('Failed to load game');
    });
}

// Show game
function showGame() {
    // Hide other sections
    profileSection.style.display = 'none';
    gamesSection.style.display = 'none';
    
    // Show game section
    gameSection.style.display = 'block';
    
    // Set game title
    gameTitle.textContent = `${currentGame.type.toUpperCase()} Game`;
    
    // Display game board based on game type
    renderGameBoard();
    
    // Connect to socket
    connectSocket();
}

// Render game board
function renderGameBoard() {
    switch (currentGame.type) {
        case 'uno':
            renderUnoBoard();
            break;
        case 'chess':
            renderChessBoard();
            break;
        case 'checkers':
            renderCheckersBoard();
            break;
        case 'wolf':
            renderWolfBoard();
            break;
        case 'coup':
            renderCoupBoard();
            break;
        default:
            gameBoard.innerHTML = '<p>Game not implemented yet</p>';
    }
}

// Render UNO board
function renderUnoBoard() {
    gameBoard.innerHTML = `
        <h3>UNO Game</h3>
        <div>
            <p>Current Player: ${currentGame.currentPlayer}</p>
            <p>Discard Pile: ${currentGame.discardPile.length > 0 ? 
                `${currentGame.discardPile[currentGame.discardPile.length - 1].color} ${currentGame.discardPile[currentGame.discardPile.length - 1].number || currentGame.discardPile[currentGame.discardPile.length - 1].special || currentGame.discardPile[currentGame.discardPile.length - 1].wild}` : 
                'Empty'}</p>
            <div id="playerHand">
                <h4>Your Hand</h4>
                ${currentGame.hands[currentUser.username] ? 
                    currentGame.hands[currentUser.username].map((card, index) => 
                        `<div class="game-cell" style="background-color: ${card.color}; color: white; cursor: pointer;" onclick="makeMove({type: 'play', cardIndex: ${index}})">
                            ${card.number || card.special || card.wild}
                        </div>`
                    ).join('') : 
                    '<p>No cards</p>'}
            </div>
            <button onclick="makeMove({type: 'draw'})">Draw Card</button>
        </div>
    `;
}

// Render Chess board
function renderChessBoard() {
    let boardHTML = '<h3>Chess Game</h3>';
    boardHTML += `<p>Current Player: ${currentGame.currentPlayer}</p>`;
    boardHTML += '<div style="display: inline-block; border: 2px solid #333;">';
    
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = currentGame.board[row][col];
            const isBlack = (row + col) % 2 === 1;
            const bgColor = isBlack ? '#5d4037' : '#ffecb3';
            const color = isBlack ? 'white' : 'black';
            
            boardHTML += `<div class="game-cell" style="background-color: ${bgColor}; color: ${color}; cursor: pointer;" 
                onclick="selectSquare(${row}, ${col})" id="square-${row}-${col}">`;
            
            if (piece) {
                boardHTML += piece.type.charAt(0).toUpperCase();
            }
            
            boardHTML += '</div>';
            
            if (col === 7) {
                boardHTML += '<br>';
            }
        }
    }
    
    boardHTML += '</div>';
    gameBoard.innerHTML = boardHTML;
}

// Render Checkers board
function renderCheckersBoard() {
    let boardHTML = '<h3>Checkers Game</h3>';
    boardHTML += `<p>Current Player: ${currentGame.currentPlayer}</p>`;
    boardHTML += '<div style="display: inline-block; border: 2px solid #333;">';
    
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = currentGame.board[row][col];
            const isBlack = (row + col) % 2 === 1;
            const bgColor = isBlack ? '#5d4037' : '#ffecb3';
            const color = isBlack ? 'white' : 'black';
            
            boardHTML += `<div class="game-cell" style="background-color: ${bgColor}; color: ${color}; cursor: pointer;" 
                onclick="selectSquare(${row}, ${col})" id="square-${row}-${col}">`;
            
            if (piece) {
                boardHTML += piece.isKing ? 'K' : 'M';
            }
            
            boardHTML += '</div>';
            
            if (col === 7) {
                boardHTML += '<br>';
            }
        }
    }
    
    boardHTML += '</div>';
    gameBoard.innerHTML = boardHTML;
}

// Render Wolf board
function renderWolfBoard() {
    let boardHTML = '<h3>Wolf Game</h3>';
    boardHTML += `<p>Current Player: ${currentGame.currentPlayer}</p>`;
    boardHTML += '<div style="display: inline-block; border: 2px solid #333;">';
    
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = currentGame.board[row][col];
            const isBlack = (row + col) % 2 === 1;
            const bgColor = isBlack ? '#5d4037' : '#ffecb3';
            const color = isBlack ? 'white' : 'black';
            
            boardHTML += `<div class="game-cell" style="background-color: ${bgColor}; color: ${color}; cursor: pointer;" 
                onclick="selectSquare(${row}, ${col})" id="square-${row}-${col}">`;
            
            if (piece) {
                boardHTML += piece.type.charAt(0).toUpperCase();
            }
            
            boardHTML += '</div>';
            
            if (col === 7) {
                boardHTML += '<br>';
            }
        }
    }
    
    boardHTML += '</div>';
    gameBoard.innerHTML = boardHTML;
}

// Render Coup board
function renderCoupBoard() {
    let boardHTML = '<h3>Coup Game</h3>';
    
    // Display player states
    boardHTML += '<div style="display: flex; flex-wrap: wrap; gap: 20px;">';
    
    for (const player in currentGame.playerStates) {
        const state = currentGame.playerStates[player];
        boardHTML += `
            <div style="border: 1px solid #ddd; padding: 10px; border-radius: 8px; min-width: 150px;">
                <h4>${player} ${player === currentGame.currentPlayer ? '(Current)' : ''}</h4>
                <p>Coins: ${state.coins}</p>
                <p>Status: ${state.alive ? 'Alive' : 'Eliminated'}</p>
                <p>Cards: ${state.cards.length}</p>
            </div>
        `;
    }
    
    boardHTML += '</div>';
    
    // Action buttons for current player
    if (currentGame.currentPlayer === currentUser.username) {
        boardHTML += `
            <div style="margin-top: 20px;">
                <h4>Your Turn - Choose Action:</h4>
                <button onclick="makeCoupMove('income')">Income (+1 coin)</button>
                <button onclick="makeCoupMove('foreign_aid')">Foreign Aid (+2 coins)</button>
                <button onclick="makeCoupMove('tax')">Tax (Duke: +3 coins)</button>
                <button onclick="makeCoupMove('assassinate')">Assassinate (3 coins)</button>
                <button onclick="makeCoupMove('steal')">Steal (Captain: 2 coins from target)</button>
                <button onclick="makeCoupMove('exchange')">Exchange (Ambassador: draw 2 cards)</button>
                <button onclick="makeCoupMove('coup')">Coup (7 coins - eliminate target)</button>
            </div>
        `;
    }
    
    gameBoard.innerHTML = boardHTML;
}

// Connect to socket
function connectSocket() {
    if (socket) {
        socket.disconnect();
    }
    
    socket = io();
    
    socket.emit('joinGame', currentGame.id);
    
    socket.on('gameUpdate', (gameState) => {
        currentGame = gameState;
        renderGameBoard();
    });
    
    socket.on('error', (error) => {
        alert(error.message);
    });
}

// Make move
function makeMove(move) {
    if (!socket) return;
    
    socket.emit('makeMove', {
        gameId: currentGame.id,
        move: {
            player: currentUser.username,
            ...move
        }
    });
}

// Make Coup move
function makeCoupMove(action) {
    if (!socket) return;
    
    // For actions that require a target, we'll prompt for it
    let target = null;
    if (['assassinate', 'steal', 'coup'].includes(action)) {
        target = prompt('Enter target player name:');
        if (!target) return;
    }
    
    socket.emit('makeMove', {
        gameId: currentGame.id,
        move: {
            player: currentUser.username,
            action: action,
            target: target
        }
    });
}

// Select square (for board games)
function selectSquare(row, col) {
    // This would be implemented based on the specific game rules
    console.log(`Selected square: ${row}, ${col}`);
}