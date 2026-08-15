const asyncHandler = require('../core/asyncHandler');
const ApiResponse = require('../core/ApiResponse');
const ApiError = require('../core/ApiError');
const commentRepository = require('../repositories/commentRepository');
const taskRepository = require('../repositories/taskRepository');
const userRepository = require('../repositories/userRepository');

// GET /api/tasks/:id/comments
exports.listByTask = asyncHandler(async (req, res) => {
  const task = await taskRepository.findById(req.params.id);
  if (!task) throw ApiError.notFound(`Task with id ${req.params.id} not found`);

  const { page, limit } = req.pagination;
  const result = await commentRepository.findByTask(req.params.id, { page, limit });

  return ApiResponse.success(res, {
    message: 'Comments retrieved successfully',
    data: result.data,
    meta: { pagination: result.pagination },
  });
});

// POST /api/tasks/:id/comments
exports.addComment = asyncHandler(async (req, res) => {
  const task = await taskRepository.findById(req.params.id);
  if (!task) throw ApiError.notFound(`Task with id ${req.params.id} not found`);

  const user = await userRepository.findById(req.body.user_id);
  if (!user) throw ApiError.badRequest(`user_id ${req.body.user_id} does not exist`);

  const comment = await commentRepository.create({
    task_id: req.params.id,
    user_id: req.body.user_id,
    comment: req.body.comment,
  });

  return ApiResponse.success(res, {
    statusCode: 201,
    message: 'Comment added successfully',
    data: { ...comment, author_name: user.name, author_email: user.email },
  });
});

// DELETE /api/comments/:id
exports.deleteComment = asyncHandler(async (req, res) => {
  const existing = await commentRepository.findById(req.params.id);
  if (!existing) throw ApiError.notFound(`Comment with id ${req.params.id} not found`);

  await commentRepository.delete(req.params.id);
  return ApiResponse.success(res, { message: 'Comment deleted successfully', data: { id: Number(req.params.id) } });
});
