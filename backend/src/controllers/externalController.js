const asyncHandler = require('../core/asyncHandler');
const ApiResponse = require('../core/ApiResponse');
const { fetchExternalUsers } = require('../services/externalDirectoryService');

// GET /api/external/users
exports.listExternalUsers = asyncHandler(async (req, res) => {
  const users = await fetchExternalUsers();
  return ApiResponse.success(res, {
    message: 'External directory users retrieved successfully',
    data: users,
  });
});
