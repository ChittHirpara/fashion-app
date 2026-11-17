/**
 * Middleware to enforce admin role-based authorization
 */
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, session token required',
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Atelier administrator authorization required',
    });
  }

  next();
};

module.exports = { requireAdmin };
