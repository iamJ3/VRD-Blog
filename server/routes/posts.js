import express from "express";
import mongoose from "mongoose";
import auth from "../middleware/auth.js";
import Post from "../models/Post.js";

const router = express.Router();

router.get("/", async function (_req, res) {
  const posts = await Post.find()
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("author", "name role");
  res.json(posts);
});

router.post("/", auth, async function (req, res) {
  let content = "";
  if (req.body && typeof req.body.content === "string") {
    content = req.body.content.trim();
  }
  if (!content || content.length > 280) {
    return res.status(400).json({
      message: "Post  be 1–280 characters",
    });
  }

  const post = await Post.create({ content, author: req.user.id });
  await post.populate("author", "name role");
  res.status(201).json(post);
});

router.delete("/:id", auth, async function (req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Post not found" });
  }

  const post = await Post.findById(req.params.id);
  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  if (req.user.role !== "admin" && post.author.toString() !== req.user.id) {
    return res.status(403).json({
      message: "You can only delete your own posts",
    });
  }

  await post.deleteOne();
  res.json({ message: "Post deleted" });
});

export default router;
