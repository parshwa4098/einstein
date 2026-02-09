const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer")) {
      return res.status(401).json({ message: "token is required" });
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === "token expired") {
      return res.status(401).json({ message: "token has been expired" });
    }
    if (err.name === "json token error") {
      return res.status(401).json({ message: "invalid token" });
    }
    return res.status(500).json({ message: "token verification failed" });
  }
};
module.exports = verifyToken;
