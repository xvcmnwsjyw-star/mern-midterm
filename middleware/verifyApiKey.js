const User = require("../models/User");
const { parseApiKey } = require("../utils/apiKey");

/**
 * Checks req.query.apiKey:
 *  1. It must exist
 *  2. It must match the expected format (mern-$userId$-$email$-$randomstring$)
 *  3. It must exactly match the CURRENT apiKey stored on that user
 *     (i.e. belongs to their most recent login)
 * On success it attaches the authenticated user to req.user.
 */
const verifyApiKey = async (req, res, next) => {
  try {
    const { apiKey } = req.query;

    if (!apiKey) {
      return res.status(401).json({ message: "apiKey là bắt buộc (query params)" });
    }

    const parsed = parseApiKey(apiKey);
    if (!parsed) {
      return res.status(401).json({ message: "apiKey không hợp lệ" });
    }

    const user = await User.findById(parsed.userId);

    if (!user || user.apiKey !== apiKey) {
      return res.status(401).json({ message: "apiKey không thể xác thực được" });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "apiKey không thể xác thực được" });
  }
};

module.exports = verifyApiKey;
