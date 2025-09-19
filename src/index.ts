import express from "express";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import { Pool } from "pg";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: "*",
  },
});
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: process.env.PG_DATABASE,
  password: process.env.PG_PASSWORD,
  port: parseInt(process.env.PG_PORT || "5432"),
});

// REST API endpoint for paginated feed data (infinite scroll)
app.get("/api/feed", async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const result = await pool.query(
      `SELECT id, time, message FROM feed_items ORDER BY time DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    res.json({
      data: result.rows,
      page,
      limit,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database query failed" });
  }
});

// Simulate new feed data insertion and emit to clients every 15 seconds
const emitNewFeedItem = async () => {
  try {
    const now = new Date();
    const message = `New feed item at ${now.toLocaleTimeString()}`;

    // Insert new feed item into DB
    const result = await pool.query(
      `INSERT INTO feed_items (time, message) VALUES ($1, $2) RETURNING id, time, message`,
      [now.toISOString(), message]
    );

    const newItem = result.rows[0];
    // Emit to connected clients
    io.emit("new-feed-item", newItem);
    console.log("Emitted new feed item:", newItem);
  } catch (err) {
    console.error("Error emitting new feed item:", err);
  }
};

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Periodically add and emit new feed items
setInterval(emitNewFeedItem, 15000);

const PORT = parseInt(process.env.PORT || "3001");
server.listen(PORT, () => {
  console.log(`Socket.IO + Express server running on port ${PORT}`);
});
