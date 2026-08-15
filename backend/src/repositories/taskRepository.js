const db = require('../database/connection');
const BaseRepository = require('../core/BaseRepository');

class TaskRepository extends BaseRepository {
  constructor() {
    super('tasks', ['status', 'priority', 'assigned_to'], ['title', 'description']);
  }

  /** Same as findAll, but attaches a lightweight assignee object to each task. */
  async findAllWithAssignee(options) {
    const result = await this.findAll(options);
    const assigneeIds = [...new Set(result.data.map((t) => t.assigned_to).filter(Boolean))];

    let usersById = {};
    if (assigneeIds.length) {
      const { rows } = await db.query('SELECT id, name, email FROM users WHERE id = ANY($1::int[])', [assigneeIds]);
      usersById = Object.fromEntries(rows.map((u) => [u.id, u]));
    }

    result.data = result.data.map((task) => ({
      ...task,
      assignee: task.assigned_to ? usersById[task.assigned_to] || null : null,
    }));
    return result;
  }

  /**
   * Returns the counts the spec's dashboard needs: total, pending, in
   * progress, completed, overdue, plus optionally how many open tasks are
   * assigned to a given user ("assigned to current user"). There's no
   * authentication layer in this app, so the frontend simulates "current
   * user" with a user picker and passes that id here as userId.
   */
  async getStats(userId) {
    const [byStatusRes, byPriorityRes, overdueRes, totalRes, unassignedRes, assignedToUserRes] = await Promise.all([
      db.query('SELECT status, COUNT(*)::int as count FROM tasks GROUP BY status'),
      db.query('SELECT priority, COUNT(*)::int as count FROM tasks GROUP BY priority'),
      db.query(
        `SELECT COUNT(*)::int as count FROM tasks WHERE due_date IS NOT NULL AND due_date < CURRENT_DATE AND status != 'completed'`
      ),
      db.query('SELECT COUNT(*)::int as count FROM tasks'),
      db.query('SELECT COUNT(*)::int as count FROM tasks WHERE assigned_to IS NULL'),
      userId
        ? db.query(`SELECT COUNT(*)::int as count FROM tasks WHERE assigned_to = $1 AND status != 'completed'`, [userId])
        : Promise.resolve({ rows: [{ count: 0 }] }),
    ]);

    const byStatus = Object.fromEntries(byStatusRes.rows.map((r) => [r.status, r.count]));

    return {
      total: totalRes.rows[0].count,
      pending: byStatus.pending || 0,
      inProgress: byStatus.in_progress || 0,
      completed: byStatus.completed || 0,
      blocked: byStatus.blocked || 0,
      unassigned: unassignedRes.rows[0].count,
      overdue: overdueRes.rows[0].count,
      assignedToCurrentUser: assignedToUserRes.rows[0].count,
      byStatus: byStatusRes.rows,
      byPriority: byPriorityRes.rows,
    };
  }

  async recent(limit = 5) {
    const { rows } = await db.query('SELECT * FROM tasks ORDER BY created_at DESC LIMIT $1', [limit]);
    return rows;
  }

  async tasksPerAssignee() {
    const { rows } = await db.query(`
      SELECT u.id as user_id, u.name, COUNT(t.id)::int as task_count
      FROM users u
      LEFT JOIN tasks t ON t.assigned_to = u.id AND t.status != 'completed'
      GROUP BY u.id
      ORDER BY task_count DESC
    `);
    return rows;
  }
}

module.exports = new TaskRepository();
