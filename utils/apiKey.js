const crypto = require("crypto");

/**
 * apiKey format:  mern-$userId$-$email$-$randomstring$
 * Example:
 * mern-$507f1f77bcf86cd799439011$-$nguyena@gmail.com$-$9bb4d-3b7d-4ad-9bdd-2d7dcb6d$
 *
 * The randomstring segment is what makes the key "unique per login" --
 * every time a user logs in, a fresh randomstring (and therefore a fresh
 * apiKey) is generated and saved as the user's ONLY valid apiKey.
 */

const buildApiKey = (userId, email) => {
  const randomString = crypto.randomUUID(); // e.g. 9bb4d3b7-4ad9-bdd2-d7dc-b6d1234abcd
  return `mern-$${userId}$-$${email}$-$${randomString}$`;
};

const API_KEY_REGEX = /^mern-\$(.+)\$-\$(.+)\$-\$(.+)\$$/;

const parseApiKey = (apiKey) => {
  if (!apiKey || typeof apiKey !== "string") return null;
  const match = apiKey.match(API_KEY_REGEX);
  if (!match) return null;
  const [, userId, email, randomString] = match;
  return { userId, email, randomString };
};

module.exports = { buildApiKey, parseApiKey };
