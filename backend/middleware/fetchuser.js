const jwt = require('jsonwebtoken');

const fetchuser = (req, res, next) => {
  // 1. Extract the token from the HTTP headers
  const token = req.header('auth-token');

  // 2. If no token exists, block the request
  if (!token) {
    return res.status(401).json({ error: "Access Denied. No security token provided." });
  }

  try {
    // 3. Decrypt the token using our secret key
    const decryptedData = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Attach the user's ID to the request object so the next route can use it
    req.user = decryptedData;
    next(); // This tells Express to move on to the actual route code
  } catch (error) {
    res.status(401).json({ error: "Invalid token." });
  }
};

module.exports = fetchuser;