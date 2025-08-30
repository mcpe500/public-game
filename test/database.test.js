const JsonDatabaseEngine = require('../src/database/engine');
const fs = require('fs');

describe('JsonDatabaseEngine', () => {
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
  
  it('should write and read data correctly', () => {
    const testData = { name: 'test', value: 123 };
    const result = db.write('test-key', testData);
    expect(result).toBe(true);
    
    const readData = db.read('test-key');
    expect(readData).toEqual(testData);
  });
  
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
  
  it('should get database stats', () => {
    // Clear any existing data first
    db.clearCache();
    
    const stats = db.getStats();
    expect(stats).toHaveProperty('totalKeys');
    expect(stats).toHaveProperty('cacheSize');
    expect(stats).toHaveProperty('totalSizeBytes');
  });
});