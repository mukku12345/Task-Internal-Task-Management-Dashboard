const db = require('../database/connection');

/**
 * Generic async CRUD + filtering + pagination + search repository over a
 * single PostgreSQL table. Extend this for any new resource in this app or
 * future internal apps to get list/find/create/update/delete for free:
 *
 *   class WidgetRepository extends BaseRepository {
 *     constructor() {
 *       super('widgets', ['status'], ['name', 'description']);
 *     }
 *   }
 *
 * - tableName: the SQL table to operate on
 * - allowedFilters: whitelist of exact-match filterable columns (query params)
 * - searchableFields: columns included in a free-text `search` ILIKE query
 *
 * Filter/sort column names always come from a developer-defined whitelist,
 * never interpolated directly from user input. Values are always passed as
 * parameterized $1, $2... placeholders, so this stays safe against SQL
 * injection.
 */
class BaseRepository {
  constructor(tableName, allowedFilters = [], searchableFields = []) {
    this.table = tableName;
    this.allowedFilters = allowedFilters;
    this.searchableFields = searchableFields;
  }

  async findAll({ filters = {}, search, page = 1, limit = 20, sortBy = 'id', sortOrder = 'DESC' } = {}) {
    const { where, params } = this._buildWhere(filters, search);
    const offset = (page - 1) * limit;

    const countResult = await db.query(`SELECT COUNT(*)::int as count FROM ${this.table} ${where}`, params);
    const total = countResult.rows[0].count;

    const safeSortBy = this._safeColumn(sortBy);
    const safeSortOrder = String(sortOrder).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const limitParamIdx = params.length + 1;
    const offsetParamIdx = params.length + 2;
    const { rows } = await db.query(
      `SELECT * FROM ${this.table} ${where} ORDER BY ${safeSortBy} ${safeSortOrder} LIMIT $${limitParamIdx} OFFSET $${offsetParamIdx}`,
      [...params, limit, offset]
    );

    return {
      data: rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.max(Math.ceil(total / limit), 1),
      },
    };
  }

  async findById(id) {
    const { rows } = await db.query(`SELECT * FROM ${this.table} WHERE id = $1`, [id]);
    return rows[0] || null;
  }

  async create(data) {
    const keys = Object.keys(data);
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
    const { rows } = await db.query(
      `INSERT INTO ${this.table} (${keys.join(', ')}) VALUES (${placeholders}) RETURNING *`,
      Object.values(data)
    );
    return rows[0];
  }

  async update(id, data) {
    const keys = Object.keys(data);
    if (!keys.length) return this.findById(id);
    const setClause = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');
    const idParamIdx = keys.length + 1;
    const { rows } = await db.query(
      `UPDATE ${this.table} SET ${setClause} WHERE id = $${idParamIdx} RETURNING *`,
      [...Object.values(data), id]
    );
    return rows[0] || null;
  }

  async delete(id) {
    const { rowCount } = await db.query(`DELETE FROM ${this.table} WHERE id = $1`, [id]);
    return rowCount > 0;
  }

  async count(filters = {}) {
    const { where, params } = this._buildWhere(filters);
    const { rows } = await db.query(`SELECT COUNT(*)::int as count FROM ${this.table} ${where}`, params);
    return rows[0].count;
  }

  _safeColumn(col) {
    const allowed = new Set([...this.allowedFilters, ...this.searchableFields, 'id', 'created_at', 'updated_at']);
    return allowed.has(col) ? col : 'id';
  }

  _buildWhere(filters = {}, search) {
    const clauses = [];
    const params = [];

    for (const key of this.allowedFilters) {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        params.push(filters[key]);
        clauses.push(`${key} = $${params.length}`);
      }
    }

    if (search && this.searchableFields.length) {
      params.push(`%${search}%`);
      const idx = params.length;
      const searchClauses = this.searchableFields.map((f) => `${f} ILIKE $${idx}`);
      clauses.push(`(${searchClauses.join(' OR ')})`);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    return { where, params };
  }
}

module.exports = BaseRepository;
