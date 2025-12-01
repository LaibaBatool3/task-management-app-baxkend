const db = require('../config/database');

// Get all tasks
const getAllTasks = async (req, res) => {
  try {
    const tasks = db.prepare('SELECT * FROM tasks ORDER BY createdAt DESC').all();
    res.json({
      success: true,
      data: tasks
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching tasks',
      error: error.message
    });
  }
};

// Get single task by ID
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const task = db.prepare('SELECT * FROM tasks WHERE taskID = ?').get(id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }
    
    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    console.error('Error fetching task:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching task',
      error: error.message
    });
  }
};

// Create new task
const createTask = async (req, res) => {
  try {
    const { title, description, deadline, status } = req.body;
    
    // Validation
    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title and description are required'
      });
    }
    
    const defaultStatus = status || 'Pending';
    const currentDate = new Date().toISOString();
    
    const insert = db.prepare(`
      INSERT INTO tasks (title, description, deadline, status, createdAt, Updated) 
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    const result = insert.run(
      title, 
      description, 
      deadline || null, 
      defaultStatus, 
      currentDate, 
      currentDate
    );
    
    // Get the created task
    const newTask = db.prepare('SELECT * FROM tasks WHERE taskID = ?').get(result.lastInsertRowid);
    
    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: newTask
    });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating task',
      error: error.message
    });
  }
};

// Update task
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, deadline, status } = req.body;
    
    // Check if task exists
    const existingTask = db.prepare('SELECT * FROM tasks WHERE taskID = ?').get(id);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }
    
    // Build update query dynamically
    const updates = [];
    const values = [];
    
    if (title !== undefined) {
      updates.push('title = ?');
      values.push(title);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (deadline !== undefined) {
      updates.push('deadline = ?');
      values.push(deadline);
    }
    if (status !== undefined) {
      if (!['Pending', 'InProgress', 'Completed'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Status must be one of: Pending, InProgress, Completed'
        });
      }
      updates.push('status = ?');
      values.push(status);
    }
    
    // Always update the Updated timestamp (trigger will handle this, but we can set it explicitly)
    updates.push('Updated = ?');
    values.push(new Date().toISOString());
    values.push(id);
    
    const query = `UPDATE tasks SET ${updates.join(', ')} WHERE taskID = ?`;
    const updateStmt = db.prepare(query);
    updateStmt.run(...values);
    
    // Fetch updated task
    const updatedTask = db.prepare('SELECT * FROM tasks WHERE taskID = ?').get(id);
    
    res.json({
      success: true,
      message: 'Task updated successfully',
      data: updatedTask
    });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating task',
      error: error.message
    });
  }
};

// Delete task
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if task exists
    const existingTask = db.prepare('SELECT * FROM tasks WHERE taskID = ?').get(id);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }
    
    db.prepare('DELETE FROM tasks WHERE taskID = ?').run(id);
    
    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting task',
      error: error.message
    });
  }
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};
