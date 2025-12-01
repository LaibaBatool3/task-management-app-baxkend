const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');

// All task routes (user_id required in request body or query)
router.get('/', taskController.getAllTasks);
router.get('/:id', taskController.getTaskById);
router.post('/', taskController.createTask);
router.put('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;

