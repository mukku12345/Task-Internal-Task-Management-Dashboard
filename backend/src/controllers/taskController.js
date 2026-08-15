const asyncHandler = require('../core/asyncHandler');
const ApiResponse = require('../core/ApiResponse');
const ApiError = require('../core/ApiError');
const taskRepository = require('../repositories/taskRepository');
const userRepository = require('../repositories/userRepository');

// GET /api/tasks?status=&priority=&assignee=&search=&page=&limit=&sortBy=&sortOrder=
exports.listTasks = asyncHandler(async (req, res) => {
  const { status, priority, assignee, search, sortBy, sortOrder } = req.query;
  const { page, limit } = req.pagination;

  const result = await taskRepository.findAllWithAssignee({
    filters: { status, priority, assigned_to: assignee },
    search,
    page,
    limit,
    sortBy,
    sortOrder,
  });

  return ApiResponse.success(res, {
    message: 'Tasks retrieved successfully',
    data: result.data,
    meta: { pagination: result.pagination },
  });
});

// GET /api/tasks/:id
exports.getTask = asyncHandler(async (req, res) => {
  const task = await taskRepository.findById(req.params.id);
  if (!task) throw ApiError.notFound(`Task with id ${req.params.id} not found`);

  const assignee = task.assigned_to ? await userRepository.findById(task.assigned_to) : null;
  return ApiResponse.success(res, { message: 'Task retrieved successfully', data: { ...task, assignee } });
});

// POST /api/tasks
exports.createTask = asyncHandler(async (req, res) => {
  const { title, description = null, status = 'pending', priority = 'medium', assigned_to = null, due_date = null } = req.body;

  if (assigned_to) {
    const user = await userRepository.findById(assigned_to);
    if (!user) throw ApiError.badRequest(`assigned_to user ${assigned_to} does not exist`);
  }

  const task = await taskRepository.create({ title, description, status, priority, assigned_to, due_date });
  return ApiResponse.success(res, { statusCode: 201, message: 'Task created successfully', data: task });
});

// PUT /api/tasks/:id
exports.updateTask = asyncHandler(async (req, res) => {
  const existing = await taskRepository.findById(req.params.id);
  if (!existing) throw ApiError.notFound(`Task with id ${req.params.id} not found`);

  if (req.body.assigned_to) {
    const user = await userRepository.findById(req.body.assigned_to);
    if (!user) throw ApiError.badRequest(`assigned_to user ${req.body.assigned_to} does not exist`);
  }

  const allowedFields = ['title', 'description', 'status', 'priority', 'assigned_to', 'due_date'];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  if (!Object.keys(updates).length) {
    throw ApiError.badRequest('No updatable fields provided');
  }

  const task = await taskRepository.update(req.params.id, updates);
  return ApiResponse.success(res, { message: 'Task updated successfully', data: task });
});

// DELETE /api/tasks/:id
exports.deleteTask = asyncHandler(async (req, res) => {
  const existing = await taskRepository.findById(req.params.id);
  if (!existing) throw ApiError.notFound(`Task with id ${req.params.id} not found`);

  await taskRepository.delete(req.params.id);
  return ApiResponse.success(res, { message: 'Task deleted successfully', data: { id: Number(req.params.id) } });
});
