const express = require('express');
const router = express.Router();

const taskController = require('../controllers/taskController');
const commentController = require('../controllers/commentController');
const pagination = require('../middleware/pagination');
const validate = require('../middleware/validate');
const {
  createTaskValidator,
  updateTaskValidator,
  taskIdValidator,
  listTasksValidator,
} = require('../validators/taskValidators');
const { createCommentValidator } = require('../validators/commentValidators');

router.get('/', listTasksValidator, validate, pagination, taskController.listTasks);
router.get('/:id', taskIdValidator, validate, taskController.getTask);
router.post('/', createTaskValidator, validate, taskController.createTask);
router.put('/:id', updateTaskValidator, validate, taskController.updateTask);
router.delete('/:id', taskIdValidator, validate, taskController.deleteTask);

// Nested comment routes for a task
router.get('/:id/comments', taskIdValidator, validate, pagination, commentController.listByTask);
router.post('/:id/comments', createCommentValidator, validate, commentController.addComment);

module.exports = router;
