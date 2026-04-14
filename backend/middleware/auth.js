const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  // 1. Get the token from the header
  const token = req.header('Authorization');

  if (!token) {
    return res.status(401).json({ error: 'No token, authorization denied' });
  }

  try {
    // 2. Verify token (Format is usually "Bearer <token>")
    const decoded = jwt.verify(token.split(" ")[1], process.env.JWT_SECRET);
    
    // 3. Add the user payload to the request object
    req.user = decoded;
    next(); // Move on to the actual route
  } catch (error) {
    res.status(401).json({ error: 'Token is not valid' });
  }
};

module.exports = protect;