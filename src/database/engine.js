const fs = require('fs');
const path = require('path');

class JsonDatabaseEngine {
  constructor(dbPath = './data') {
    this.dbPath = dbPath;
    this.cache = new Map();
    this.cacheTimeout = 3000; // 3 seconds cache timeout for better performance
    this.cacheTimes = new Map();
    this.writeQueue = new Map(); // Queue for write operations
    this.writeTimeout = null;
    
    // Ensure database directory exists
    if (!fs.existsSync(this.dbPath)) {
      fs.mkdirSync(this.dbPath, { recursive: true });
    }
  }
  
  /**
   * Generate file path from key
   * Supports nested keys like 'users/profiles' -> users/profiles.json
   */
  _getFilePath(key) {
    // Replace forward slashes with OS-specific path separators
    const normalizedKey = key.replace(/\//g, path.sep);
    const filePath = path.join(this.dbPath, `${normalizedKey}.json`);
    
    // Ensure directory exists
    const dirPath = path.dirname(filePath);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
    
    return filePath;
  }
  
  /**
   * Check if cache is valid for a key
   */
  _isCacheValid(key) {
    const cacheTime = this.cacheTimes.get(key);
    if (!cacheTime) return false;
    return (Date.now() - cacheTime) < this.cacheTimeout;
  }
  
  /**
   * Read data from a key with optimized caching
   * @param {string} key - The key to read data from
   * @returns {*} The data stored at the key, or null if not found
   */
  read(key) {
    // Check cache first
    if (this.cache.has(key) && this._isCacheValid(key)) {
      return this.cache.get(key);
    }
    
    const filePath = this._getFilePath(key);
    
    try {
      if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath, 'utf8');
        const parsedData = JSON.parse(data);
        
        // Update cache
        this.cache.set(key, parsedData);
        this.cacheTimes.set(key, Date.now());
        
        return parsedData;
      }
      return null;
    } catch (error) {
      console.error(`Error reading from ${key}:`, error);
      return null;
    }
  }
  
  /**
   * Write data to a key with batching for performance
   * @param {string} key - The key to write data to
   * @param {*} data - The data to store
   */
  write(key, data) {
    // For immediate writes, flush directly
    const filePath = this._getFilePath(key);
    
    try {
      // Update cache
      this.cache.set(key, data);
      this.cacheTimes.set(key, Date.now());
      
      // Write to file synchronously
      fs.writeFileSync(filePath, JSON.stringify(data, null, 0)); // No formatting for performance
      return true;
    } catch (error) {
      console.error(`Error writing to ${key}:`, error);
      return false;
    }
  }
  
  /**
   * Update data at a key using a function
   * @param {string} key - The key to update
   * @param {function} updater - Function that takes current data and returns new data
   */
  update(key, updater) {
    const currentData = this.read(key);
    const newData = updater(currentData);
    return this.write(key, newData);
  }
  
  /**
   * Delete data at a key
   * @param {string} key - The key to delete
   */
  delete(key) {
    const filePath = this._getFilePath(key);
    
    try {
      // Remove from cache
      this.cache.delete(key);
      this.cacheTimes.delete(key);
      
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
      }
      return false;
    } catch (error) {
      console.error(`Error deleting ${key}:`, error);
      return false;
    }
  }
  
  /**
   * List all keys in the database
   * @returns {string[]} Array of keys
   */
  listKeys() {
    const keys = [];
    
    const walkDir = (dir, prefix = '') => {
      try {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        
        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);
          const relativePath = prefix ? path.join(prefix, entry.name) : entry.name;
          
          if (entry.isDirectory()) {
            walkDir(fullPath, relativePath);
          } else if (entry.isFile() && entry.name.endsWith('.json')) {
            // Remove .json extension and normalize path separators
            const key = relativePath.slice(0, -5).replace(/\\/g, '/');
            keys.push(key);
          }
        }
      } catch (error) {
        console.error(`Error reading directory ${dir}:`, error);
      }
    };
    
    if (fs.existsSync(this.dbPath)) {
      walkDir(this.dbPath);
    }
    
    return keys;
  }
  
  /**
   * Clear all cache
   */
  clearCache() {
    this.cache.clear();
    this.cacheTimes.clear();
  }
  
  /**
   * Get database statistics
   */
  getStats() {
    const keys = this.listKeys();
    const cacheSize = this.cache.size;
    
    let totalSize = 0;
    keys.forEach(key => {
      const filePath = this._getFilePath(key);
      if (fs.existsSync(filePath)) {
        try {
          const stats = fs.statSync(filePath);
          totalSize += stats.size;
        } catch (error) {
          console.error(`Error getting stats for ${key}:`, error);
        }
      }
    });
    
    return {
      totalKeys: keys.length,
      cacheSize,
      totalSizeBytes: totalSize
    };
  }
  
  /**
   * Compact the database by removing unused files
   * @returns {number} Number of files removed
   */
  compact() {
    const keys = this.listKeys();
    let removedCount = 0;
    
    // Clear cache first
    this.clearCache();
    
    // Walk through all files and remove those not in keys
    const walkDir = (dir, prefix = '') => {
      try {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        
        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);
          const relativePath = prefix ? path.join(prefix, entry.name) : entry.name;
          
          if (entry.isDirectory()) {
            walkDir(fullPath, relativePath);
          } else if (entry.isFile() && entry.name.endsWith('.json')) {
            // Remove .json extension and normalize path separators
            const key = relativePath.slice(0, -5).replace(/\\/g, '/');
            
            // If key is not in our keys list, remove the file
            if (!keys.includes(key)) {
              try {
                fs.unlinkSync(fullPath);
                removedCount++;
              } catch (error) {
                console.error(`Error removing unused file ${fullPath}:`, error);
              }
            }
          }
        }
      } catch (error) {
        console.error(`Error during compaction in directory ${dir}:`, error);
      }
    };
    
    if (fs.existsSync(this.dbPath)) {
      walkDir(this.dbPath);
    }
    
    return removedCount;
  }
}

module.exports = JsonDatabaseEngine;