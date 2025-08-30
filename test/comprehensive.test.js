const request = require('supertest');
const express = require('express');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const JsonDatabaseEngine = require('../src/database/engine');
const fs = require('fs');

// Create a test Express app
const app = express();

// Middleware
app.use(expressLayouts);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../src/frontend/views'));
app.set('layout', 'layout');

// Mock user data for testing
const mockUsers = [
  { id: '1', username: 'testuser1', email: 'test1@example.com', password: 'hashedPassword1', points: 100, level: 2 },
  { id: '2', username: 'testuser2', email: 'test2@example.com', password: 'hashedPassword2', points: 250, level: 3 }
];

// Mock database for testing routes
const mockDb = {
  users: [...mockUsers],
  games: []
};

// Mock functions
const getUserById = (id) => mockDb.users.find(u => u.id === id) || null;

// Routes for testing
app.get('/', (req, res) => {
  res.render('index', { user: null, title: 'Home - Public Game Platform' });
});

app.get('/dashboard', (req, res) => {
  res.render('index', { user: mockUsers[0], title: 'Dashboard - Public Game Platform' });
});

app.get('/games', (req, res) => {
  res.render('games', { user: mockUsers[0], title: 'Games - Public Game Platform' });
});

app.get('/games/uno', (req, res) => {
  res.render('games/uno', { user: mockUsers[0], title: 'UNO - Public Game Platform' });
});

app.get('/games/checkers', (req, res) => {
  res.render('games/checkers', { user: mockUsers[0], title: 'Checkers - Public Game Platform' });
});

app.get('/games/chess', (req, res) => {
  res.render('games/chess', { user: mockUsers[0], title: 'Chess - Public Game Platform' });
});

app.get('/games/wolf', (req, res) => {
  res.render('games/wolf', { user: mockUsers[0], title: 'Wolf Game - Public Game Platform' });
});

app.get('/games/coup', (req, res) => {
  res.render('games/coup', { user: mockUsers[0], title: 'Coup - Public Game Platform' });
});

app.get('/login', (req, res) => {
  res.render('login', { title: 'Login - Public Game Platform' });
});

app.get('/register', (req, res) => {
  res.render('register', { title: 'Register - Public Game Platform' });
});

app.get('/profile', (req, res) => {
  res.render('profile', { user: mockUsers[0], title: 'Profile - Public Game Platform' });
});

// API routes for testing
app.get('/api/users/profile', (req, res) => {
  res.json(mockUsers[0]);
});

app.get('/api/users/leaderboard', (req, res) => {
  const leaderboard = mockDb.users
    .map(user => ({
      id: user.id,
      username: user.username,
      points: user.points,
      level: user.level
    }))
    .sort((a, b) => b.points - a.points);
  
  res.json(leaderboard);
});

// Comprehensive tests
describe('Public Game Platform - Comprehensive Tests', () => {
  // Test 1: Home page renders correctly
  it('should render the home page correctly', async () => {
    const response = await request(app).get('/');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Public Game Platform');
    expect(response.text).toContain('Welcome to the Public Game Platform');
  });

  // Test 2: Dashboard page renders correctly
  it('should render the dashboard page correctly', async () => {
    const response = await request(app).get('/dashboard');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Dashboard');
    expect(response.text).toContain('testuser1');
  });

  // Test 3: Games listing page renders correctly
  it('should render the games listing page correctly', async () => {
    const response = await request(app).get('/games');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Available Games');
    expect(response.text).toContain('UNO');
    expect(response.text).toContain('Chess');
    expect(response.text).toContain('Checkers');
    expect(response.text).toContain('Wolf Game');
    expect(response.text).toContain('Coup');
  });

  // Test 4: UNO game page renders correctly
  it('should render the UNO game page correctly', async () => {
    const response = await request(app).get('/games/uno');
    expect(response.status).toBe(200);
    expect(response.text).toContain('UNO');
    expect(response.text).toContain('Player 2');
    expect(response.text).toContain('Draw Card');
  });

  // Test 5: Checkers game page renders correctly
  it('5. should render the Checkers game page correctly', async () => {
    const response = await request(app).get('/games/checkers');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Checkers');
    expect(response.text).toContain('Player 1 (You) vs. Player 2');
  });

  // Test 6: Chess game page renders correctly
  it('should render the Chess game page correctly', async () => {
    const response = await request(app).get('/games/chess');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Chess');
    expect(response.text).toContain('Player 1 (White) vs. Player 2 (Black)');
  });

  // Test 7: Wolf Game page renders correctly
  it('should render the Wolf Game page correctly', async () => {
    const response = await request(app).get('/games/wolf');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Wolf Game');
    expect(response.text).toContain('The village is under attack');
  });

  // Test 8: Coup game page renders correctly
  it('should render the Coup game page correctly', async () => {
    const response = await request(app).get('/games/coup');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Coup');
    expect(response.text).toContain('Your turn');
  });

  // Test 9: Login page renders correctly
  it('should render the login page correctly', async () => {
    const response = await request(app).get('/login');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Login to Your Account');
    expect(response.text).toContain('Username');
    expect(response.text).toContain('Password');
  });

  // Test 10: Register page renders correctly
  it('should render the register page correctly', async () => {
    const response = await request(app).get('/register');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Create a New Account');
    expect(response.text).toContain('Username');
    expect(response.text).toContain('Email');
    expect(response.text).toContain('Password');
  });

  // Test 11: Profile page renders correctly
  it('should render the profile page correctly', async () => {
    const response = await request(app).get('/profile');
    expect(response.status).toBe(200);
    expect(response.text).toContain('User Profile');
    expect(response.text).toContain('testuser1');
  });

  // Test 12: API profile endpoint returns user data
  it('should return user profile data from API', async () => {
    const response = await request(app).get('/api/users/profile');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('id');
    expect(response.body).toHaveProperty('username', 'testuser1');
    expect(response.body).toHaveProperty('email', 'test1@example.com');
  });

  // Test 13: API leaderboard endpoint returns sorted data
  it('should return sorted leaderboard data from API', async () => {
    const response = await request(app).get('/api/users/leaderboard');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    // Check if sorted by points (descending)
    for (let i = 0; i < response.body.length - 1; i++) {
      expect(response.body[i].points).toBeGreaterThanOrEqual(response.body[i + 1].points);
    }
  });

  // Test 14: Layout includes navigation
  it('should include navigation in layout', async () => {
    const response = await request(app).get('/');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Lobby');
    expect(response.text).toContain('Profile');
    expect(response.text).toContain('Settings');
  });

  // Test 15: All game pages use the same layout
  it('should use consistent layout across all game pages', async () => {
    const gamePages = ['/games/uno', '/games/checkers', '/games/chess', '/games/wolf', '/games/coup'];
    
    for (const page of gamePages) {
      const response = await request(app).get(page);
      expect(response.status).toBe(200);
      expect(response.text).toContain('Lobby');
      expect(response.text).toContain('Profile');
      expect(response.text).toContain('Settings');
    }
  });

  // Test 16: Responsive design elements are present
  it('15. should include responsive design elements', async () => {
    const response = await request(app).get('/');
    expect(response.status).toBe(200);
    expect(response.text).toContain('flex');
    expect(response.text).toMatch(/sm:/); // Check for responsive classes
    expect(response.text).toContain('rounded');
  });

  // Test 17: Game cards have proper structure
  it('should have properly structured game cards', async () => {
    const response = await request(app).get('/games');
    expect(response.status).toBe(200);
    
    // Check for game card elements
    expect(response.text).toContain('bg-[#29382f]');
    expect(response.text).toContain('rounded-lg');
    expect(response.text).toContain('hover:bg-[#38e07b]');
  });

  // Test 18: Player information is displayed correctly
  it('should display player information correctly', async () => {
    const response = await request(app).get('/games/uno');
    expect(response.status).toBe(200);
    
    // Check for player elements
    expect(response.text).toContain('Player 2');
    expect(response.text).toContain('Player 3');
    expect(response.text).toContain('Player 4');
  });

  // Test 19: Game action buttons are present
  it('81. should have game action buttons', async () => {
    const response = await request(app).get('/games/uno');
    // Check for action buttons
    expect(response.text).toContain('Draw Card');
    expect(response.text).toContain('Say UNO');
  });

  // Test 20: Player cards display correctly
  it('should display player cards correctly', async () => {
    const response = await request(app).get('/games/uno');
    expect(response.status).toBe(200);
    
    // Check for card elements
    expect(response.text).toContain('Blue 2');
    expect(response.text).toContain('Yellow Skip');
    expect(response.text).toContain('Green 9');
  });
});

// Database Engine Tests
describe('JsonDatabaseEngine - Comprehensive Tests', () => {
  let db;
  let testDir;
  
  beforeEach(() => {
    // Create a new database instance for each test
    testDir = './test-data-' + Date.now() + '-' + Math.random();
    db = new JsonDatabaseEngine(testDir);
  });
  
  afterEach(() => {
    // Clean up test data
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true });
    }
  });
  
  // Test 21: Database initialization
  it('should initialize database correctly', () => {
    expect(db).toBeDefined();
    expect(db.dbPath).toBe(testDir);
  });
  
  // Test 22: Write and read operations
  it('should write and read data correctly', () => {
    const testData = { name: 'test', value: 123 };
    const result = db.write('test-key', testData);
    expect(result).toBe(true);
    
    const readData = db.read('test-key');
    expect(readData).toEqual(testData);
  });
  
  // Test 23: Update operations
  it('should update data correctly', () => {
    const initialData = { count: 1 };
    db.write('update-test', initialData);
    
    const result = db.update('update-test', (data) => {
      if (!data) return { count: 1 };
      data.count++;
      return data;
    });
    expect(result).toBe(true);
    
    const readData = db.read('update-test');
    expect(readData.count).toBe(2);
  });
  
  // Test 24: Delete operations
  it('should delete data correctly', () => {
    const testData = { name: 'delete-test', value: 456 };
    db.write('delete-test', testData);
    
    // Verify data exists
    expect(db.read('delete-test')).toEqual(testData);
    
    // Delete data
    const result = db.delete('delete-test');
    expect(result).toBe(true);
    
    // Verify data is deleted
    expect(db.read('delete-test')).toBeNull();
  });
  
  // Test 25: List keys operations
  it('should list keys correctly', () => {
    db.write('key1', { data: 1 });
    db.write('key2', { data: 2 });
    db.write('nested/key3', { data: 3 });
    
    const keys = db.listKeys();
    expect(keys).toContain('key1');
    expect(keys).toContain('key2');
    expect(keys).toContain('nested/key3');
    expect(keys.length).toBe(3);
  });
  
  // Test 26: Handle non-existent keys
  it('should handle non-existent keys gracefully', () => {
    const result = db.read('non-existent-key');
    expect(result).toBeNull();
  });
  
  // Test 27: Handle nested keys
  it('should handle nested keys correctly', () => {
    const testData = { nested: { value: 'test' } };
    db.write('users/profiles/testuser', testData);
    
    const readData = db.read('users/profiles/testuser');
    expect(readData).toEqual(testData);
  });
  
  // Test 28: Database statistics
  it('should provide database statistics', () => {
    db.write('stat-test-1', { data: 1 });
    db.write('stat-test-2', { data: 2 });
    
    const stats = db.getStats();
    expect(stats).toHaveProperty('totalKeys');
    expect(stats).toHaveProperty('cacheSize');
    expect(stats).toHaveProperty('totalSizeBytes');
    expect(stats.totalKeys).toBeGreaterThanOrEqual(2);
  });
  
  // Test 29: Cache functionality
  it('should cache data correctly', () => {
    const testData = { cache: 'test' };
    db.write('cache-test', testData);
    
    // Read twice to test caching
    const read1 = db.read('cache-test');
    const read2 = db.read('cache-test');
    
    expect(read1).toEqual(testData);
    expect(read2).toEqual(testData);
  });
  
  // Test 30: Handle invalid data
  it('should handle invalid data gracefully', () => {
    // Write invalid JSON
    const filePath = db._getFilePath('invalid-test');
    fs.writeFileSync(filePath, 'invalid json');
    
    const result = db.read('invalid-test');
    expect(result).toBeNull();
  });
});