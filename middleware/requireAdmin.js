module.exports = function requireAdmin(req, res, next) {
  const adminKey = process.env.ADMIN_KEY;
  const suppliedKey = req.get("x-admin-key");

  if (!adminKey || !suppliedKey || suppliedKey !== adminKey) {
    return res.status(401).json({ message: "Unauthorized. A valid x-admin-key is required." });
  }

  next();
};
