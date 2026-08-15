const { body, param, query } = require('express-validator');
const { ROLES } = require('../constants/taskMeta');
exports.ROLES = ROLES;

exports.listUsersValidator = [
  query('role').optional().isIn(ROLES).withMessage(`role must be one of: ${ROLES.join(', ')}`),
  query('search').optional().isString().trim().isLength({ max: 100 }),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];

exports.userIdValidator = [param('id').isInt({ min: 1 }).withMessage('id must be a positive integer')];

exports.createUserValidator = [
  body('name').trim().notEmpty().withMessage('name is required').isLength({ max: 120 }),
  body('email').trim().notEmpty().withMessage('email is required').isEmail().withMessage('email must be valid').normalizeEmail(),
  body('role').optional().isIn(ROLES).withMessage(`role must be one of: ${ROLES.join(', ')}`),
];

exports.updateUserValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('name').optional().trim().notEmpty().isLength({ max: 120 }),
  body('email').optional().trim().isEmail().withMessage('email must be valid').normalizeEmail(),
  body('role').optional().isIn(ROLES).withMessage(`role must be one of: ${ROLES.join(', ')}`),
];
