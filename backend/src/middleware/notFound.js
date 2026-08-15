const ApiError = require('../core/ApiError');

module.exports = function notFound(req, res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
};
