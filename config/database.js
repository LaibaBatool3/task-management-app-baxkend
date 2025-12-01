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
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      taskID INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      deadline DATE,
      status TEXT DEFAULT 'Pending' CHECK(status IN ('Pending', 'InProgress', 'Completed')),
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      Updated DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    CREATE TRIGGER IF NOT EXISTS update_tasks_timestamp 
    AFTER UPDATE ON tasks
    BEGIN
      UPDATE tasks SET Updated = CURRENT_TIMESTAMP WHERE taskID = NEW.taskID;
    END;
  `);

  const rowCount = db.prepare('SELECT COUNT(*) as count FROM tasks').get();
  if (rowCount.count === 0) {
    const insert = db.prepare(`
      INSERT INTO tasks (title, description, deadline, status) 
      VALUES (?, ?, ?, ?)
    `);
    
    insert.run('Complete Project', 'Finish the task management application', '2024-12-31', 'InProgress');
    insert.run('Learn React', 'Study React hooks and components', '2024-12-15', 'Pending');
    insert.run('Setup Database', 'Configure database', '2024-12-10', 'Completed');
    
    console.log('Sample tasks inserted');
  }

  console.log('SQLite database initialized successfully');
}

try {
  initializeDatabase();
} catch (error) {
  console.error('Error initializing database:', error);
  throw error;
}

module.exports = db;
