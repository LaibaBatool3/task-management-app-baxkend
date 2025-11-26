const db = require('../config/database');
const getAllTasks = async (req, res) => {
  try {
    const [tasks] = await db.query('SELECT * FROM tasks ORDER BY createdAt DESC');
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
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const [tasks] = await db.query('SELECT * FROM tasks WHERE taskID = ?', [id]);
    
    if (tasks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }
    
    res.json({
      success: true,
      data: tasks[0]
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
const createTask = async (req, res) => {
  try {
    const { title, description, deadline, status } = req.body;
        if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title and description are required'
      });
    }
  
    const defaultStatus = status || 'Pending';
    const currentDate = new Date();
    
    const [result] = await db.query(
      'INSERT INTO tasks (title, description, deadline, status, createdAt, Updated) VALUES (?, ?, ?, ?, ?, ?)',
      [title, description, deadline || null, defaultStatus, currentDate, currentDate]
    );
    
    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: {
        taskID: result.insertId,
        title,
        description,
        deadline,
        status: defaultStatus,
        createdAt: currentDate,
        Updated: currentDate
      }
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
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, deadline, status } = req.body;
    
    const [existingTasks] = await db.query('SELECT * FROM tasks WHERE taskID = ?', [id]);
    if (existingTasks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }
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
        updates.push('Updated = ?');
    values.push(new Date());
    values.push(id);
    
    const query = `UPDATE tasks SET ${updates.join(', ')} WHERE taskID = ?`;
    
    await db.query(query, values);
        const [updatedTasks] = await db.query('SELECT * FROM tasks WHERE taskID = ?', [id]);
    
    res.json({
      success: true,
      message: 'Task updated successfully',
      data: updatedTasks[0]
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

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
        const [existingTasks] = await db.query('SELECT * FROM tasks WHERE taskID = ?', [id]);
    if (existingTasks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }
    await db.query('DELETE FROM tasks WHERE taskID = ?', [id]);
    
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

