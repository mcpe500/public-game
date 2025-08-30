/**
 * Main server file for the Public Game Platform
 * This file sets up the Express server, handles routing, and manages game sessions
 * 
 * @module server
 * @requires express
 * @requires http
 * @requires socket.io
 * @requires cors
 * @requires path
 * @requires bcrypt
 * @requires jsonwebtoken
 * @requires dotenv
 * @requires cookie-parser
 * @requires ../games/uno
 * @requires ../games/chess
 * @requires ../games/checkers
 * @requires ../games/wolf
 * @requires ../games/coup
 * @requires ../database/engine
 */

require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const expressLayouts = require('express-ejs-layouts');

// Import game modules
const UnoGame = require('../games/uno');
const ChessGame = require('../games/chess');
const CheckersGame = require('../games/checkers');
const WolfGame = require('../games/wolf');
const CoupGame = require('../games/coup');

// Import database engine
const JsonDatabaseEngine = require('../database/engine');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(expressLayouts);

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../frontend/views'));

// Set the default layout
app.set('layout', 'layout');

// Serve static files
app.use(express.static(path.join(__dirname, '../frontend/public')));

// Initialize database
const db = new JsonDatabaseEngine(process.env.DB_PATH || './data');

// Store active games
const activeGames = new Map();

/**
 * Authentication middleware
 * Verifies JWT token and attaches user info to request
 * 
 * @function authenticateToken
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
const authenticateToken = (req, res, next) => {
  // Check for token in Authorization header
  const authHeader = req.headers['authorization'];
  let token = authHeader && authHeader.split(' ')[1];
  
  // If no token in header, check in cookies
  if (!token) {
    const cookies = req.cookies;
    if (cookies && cookies.token) {
      token = cookies.token;
    }
  }
  
  if (!token) {
    return res.redirect('/login');
  }
  
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.redirect('/login');
    }
    req.user = user;
    next();
  });
};

/**
 * Get user by ID
 * @function getUserById
 * @param {string} id - User ID
 * @returns {Object|null} User object or null if not found
 */
function getUserById(id) {
  const users = db.read('users') || [];
  return users.find(u => u.id === id) || null;
}

// Routes

/**
 * Home page route
 * Renders the main dashboard for authenticated users or login page for guests
 * 
 * @route GET /
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.get('/', (req, res) => {
  // Check if user is authenticated
  const token = req.cookies?.token || null;
  
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = getUserById(decoded.id);
      if (user) {
        return res.render('index', { 
          user: user,
          title: 'Home - Public Game Platform'
        });
      }
    } catch (error) {
      // Invalid token, continue to show login page
    }
  }
  
  res.render('index', { 
    user: null,
    title: 'Home - Public Game Platform'
  });
});

/**
 * Login page route
 * 
 * @route GET /login
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.get('/login', (req, res) => {
  res.render('login', { 
    title: 'Login - Public Game Platform'
  });
});

/**
 * Registration page route
 * 
 * @route GET /register
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.get('/register', (req, res) => {
  res.render('register', { 
    title: 'Register - Public Game Platform'
  });
});

/**
 * Dashboard route
 * 
 * @route GET /dashboard
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.get('/dashboard', authenticateToken, (req, res) => {
  const user = getUserById(req.user.id);
  res.render('index', { 
    user: user,
    title: 'Dashboard - Public Game Platform'
  });
});

/**
 * Profile page route
 * 
 * @route GET /profile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.get('/profile', authenticateToken, (req, res) => {
  const user = getUserById(req.user.id);
  res.render('profile', { 
    user: user,
    title: 'Profile - Public Game Platform'
  });
});

/**
 * Games page route
 * 
 * @route GET /games
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.get('/games', authenticateToken, (req, res) => {
  const user = getUserById(req.user.id);
  res.render('games', { 
    user: user,
    title: 'Games - Public Game Platform'
  });
});

// Individual game routes
app.get('/games/uno', authenticateToken, (req, res) => {
  const user = getUserById(req.user.id);
  res.render('games/uno', { 
    user: user,
    title: 'UNO - Public Game Platform'
  });
});

app.get('/games/checkers', authenticateToken, (req, res) => {
  const user = getUserById(req.user.id);
  res.render('games/checkers', { 
    user: user,
    title: 'Checkers - Public Game Platform'
  });
});

app.get('/games/wolf', authenticateToken, (req, res) => {
  const user = getUserById(req.user.id);
  res.render('games/wolf', { 
    user: user,
    title: 'Wolf Game - Public Game Platform'
  });
});

app.get('/games/coup', authenticateToken, (req, res) => {
  const user = getUserById(req.user.id);
  res.render('games/coup', { 
    user: user,
    title: 'Coup - Public Game Platform'
  });
});

app.get('/games/chess', authenticateToken, (req, res) => {
  const user = getUserById(req.user.id);
  res.render('games/chess', { 
    user: user,
    title: 'Chess - Public Game Platform'
  });
});

/**
 * Game page route
 * 
 * @route GET /game/:id
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.get('/game/:id', authenticateToken, (req, res) => {
  const user = getUserById(req.user.id);
  const gameId = req.params.id;
  
  // Try to get game from active games first
  let game = activeGames.get(gameId);
  
  // If not in active games, try to load from database
  if (!game) {
    const gameData = db.read(`games/${gameId}`);
    if (gameData) {
      game = gameData;
    }
  }
  
  if (!game) {
    return res.status(404).render('error', { 
      error: 'Game not found',
      user: user,
      title: 'Game Not Found - Public Game Platform'
    });
  }
  
  res.render('game', { 
    user: user,
    game: game,
    title: `Game ${gameId} - Public Game Platform`
  });
});

/**
 * Logout route
 * 
 * @route GET /logout
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/');
});

/**
 * User registration route
 * Creates a new user account with hashed password
 * 
 * @route POST /register
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Validate input
    if (!username || !email || !password) {
      return res.render('register', { 
        error: 'All fields are required',
        title: 'Register - Public Game Platform'
      });
    }
    
    // Check if user already exists
    const existingUsers = db.read('users') || [];
    const userExists = existingUsers.find(user => user.username === username || user.email === email);
    
    if (userExists) {
      return res.render('register', { 
        error: 'User already exists',
        title: 'Register - Public Game Platform'
      });
    }
    
    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // Create new user
    const newUser = {
      id: require('uuid').v4(),
      username,
      email,
      password: hashedPassword,
      points: 0,
      level: 1,
      badges: [],
      gameHistory: [],
      createdAt: new Date().toISOString()
    };
    
    // Save user
    existingUsers.push(newUser);
    db.write('users', existingUsers);
    
    // Generate JWT token
    const token = jwt.sign(
      { id: newUser.id, username: newUser.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    
    // Set token as cookie
    res.cookie('token', token, { httpOnly: true, maxAge: 24 * 60 * 1000 }); // 24 hours
    
    // Redirect to dashboard
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Registration error:', error);
    res.render('register', { 
      error: 'Registration failed',
      title: 'Register - Public Game Platform'
    });
  }
});

/**
 * User login route
 * Authenticates user and provides JWT token
 * 
 * @route POST /login
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Validate input
    if (!username || !password) {
      return res.render('login', { 
        error: 'Username and password are required',
        title: 'Login - Public Game Platform'
      });
    }
    
    // Find user
    const users = db.read('users') || [];
    const user = users.find(u => u.username === username);
    
    if (!user) {
      return res.render('login', { 
        error: 'User not found',
        title: 'Login - Public Game Platform'
      });
    }
    
    // Check password
    const passwordMatch = await bcrypt.compare(password, user.password);
    
    if (!passwordMatch) {
      return res.render('login', { 
        error: 'Invalid password',
        title: 'Login - Public Game Platform'
      });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    
    // Set token as cookie
    res.cookie('token', token, { httpOnly: true, maxAge: 24 * 60 * 1000 }); // 24 hours
    
    // Redirect to dashboard
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Login error:', error);
    res.render('login', { 
      error: 'Login failed',
      title: 'Login - Public Game Platform'
    });
  }
});

/**
 * Get user profile route
 * Returns authenticated user's profile information
 * 
 * @route GET /api/users/profile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.get('/api/users/profile', authenticateToken, (req, res) => {
  try {
    const user = getUserById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Return user data without password
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

/**
 * Update user stats route
 * Updates user points, level, and game history
 * 
 * @route POST /api/users/update-stats
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.post('/api/users/update-stats', authenticateToken, (req, res) => {
  try {
    const { pointsEarned, gameType, gameResult } = req.body;
    
    const users = db.read('users') || [];
    const userIndex = users.findIndex(u => u.id === req.user.id);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Update points
    users[userIndex].points += pointsEarned;
    
    // Update level (simple level system: level = points / 100)
    const newLevel = Math.floor(users[userIndex].points / 100) + 1;
    if (newLevel > users[userIndex].level) {
      users[userIndex].level = newLevel;
      
      // Award badge for level up
      const badge = {
        id: require('uuid').v4(),
        name: `Level ${newLevel}`,
        description: `Reached level ${newLevel}`,
        earnedAt: new Date().toISOString()
      };
      users[userIndex].badges.push(badge);
    }
    
    // Add game to history
    const gameRecord = {
      id: require('uuid').v4(),
      gameType,
      result: gameResult,
      pointsEarned,
      timestamp: new Date().toISOString()
    };
    
    users[userIndex].gameHistory.push(gameRecord);
    
    // Save updated user
    db.write('users', users);
    
    // Return updated user data without password
    const { password: _, ...userWithoutPassword } = users[userIndex];
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('Update stats error:', error);
    res.status(500).json({ error: 'Failed to update stats' });
  }
});

/**
 * Get leaderboard route
 * Returns top 10 users by points
 * 
 * @route GET /api/users/leaderboard
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.get('/api/users/leaderboard', (req, res) => {
  try {
    const users = db.read('users') || [];
    
    // Sort by points and take top 10
    const leaderboard = users
      .map(user => ({
        id: user.id,
        username: user.username,
        points: user.points,
        level: user.level
      }))
      .sort((a, b) => b.points - a.points)
      .slice(0, 10);
    
    res.json(leaderboard);
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

/**
 * Get user games route
 * Returns list of games for the authenticated user
 * 
 * @route GET /api/games
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.get('/api/games', authenticateToken, (req, res) => {
  try {
    const games = db.read('games') || [];
    // Filter games by user
    const userGames = games.filter(game => 
      game.players.includes(req.user.username)
    );
    res.json(userGames);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch games' });
  }
});

/**
 * Create game route
 * Creates a new game session
 * 
 * @route POST /api/games
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.post('/api/games', authenticateToken, (req, res) => {
  try {
    const { gameType, players } = req.body;
    const playerName = req.user.username;
    
    // Validate players array
    if (!players || !Array.isArray(players) || players.length === 0) {
      return res.status(400).json({ error: 'Players array is required' });
    }
    
    // Check if all players exist
    const users = db.read('users') || [];
    const validPlayers = players.every(player => 
      users.find(u => u.username === player)
    );
    
    if (!validPlayers) {
      return res.status(400).json({ error: 'Invalid players specified' });
    }
    
    // Check if current user is in the players list
    if (!players.includes(playerName)) {
      return res.status(400).json({ error: 'You must be in the players list' });
    }
    
    const gameId = require('uuid').v4();
    
    let game;
    switch (gameType) {
      case 'uno':
        game = new UnoGame(gameId, players);
        break;
      case 'chess':
        game = new ChessGame(gameId, players);
        break;
      case 'checkers':
        game = new CheckersGame(gameId, players);
        break;
      case 'wolf':
        game = new WolfGame(gameId, players);
        break;
      case 'coup':
        game = new CoupGame(gameId, players);
        break;
      default:
        return res.status(400).json({ error: 'Invalid game type' });
    }
    
    // Store game in memory and database
    activeGames.set(gameId, game);
    const gameData = {
      id: gameId,
      type: gameType,
      players: players,
      status: 'waiting', // waiting, active, finished
      currentPlayer: game.getCurrentPlayer ? game.getCurrentPlayer() : players[0],
      createdAt: new Date().toISOString()
    };
    
    // Save to database
    let games = db.read('games') || [];
    games.push(gameData);
    db.write('games', games);
    
    res.json({ gameId, gameData });
  } catch (error) {
    console.error('Create game error:', error);
    res.status(500).json({ error: 'Failed to create game' });
  }
});

/**
 * Get game details route
 * Returns the current state of a game
 * 
 * @route GET /api/games/:id
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.get('/api/games/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const game = activeGames.get(id);
    
    if (!game) {
      // Try to load from database
      const gameData = db.read(`games/${id}`);
      if (!gameData) {
        return res.status(404).json({ error: 'Game not found' });
      }
      return res.json(gameData);
    }
    
    res.json(game.getState());
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch game' });
  }
});

/**
 * Join game route
 * Allows a user to join an existing game
 * 
 * @route POST /api/games/:id/join
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
app.post('/api/games/:id/join', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const { playerName } = req.body;
    
    const game = activeGames.get(id);
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    
    // Check if player is already in the game
    if (game.players.includes(playerName)) {
      return res.json({ message: 'Already joined' });
    }
    
    // For some games, we might need to add the player
    // This depends on the specific game rules
    // For now, we'll just allow joining if the game supports it
    
    res.json({ message: 'Joined game successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to join game' });
  }
});

/**
 * Socket.io connection handler
 * Manages real-time communication for game updates
 * 
 * @event connection
 * @param {Object} socket - Socket.io socket object
 * @returns {void}
 */
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  /**
   * Join game event
   * Adds user to a game room
   * 
   * @event joinGame
   * @param {string} gameId - ID of the game to join
   * @returns {void}
   */
  socket.on('joinGame', (gameId) => {
    socket.join(gameId);
    console.log(`User ${socket.id} joined game ${gameId}`);
  });
  
  /**
   * Make move event
   * Processes a game move and broadcasts the update
   * 
   * @event makeMove
   * @param {Object} data - Move data including gameId and move details
   * @returns {void}
   */
  socket.on('makeMove', (data) => {
    const { gameId, move } = data;
    const game = activeGames.get(gameId);
    
    if (game) {
      try {
        game.makeMove(move);
        // Broadcast updated game state to all players in the game
        io.to(gameId).emit('gameUpdate', game.getState());
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    }
  });
  
  /**
   * Disconnect event
   * Handles user disconnection
   * 
   * @event disconnect
   * @returns {void}
   */
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});