import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 5000;
const MONGO_URI ="mongodb://localhost:27017/mydb";

import cors from "cors";

dotenv.config();


app.use(express.json());

// 🌸 CORS setup
app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        "http://localhost:5173", // Vite frontend dev
        "http://localhost:3000", // CRA frontend dev
        "https://todo-frontend.vercel.app", // production
      ];
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith(".vercel.app")
      ) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);


if (!MONGO_URI.includes("localhost") && !MONGO_URI.includes("127.0.0.1")) {
  console.error("❌ Only localhost MongoDB connections are allowed.");
  process.exit(1);
}

mongoose
  .connect(MONGO_URI) // No need for extra options in Mongoose 6+
  .then(() => console.log("✅ MongoDB connected to local database"))
  .catch((err) => {
    console.error("❌ DB connection error:", err.message);
    process.exit(1);
  });

  
// 🌸 Schema
const todolistSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
});

const ToDo = mongoose.model("ToDo", todolistSchema);

// 🌸 Routes
app.get("/api/ping", (req, res) => {
  res.json({ message: "Pong! Server is running 💖" });
});

app.post("/todos", async (req, res) => {
  try {
    const newTodo = new ToDo(req.body);
    await newTodo.save();
    res.status(201).json(newTodo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get("/todos", async (req, res) => {
  try {
    const todos = await ToDo.find();
    res.json(todos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put("/todos/:id", async (req, res) => {
  try {
    const updated = await ToDo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!updated) return res.status(404).json({ message: "ToDo not found" });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.delete("/todos/:id", async (req, res) => {
  try {
    await ToDo.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 🌸 Start server
app.listen(PORT, () => console.log(`🚀 Server listening on http://localhost:${PORT}`));
