const { query } = require('express-validator');

exports.dashboardValidator = [
  query('userId').optional().isInt({ min: 1 }).withMessage('userId must be a positive integer'),
];
