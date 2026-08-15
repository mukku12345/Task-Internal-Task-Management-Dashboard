const { validationResult } = require('express-validator');
const ApiError = require('../core/ApiError');

/**
 * Runs after express-validator chains. Collects any validation failures
 * into a single 400 ApiError with field-level detail.
 */
module.exports = function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map((e) => ({ field: e.path, message: e.msg }));
    return next(ApiError.badRequest('Validation failed', details));
  }
  next();
};
