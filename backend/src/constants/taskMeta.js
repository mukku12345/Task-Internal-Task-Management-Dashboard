/**
 * Single source of truth for task STATUS and PRIORITY values on the backend.
 * Imported by validators (and anywhere else that needs the allowed list)
 * instead of each file hardcoding its own copy.
 *
 * To add/rename/remove a status or priority in the future, edit this file
 * plus the CHECK constraint in src/database/schema.sql, and update
 * frontend/src/constants/taskMeta.js to match.
 */

const STATUSES   = ['pending', 'in_progress', 'completed', 'blocked'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const ROLES      = ['admin', 'manager', 'member'];

module.exports = { STATUSES, PRIORITIES, ROLES };
