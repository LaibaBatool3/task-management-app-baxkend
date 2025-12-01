const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '..', 'database', 'tasks.db');
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}
const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

function initializeDatabase() {
  // Create users table (simplified)
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    );
  `);

  // Check if tasks table exists and if it has user_id column
  const tableInfo = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='tasks'").get();
  
  if (tableInfo) {
    // Table exists, check if it has user_id column
    const columns = db.prepare("PRAGMA table_info(tasks)").all();
    const hasUserId = columns.some(col => col.name === 'user_id');
    
    if (!hasUserId) {
      // Migrate: Add user_id column and delete old tasks
      console.log('Migrating database: Adding user_id to tasks table...');
      db.exec(`DELETE FROM tasks;`);
      db.exec(`ALTER TABLE tasks ADD COLUMN user_id INTEGER NOT NULL DEFAULT 0;`);
      db.exec(`CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);`);
    }
  } else {
    // Create tasks table with user_id
    db.exec(`
      CREATE TABLE tasks (
        taskID INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        deadline DATE,
        status TEXT DEFAULT 'Pending' CHECK(status IN ('Pending', 'InProgress', 'Completed')),
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        Updated DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    
    // Create index for faster queries
    db.exec(`CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);`);
  }

  db.exec(`
    CREATE TRIGGER IF NOT EXISTS update_tasks_timestamp 
    AFTER UPDATE ON tasks
    BEGIN
      UPDATE tasks SET Updated = CURRENT_TIMESTAMP WHERE taskID = NEW.taskID;
    END;
  `);

  console.log('SQLite database initialized successfully');
}

try {
  initializeDatabase();
} catch (error) {
  console.error('Error initializing database:', error);
  throw error;
}

module.exports = db;
