import jwt from "jsonwebtoken";
import User from "../models/User.js";

export default async function auth(req, res, next) {
  let payload;
  const authorization = req.headers.authorization;
  if (!authorization) {
    return res.status(401).json({ message: "Sign in to continue" });
  }

  try {
    const token = authorization.replace("Bearer ", "");
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Sign in to continue" });
  }

  req.user = await User.findById(payload.userId).select("name email role");
  if (!req.user) {
    return res.status(401).json({ message: "Acc not found" });
  };
  next();
}
