const { body, param, query } = require('express-validator');
const { STATUSES, PRIORITIES } = require('../constants/taskMeta');

exports.STATUSES = STATUSES;
exports.PRIORITIES = PRIORITIES;

exports.listTasksValidator = [
  query('status').optional().isIn(STATUSES).withMessage(`status must be one of: ${STATUSES.join(', ')}`),
  query('priority').optional().isIn(PRIORITIES).withMessage(`priority must be one of: ${PRIORITIES.join(', ')}`),
  query('assignee').optional().isInt({ min: 1 }).withMessage('assignee must be a positive integer'),
  query('search').optional().isString().trim().isLength({ max: 100 }),
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 200 }).withMessage('limit must be between 1 and 200'),
  query('sortBy').optional().isIn(['id', 'title', 'due_date', 'created_at', 'updated_at', 'status', 'priority']),
  query('sortOrder').optional().isIn(['asc', 'desc', 'ASC', 'DESC']),
];

exports.taskIdValidator = [param('id').isInt({ min: 1 }).withMessage('id must be a positive integer')];

exports.createTaskValidator = [
  body('title').trim().notEmpty().withMessage('title is required').isLength({ max: 200 }).withMessage('title must be 200 characters or fewer'),
  body('description').optional({ nullable: true }).isString().isLength({ max: 5000 }),
  body('status').optional().isIn(STATUSES).withMessage(`status must be one of: ${STATUSES.join(', ')}`),
  body('priority').optional().isIn(PRIORITIES).withMessage(`priority must be one of: ${PRIORITIES.join(', ')}`),
  body('assigned_to').optional({ nullable: true }).isInt({ min: 1 }).withMessage('assigned_to must be a valid user id'),
  body('due_date').optional({ nullable: true }).isISO8601().withMessage('due_date must be a valid date (YYYY-MM-DD)'),
];

exports.updateTaskValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('title').optional().trim().notEmpty().withMessage('title cannot be empty').isLength({ max: 200 }),
  body('description').optional({ nullable: true }).isString().isLength({ max: 5000 }),
  body('status').optional().isIn(STATUSES).withMessage(`status must be one of: ${STATUSES.join(', ')}`),
  body('priority').optional().isIn(PRIORITIES).withMessage(`priority must be one of: ${PRIORITIES.join(', ')}`),
  body('assigned_to').optional({ nullable: true }).isInt({ min: 1 }).withMessage('assigned_to must be a valid user id'),
  body('due_date').optional({ nullable: true }).isISO8601().withMessage('due_date must be a valid date (YYYY-MM-DD)'),
];
