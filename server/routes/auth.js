import bcrypt from "bcryptjs";
import express from "express";
import jwt from "jsonwebtoken";
import auth from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();

function createSession(user) {
  const token = jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

router.post("/register", async function (req, res) {
  const body = req.body || {};
  const name = body.name;
  const email = body.email;
  const password = body.password;
  const validInput =
    typeof name === "string" &&
    typeof email === "string" &&
    typeof password === "string" &&
    name.trim() &&
    email.trim() &&
    password.length >= 8;

  if (!validInput) {
    return res.status(400).json({
      message: "Enter a name, email, and password of 8+ characters",
    });
  }

  let role = "user";
  const adminEmail = process.env.ADMIN_EMAIL || "";
  if (adminEmail.toLowerCase() === email.trim().toLowerCase()) {
    role = "admin";
  }
  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: await bcrypt.hash(password, 10),
    role,
  });

  res.status(201).json(createSession(user));
});

router.post("/login", async function (req, res) {
  const body = req.body || {};
  const email = body.email;
  const password = body.password;
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({
      message: "Enter your email and password",
    });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Email or password is incorrect" });
  }

  res.json(createSession(user));
});

router.get("/me", auth, function (req, res) {
  res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

export default router;
