const { body, param } = require('express-validator');

exports.createCommentValidator = [
  param('id').isInt({ min: 1 }).withMessage('task id must be a positive integer'),
  body('user_id').isInt({ min: 1 }).withMessage('user_id is required and must be a positive integer'),
  body('comment').trim().notEmpty().withMessage('comment is required').isLength({ max: 2000 }).withMessage('comment must be 2000 characters or fewer'),
];

exports.commentIdValidator = [param('id').isInt({ min: 1 }).withMessage('id must be a positive integer')];
