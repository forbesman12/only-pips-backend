export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied: Admins only' });
  }
  next();
};

export const traderOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'trader') {
    return res.status(403).json({ message: 'Access denied: Traders only' });
  }
  next();
};

export const userOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'user') {
    return res.status(403).json({ message: 'Access denied: user only' });
  }
  next();
};
