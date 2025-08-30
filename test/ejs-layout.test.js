const request = require('supertest');
const path = require('path');
const express = require('express');
const expressLayouts = require('express-ejs-layouts');

// We need to test the actual server
const serverPath = path.join(__dirname, '../src/backend/server.js');

// Create a simplified test app to verify EJS layout works
const app = express();

// Middleware
app.use(expressLayouts);

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../src/frontend/views'));
app.set('layout', 'layout');

// Test route
app.get('/', (req, res) => {
  res.render('index', { 
    user: null, 
    title: 'Test Page - Public Game Platform' 
  });
});

describe('EJS Layout Rendering', () => {
  it('should render the index page with layout without errors', async () => {
    const response = await request(app).get('/');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Public Game Platform');
    expect(response.text).toContain('Test Page - Public Game Platform');
  });
});