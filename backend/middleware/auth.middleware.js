import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization;
    const token = req.cookies.accessToken || (header?.startsWith("Bearer ") ? header.slice(7) : null);
    if (!token) return res.status(401).json({ success: false, message: "Authentication required" });
    let decoded;
    try { decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET); } catch { return res.status(401).json({ success: false, message: "Access token is invalid or expired" }); }
    req.user = await User.findById(decoded.userId);
    if (!req.user) return res.status(401).json({ success: false, message: "Account not found" });
    return next();
  } catch (error) { return next(error); }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") return res.status(403).json({ success: false, message: "Administrator access required" });
  return next();
}
