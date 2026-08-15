const db = require('../database/connection');
const BaseRepository = require('../core/BaseRepository');

class CommentRepository extends BaseRepository {
  constructor() {
    super('comments', ['task_id', 'user_id'], ['comment']);
  }

  async findByTask(taskId, { page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;
    const countRes = await db.query('SELECT COUNT(*)::int as count FROM comments WHERE task_id = $1', [taskId]);
    const total = countRes.rows[0].count;

    const { rows } = await db.query(
      `SELECT c.*, u.name as author_name, u.email as author_email
       FROM comments c
       JOIN users u ON u.id = c.user_id
       WHERE c.task_id = $1
       ORDER BY c.created_at DESC
       LIMIT $2 OFFSET $3`,
      [taskId, limit, offset]
    );

    return {
      data: rows,
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.max(Math.ceil(total / limit), 1) },
    };
  }
}

module.exports = new CommentRepository();
