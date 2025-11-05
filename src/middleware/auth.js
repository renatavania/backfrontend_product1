import jwt from "jsonwebtoken";
import createError from "http-errors";
import dotenv from "dotenv";

dotenv.config();

/**
 * 📝 Generate JWT token
 */
export const generateToken = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  const secret = process.env.JWT_SECRET;
  const options = { expiresIn: process.env.JWT_EXPIRES_IN || "1h" };

  return jwt.sign(payload, secret, options);
};

/**
 * 🛡️ Middleware untuk verifikasi JWT standar
 */
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader?.split(" ")[1];

  if (!token) return res.status(403).json({ message: "Token missing" });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    req.user = decoded; // konsisten dengan userController
    next();
  });
};

/**
 * ⚙️ Middleware opsional dengan error handling pakai http-errors
 *    Bisa dipakai untuk route yang ingin response error lebih terstruktur
 */
export const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) throw new createError(401, "Token missing");

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // konsisten
    next();
  } catch (error) {
    // Error handling lebih rapi dengan createError
    if (error.name === "JsonWebTokenError") next(new createError(400, "Token invalid"));
    else if (error.name === "TokenExpiredError") next(new createError(400, "Token expired"));
    else next(new createError(400, "Token not active"));
  }
};
