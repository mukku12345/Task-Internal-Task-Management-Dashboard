const asyncHandler = require('../core/asyncHandler');
const ApiResponse = require('../core/ApiResponse');
const ApiError = require('../core/ApiError');
const userRepository = require('../repositories/userRepository');

// GET /api/users?role=&search=&page=&limit=
exports.listUsers = asyncHandler(async (req, res) => {
  const { role, search } = req.query;
  const { page, limit } = req.pagination;

  const result = await userRepository.findAll({ filters: { role }, search, page, limit });

  return ApiResponse.success(res, {
    message: 'Users retrieved successfully',
    data: result.data,
    meta: { pagination: result.pagination },
  });
});

// GET /api/users/:id
exports.getUser = asyncHandler(async (req, res) => {
  const user = await userRepository.findById(req.params.id);
  if (!user) throw ApiError.notFound(`User with id ${req.params.id} not found`);
  return ApiResponse.success(res, { message: 'User retrieved successfully', data: user });
});

// POST /api/users
exports.createUser = asyncHandler(async (req, res) => {
  const { name, email, role = 'member' } = req.body;

  const existing = await userRepository.findByEmail(email);
  if (existing) throw ApiError.conflict(`A user with email ${email} already exists`);

  const user = await userRepository.create({ name, email, role });
  return ApiResponse.success(res, { statusCode: 201, message: 'User created successfully', data: user });
});

// PUT /api/users/:id
exports.updateUser = asyncHandler(async (req, res) => {
  const existing = await userRepository.findById(req.params.id);
  if (!existing) throw ApiError.notFound(`User with id ${req.params.id} not found`);

  if (req.body.email) {
    const emailOwner = await userRepository.findByEmail(req.body.email);
    if (emailOwner && emailOwner.id !== Number(req.params.id)) {
      throw ApiError.conflict(`A user with email ${req.body.email} already exists`);
    }
  }

  const allowedFields = ['name', 'email', 'role'];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  if (!Object.keys(updates).length) {
    throw ApiError.badRequest('No updatable fields provided');
  }

  const user = await userRepository.update(req.params.id, updates);
  return ApiResponse.success(res, { message: 'User updated successfully', data: user });
});

// DELETE /api/users/:id
exports.deleteUser = asyncHandler(async (req, res) => {
  const existing = await userRepository.findById(req.params.id);
  if (!existing) throw ApiError.notFound(`User with id ${req.params.id} not found`);

  await userRepository.delete(req.params.id);
  return ApiResponse.success(res, { message: 'User deleted successfully', data: { id: Number(req.params.id) } });
});
