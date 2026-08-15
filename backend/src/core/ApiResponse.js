/**
 * Standard success envelope so every endpoint in every app returns
 * the same { success, message, data, meta } shape.
 */
class ApiResponse {
  static success(res, { statusCode = 200, message = 'Success', data = null, meta = null } = {}) {
    const body = { success: true, message, data };
    if (meta) body.meta = meta;
    return res.status(statusCode).json(body);
  }
}

module.exports = ApiResponse;
