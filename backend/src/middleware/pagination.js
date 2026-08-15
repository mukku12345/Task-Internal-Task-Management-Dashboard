/**
 * Parses ?page & ?limit query params into req.pagination with sane
 * defaults and an upper bound, so a single client can't request
 * unbounded result sets.
 */
module.exports = function pagination(req, res, next) {
  let page = parseInt(req.query.page, 10);
  let limit = parseInt(req.query.limit, 10);

  page = Number.isInteger(page) && page > 0 ? page : 1;
  limit = Number.isInteger(limit) && limit > 0 ? limit : 20;
  if (limit > 100) limit = 100;

  req.pagination = { page, limit };
  next();
};
