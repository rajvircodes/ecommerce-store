import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import redis from "../lib/redis.js";

const safeUser = (user) => ({ _id: user._id, name: user.name, email: user.email, role: user.role });
const tokenOptions = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" };

function createTokens(userId) {
  if (!process.env.ACCESS_TOKEN_SECRET || !process.env.REFRESH_TOKEN_SECRET) throw new Error("Token secrets are not configured");
  return {
    accessToken: jwt.sign({ userId }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "15m" }),
    refreshToken: jwt.sign({ userId }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: "7d" }),
  };
}
async function saveRefreshToken(userId, token) {
  await redis.set(`refresh_token:${userId}`, token, { ex: 7 * 24 * 60 * 60 });
}
function sendTokens(res, tokens) {
  res.cookie("accessToken", tokens.accessToken, { ...tokenOptions, maxAge: 15 * 60 * 1000 });
  res.cookie("refreshToken", tokens.refreshToken, { ...tokenOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
}

export async function signup(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (![name, email, password].every((value) => typeof value === "string" && value.trim())) return res.status(400).json({ success: false, message: "Name, email, and password are required" });
    if (password.length < 6) return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ success: false, message: "An account with this email already exists" });
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password });
    const tokens = createTokens(user._id.toString());
    await saveRefreshToken(user._id.toString(), tokens.refreshToken);
    sendTokens(res, tokens);
    return res.status(201).json({ success: true, user: safeUser(user) });
  } catch (error) { return next(error); }
}

export async function login(req, res, next) {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const { password } = req.body;
    if (!email || typeof password !== "string") return res.status(400).json({ success: false, message: "Email and password are required" });
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ success: false, message: "Invalid email or password" });
    const tokens = createTokens(user._id.toString());
    await saveRefreshToken(user._id.toString(), tokens.refreshToken);
    sendTokens(res, tokens);
    return res.json({ success: true, user: safeUser(user) });
  } catch (error) { return next(error); }
}

export async function logout(req, res, next) {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      try { const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET); await redis.del(`refresh_token:${decoded.userId}`); } catch { /* Expired or invalid tokens are already logged out. */ }
    }
    res.clearCookie("accessToken", tokenOptions);
    res.clearCookie("refreshToken", tokenOptions);
    return res.json({ success: true, message: "Logged out" });
  } catch (error) { return next(error); }
}

export async function refreshToken(req, res, next) {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ success: false, message: "Refresh token required" });
    let decoded;
    try { decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET); } catch { return res.status(401).json({ success: false, message: "Refresh token is invalid or expired" }); }
    const stored = await redis.get(`refresh_token:${decoded.userId}`);
    if (stored !== token) return res.status(401).json({ success: false, message: "Refresh token has been revoked" });
    const user = await User.findById(decoded.userId);
    if (!user) return res.status(401).json({ success: false, message: "Account not found" });
    const tokens = createTokens(user._id.toString());
    await saveRefreshToken(user._id.toString(), tokens.refreshToken);
    sendTokens(res, tokens);
    return res.json({ success: true, user: safeUser(user) });
  } catch (error) { return next(error); }
}

export async function getMe(req, res) { return res.json({ success: true, user: safeUser(req.user) }); }
