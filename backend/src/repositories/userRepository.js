const db = require('../database/connection');
const BaseRepository = require('../core/BaseRepository');

class UserRepository extends BaseRepository {
  constructor() {
    super('users', ['role'], ['name', 'email']);
  }

  async findByEmail(email) {
    const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    return rows[0] || null;
  }
}

module.exports = new UserRepository();
