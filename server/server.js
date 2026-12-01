import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import connectDb from "./config/db.js";
import authRoutes from "./routes/auth.js";
import postRoutes from "./routes/posts.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

app.get("/", function (_req, res) {
  res.send("hi ");
});

app.use((error, _req, res, _next) => {
  if (error.code === 11000) {
    return res.status(409).json({ message: "Email is already registered" });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }
  console.error(error);
  res.status(500).json({ message: "Internal server error" });
});

async function start() {
  if (!process.env.JWT_SECRET) throw new Error("jwt secret mising");
  await connectDb();
  const port = process.env.PORT || 3000;
  app.listen(port, function () {
    console.log("Microblog API is running on " + port);
  });
}

start().catch((error) => {
  console.error("Coud not start server:", error.message);
});
