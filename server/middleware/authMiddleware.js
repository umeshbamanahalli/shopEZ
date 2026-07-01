import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer")) {
    try {
      const token = authHeader.split(" ")[1];
      
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach user to request
      req.user = decoded;
      return next();
    } catch (error) {
      // In production, consider a logger library like winston or pino
      return res.status(401).json({ message: "Not authorized, token invalid" });
    }
  }

  // Handle case where no token or wrong format is provided
  return res.status(401).json({ message: "Not authorized, no token provided" });
};