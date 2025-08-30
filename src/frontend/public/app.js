/**
 * Frontend JavaScript for the Public Game Platform
 * Handles client-side interactions, form submissions, and real-time updates
 * 
 * @file app.js
 * @author Kilo Code
 * @version 1.0.0
 */

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Handle login form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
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
                    // Store token in localStorage
                    localStorage.setItem('token', data.token);
                    // Redirect to dashboard
                    window.location.href = '/dashboard';
                }
            })
            .catch(error => {
                console.error('Login error:', error);
                alert('Login failed');
            });
        });
    }
    
    // Handle registration form submission
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            // Check if passwords match
            if (password !== confirmPassword) {
                alert('Passwords do not match');
                return;
            }
            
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
                    // Store token in localStorage
                    localStorage.setItem('token', data.token);
                    // Redirect to dashboard
                    window.location.href = '/dashboard';
                }
            })
            .catch(error => {
                console.error('Registration error:', error);
                alert('Registration failed');
            });
        });
    }
    
    // Handle logout
    const logoutLinks = document.querySelectorAll('a[href="/logout"]');
    logoutLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            // Remove token from localStorage
            localStorage.removeItem('token');
            // Redirect to home page
            window.location.href = '/';
        });
    });
    
    // Load leaderboard on profile page
    const leaderboardContent = document.getElementById('leaderboard-content');
    if (leaderboardContent) {
        fetch('/api/users/leaderboard')
            .then(response => response.json())
            .then(data => {
                if (data.length > 0) {
                    let html = '<ol>';
                    data.forEach((user, index) => {
                        html += `<li>
                            <span class="rank">${index + 1}</span>
                            <span class="username">${user.username}</span>
                            <span class="points">${user.points} points</span>
                            <span class="level">Level ${user.level}</span>
                        </li>`;
                    });
                    html += '</ol>';
                    leaderboardContent.innerHTML = html;
                } else {
                    leaderboardContent.innerHTML = '<p>No leaderboard data available</p>';
                }
            })
            .catch(error => {
                console.error('Error loading leaderboard:', error);
                leaderboardContent.innerHTML = '<p>Error loading leaderboard</p>';
            });
    }
    
    // Load user's games on games page
    const gamesList = document.getElementById('games-list');
    if (gamesList) {
        loadGames();
    }
});

/**
 * Load user's games from the API
 * @function loadGames
 * @returns {void}
 */
function loadGames() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/login';
        return;
    }
    
    const gamesList = document.getElementById('games-list');
    
    fetch('/api/games', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.length > 0) {
            let html = '<ul class="games-list">';
            data.forEach(game => {
                html += `
                    <li class="game-item">
                        <div class="game-info">
                            <h4>${game.type.toUpperCase()}</h4>
                            <p>Status: ${game.status}</p>
                            <p>Players: ${game.players.join(', ')}</p>
                            <p>Created: ${new Date(game.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div class="game-actions">
                            <button class="btn secondary join-btn" data-id="${game.id}">Join</button>
                            <button class="btn primary play-btn" data-id="${game.id}">Play</button>
                        </div>
                    </li>
                `;
            });
            html += '</ul>';
            gamesList.innerHTML = html;
            
            // Add event listeners
            document.querySelectorAll('.join-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    joinGame(this.dataset.id);
                });
            });
            
            document.querySelectorAll('.play-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    playGame(this.dataset.id);
                });
            });
        } else {
            gamesList.innerHTML = '<p>No games found. Create a new game to get started!</p>';
        }
    })
    .catch(error => {
        console.error('Error loading games:', error);
        gamesList.innerHTML = '<p>Error loading games</p>';
    });
}

/**
 * Join a game
 * @function joinGame
 * @param {string} gameId - ID of the game to join
 * @returns {void}
 */
function joinGame(gameId) {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/login';
        return;
    }
    
    fetch(`/api/games/${gameId}/join`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ playerName: getCurrentUsername() })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
        } else {
            alert(data.message);
            // Reload games list
            loadGames();
        }
    })
    .catch(error => {
        console.error('Error joining game:', error);
        alert('Error joining game');
    });
}

/**
 * Play a game
 * @function playGame
 * @param {string} gameId - ID of the game to play
 * @returns {void}
 */
function playGame(gameId) {
    // Redirect to game page
    window.location.href = `/game/${gameId}`;
}

/**
 * Get current username from token
 * @function getCurrentUsername
 * @returns {string|null} Current username or null if not available
 */
function getCurrentUsername() {
    const token = localStorage.getItem('token');
    if (!token) return null;
    
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.username;
    } catch (error) {
        console.error('Error parsing token:', error);
        return null;
    }
}

/**
 * Create a new game
 * @function createGame
 * @returns {void}
 */
function createGame() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/login';
        return;
    }
    
    const gameType = document.getElementById('gameType').value;
    const playersInput = document.getElementById('players').value;
    const players = playersInput ? playersInput.split(',').map(p => p.trim()) : [];
    
    // Add current user if not already in the list
    const currentUsername = getCurrentUsername();
    if (currentUsername && !players.includes(currentUsername)) {
        players.unshift(currentUsername);
    }
    
    fetch('/api/games', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ gameType, players })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
        } else {
            alert('Game created successfully!');
            // Reload games list
            loadGames();
        }
    })
    .catch(error => {
        console.error('Error creating game:', error);
        alert('Error creating game');
    });
}

// Add event listener for create game form if it exists
document.addEventListener('DOMContentLoaded', function() {
    const createGameForm = document.getElementById('createGameForm');
    if (createGameForm) {
        createGameForm.addEventListener('submit', function(e) {
            e.preventDefault();
            createGame();
        });
    }
});