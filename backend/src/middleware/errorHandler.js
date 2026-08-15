const ApiError = require('../core/ApiError');

/**
 * Centralized error handler. Any error thrown or passed to next() anywhere
 * in the app ends up here with a consistent JSON shape and status code.
 * Reuse this unchanged in future apps.
 */
module.exports = function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  let error = err;

  if (!(error instanceof ApiError)) {
    const msg = error.message || '';
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE' || /UNIQUE constraint failed/.test(msg)) {
      error = ApiError.conflict('A resource with those unique fields already exists');
    } else if (error.code === 'SQLITE_CONSTRAINT_FOREIGNKEY' || /FOREIGN KEY constraint failed/.test(msg)) {
      error = ApiError.badRequest('Referenced resource does not exist');
    } else if (error.code === 'SQLITE_CONSTRAINT_CHECK' || /CHECK constraint failed/.test(msg)) {
      error = ApiError.badRequest('One or more field values are not allowed');
    } else {
      error = ApiError.internal(
        process.env.NODE_ENV === 'production' ? 'Internal server error' : msg || 'Internal server error'
      );
    }
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message,
    errors: error.errors && error.errors.length ? error.errors : undefined,
  });
};
