const asyncHandler = require('../core/asyncHandler');
const ApiResponse = require('../core/ApiResponse');
const taskRepository = require('../repositories/taskRepository');
const userRepository = require('../repositories/userRepository');

// GET /api/dashboard?userId=3
// userId is optional and simulates "current user" since there's no auth layer.
exports.getDashboard = asyncHandler(async (req, res) => {
  const userId = req.query.userId ? Number(req.query.userId) : undefined;

  const [stats, recentTasks, tasksPerAssignee, totalUsers] = await Promise.all([
    taskRepository.getStats(userId),
    taskRepository.recent(5),
    taskRepository.tasksPerAssignee(),
    userRepository.count(),
  ]);

  return ApiResponse.success(res, {
    message: 'Dashboard data retrieved successfully',
    data: {
      totals: {
        totalTasks: stats.total,
        pendingTasks: stats.pending,
        inProgressTasks: stats.inProgress,
        completedTasks: stats.completed,
        blockedTasks: stats.blocked,
        overdueTasks: stats.overdue,
        unassignedTasks: stats.unassigned,
        assignedToCurrentUser: stats.assignedToCurrentUser,
        totalUsers,
      },
      tasksByStatus: stats.byStatus,
      tasksByPriority: stats.byPriority,
      tasksPerAssignee,
      recentTasks,
    },
  });
});
