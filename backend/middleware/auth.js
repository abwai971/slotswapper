const jwt = require('jsonwebtoken');

module.exports = function auth(req, res, next) {
  const auth = req.headers.authorization || '';
  const [type, token] = auth.split(' ');
  if (type !== 'Bearer' || !token) return res.status(401).json({ error: 'Missing/invalid token' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'change_this_in_prod');
    req.user = payload; // { id, email }
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};
