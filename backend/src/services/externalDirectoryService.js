/**
 * Reusable service for talking to a third-party API. Kept separate from
 * controllers/repositories so the same pattern (timeout + typed errors) can
 * be copied for any other external integration in a future app.
 *
 * Uses JSONPlaceholder (https://jsonplaceholder.typicode.com) as a free,
 * no-API-key public directory to demonstrate the integration end to end.
 * Swap BASE_URL / the mapping function for a real internal directory or
 * HR system without touching the controller or route.
 *
 * API-key handling pattern: the key (EXTERNAL_DIRECTORY_API_KEY) lives only
 * in the backend's .env file and is read here via process.env. It is
 * attached to the outgoing request as a header and is never sent to, or
 * visible from, the frontend — the browser only ever calls our own
 * `/api/external/users` endpoint and receives back the already-fetched,
 * already-shaped data. JSONPlaceholder itself doesn't require a key, so
 * this is a no-op today, but any real third-party API that does need one
 * can be swapped in here without changing the controller, route, or a
 * single line of frontend code.
 */
const ApiError = require('../core/ApiError');

const BASE_URL = process.env.EXTERNAL_DIRECTORY_API_URL;
const TIMEOUT_MS = 5000;
const API_KEY = process.env.EXTERNAL_DIRECTORY_API_KEY || null;

function mapExternalUser(u) {
  return {
    externalId: u.id,
    name: u.name,
    email: u.email,
    company: u.company?.name || null,
    phone: u.phone || null,
    website: u.website || null,
  };
}

exports.fetchExternalUsers = async function fetchExternalUsers() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let res;
  try {
    res = await fetch(`${BASE_URL}/users`, {
      signal: controller.signal,
      headers: API_KEY ? { Authorization: `Bearer ${API_KEY}` } : undefined,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw ApiError.internal('External directory request timed out. Please try again.');
    }
    throw ApiError.internal('Could not reach the external directory service.');
  } finally {
    clearTimeout(timeout);
  }

  // Basic rate-limit awareness: surface a clear error instead of a generic 500
  if (res.status === 429) {
    throw ApiError.internal('External directory is rate-limiting requests. Please try again shortly.');
  }
  if (!res.ok) {
    throw ApiError.internal(`External directory responded with status ${res.status}.`);
  }

  const data = await res.json();
  if (!Array.isArray(data)) {
    throw ApiError.internal('External directory returned an unexpected response shape.');
  }

  return data.map(mapExternalUser);
};
