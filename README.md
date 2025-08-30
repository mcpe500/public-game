# Public Game Platform

A fullstack Node.js Express application for playing multiple games with a custom JSON database engine.

## Features

- **User Authentication**: Secure login/registration with password encryption
- **Game Platform**: Play UNO, Chess, Checkers, Wolf Game, and Coup
- **Multiplayer Support**: Play games with friends in real-time
- **User Profiles**: Points, levels, badges, and game history
- **Leaderboard**: Compete with other players
- **Custom JSON Database**: High-performance database using multiple JSON files structured as a tree
- **Real-time Updates**: WebSocket support for live game updates
- **EJS Templates**: Server-side rendered frontend with responsive design

## Games Included

1. **UNO** - Classic card game
2. **Chess** - Traditional board game
3. **Checkers** - Strategy board game
4. **Wolf Game** - Strategic piece game
5. **Coup** - Bluffing card game

## Technologies Used

- **Backend**: Node.js, Express, Socket.IO
- **Frontend**: EJS Templates, HTML, CSS, JavaScript
- **Database**: Custom JSON database engine
- **Authentication**: JWT, Bcrypt, Cookie Parser
- **Real-time**: WebSocket communication

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd public-game
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env` file based on `.env.example`:
   ```env
   PORT=3000
   NODE_ENV=development
   JWT_SECRET=your-super-secret-jwt-key-here-change-in-production
   JWT_EXPIRES_IN=24h
   DB_PATH=./data
   CACHE_TIMEOUT=5000
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Visit `http://localhost:3000` in your browser

## Project Structure

```
public-game/
├── src/
│   ├── backend/
│   │   └── server.js          # Main server file
│   ├── database/
│   │   └── engine.js          # Custom JSON database engine
│   ├── frontend/
│   │   ├── public/            # Static assets
│   │   │   ├── app.js         # Frontend JavaScript
│   │   └── styles.css     # Styles
│   │   └── views/             # EJS templates
│   │       ├── layout.ejs     # Base layout
│   │       ├── index.ejs      # Home page
│   │       ├── login.ejs      # Login page
│   │       ├── register.ejs   # Registration page
│   │       ├── profile.ejs    # User profile page
│   │       ├── games.ejs      # Games lobby
│   │       ├── game.ejs       # Game page
│   │       └── error.ejs      # Error page
│   └── games/
│       ├── uno.js             # UNO game logic
│       ├── chess.js           # Chess game logic
│       ├── checkers.js        # Checkers game logic
│       ├── wolf.js            # Wolf game logic
│       └── coup.js            # Coup game logic
├── .env                       # Environment variables
├── .gitignore                 # Git ignore file
└── package.json               # Project dependencies and scripts
```

## Database Structure

The custom JSON database engine stores data in a tree structure using multiple JSON files:

```
data/
├── users.json                 # User accounts
├── games.json                 # Game listings
├── games/
│   ├── [game-id].json         # Individual game states
└── ...                        # Other data files
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### User Management
- `GET /api/users/profile` - Get user profile
- `POST /api/users/update-stats` - Update user stats
- `GET /api/users/leaderboard` - Get leaderboard

### Games
- `GET /api/games` - Get user's games
- `POST /api/games` - Create a new game
- `GET /api/games/:id` - Get game details
- `POST /api/games/:id/join` - Join a game

## Real-time Events

### Socket.IO Events

- `joinGame` - Join a game room
- `makeMove` - Make a game move
- `gameUpdate` - Receive game state updates
- `error` - Receive error messages

## Performance Features

- **Custom JSON Database Engine**: Optimized for speed with caching
- **File-based Storage**: Data organized in a tree structure for fast access
- **Memory Caching**: Frequently accessed data cached in memory
- **Efficient File Operations**: Minimal file reads/writes

## Development

To run in development mode:
```bash
npm run dev
```

To run in production mode:
```bash
npm start
```

## Testing

Run tests with:
```bash
npm test
```

## License

MIT License

## Author

Kilo Code