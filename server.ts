import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize database
let db: any;
try {
  db = new Database("math_master.db");
  db.exec(`
    CREATE TABLE IF NOT EXISTS global_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId TEXT,
      username TEXT NOT NULL,
      score INTEGER NOT NULL,
      mode TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      date TEXT NOT NULL
    )
  `);
  try {
    db.exec("ALTER TABLE global_scores ADD COLUMN userId TEXT");
  } catch (e) {}
} catch (error) {
  console.error("Database failed, using memory:", error);
  db = new Database(":memory:");
}

async function startServer() {
  try {
    const app = express();
    const PORT = 3000;

    app.use(express.json());

    app.get("/api/health", (req, res) => {
      res.json({ status: "ok" });
    });

    app.get("/api/leaderboard", (req, res) => {
      const { mode, difficulty } = req.query;
      try {
        let query = "SELECT userId, username, score, mode, difficulty, date FROM global_scores";
        const params: any[] = [];
        if (mode && difficulty) {
          query += " WHERE mode = ? AND difficulty = ?";
          params.push(mode, difficulty);
        }
        query += " ORDER BY score DESC LIMIT 50";
        const scores = db.prepare(query).all(...params);
        res.json(scores);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch leaderboard" });
      }
    });

    app.post("/api/leaderboard", (req, res) => {
      const { userId, username, score, mode, difficulty } = req.body;
      try {
        const date = new Date().toISOString();
        const stmt = db.prepare(`
          INSERT INTO global_scores (userId, username, score, mode, difficulty, date)
          VALUES (?, ?, ?, ?, ?, ?)
        `);
        stmt.run(userId || 'anonymous', username, score, mode, difficulty, date);
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: "Failed to save score" });
      }
    });

    if (process.env.NODE_ENV !== "production") {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } else {
      app.use(express.static(path.join(__dirname, "dist")));
      app.get("*", (req, res) => {
        res.sendFile(path.join(__dirname, "dist", "index.html"));
      });
    }

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://0.0.0.0:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
  }
}

startServer();
