import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  const PORT = 3000;

  // Store active users and room state
  const users = new Map();
  const roomMessages: any[] = [];
  const reports: any[] = [];
  const bannedIPs = new Set<string>();

  io.on("connection", (socket) => {
    const clientIP = socket.handshake.address;
    if (bannedIPs.has(clientIP)) {
      socket.emit("error-message", "You are banned from this room.");
      socket.disconnect();
      return;
    }

    console.log("User connected:", socket.id);

    socket.on("join-room", (userData) => {
      const user = {
        id: socket.id,
        peerId: userData.peerId,
        nickname: userData.nickname,
        country: userData.country,
        language: userData.language,
        gender: userData.gender,
        interests: userData.interests,
        joinedAt: new Date().toISOString(),
        micEnabled: true,
        camEnabled: true,
        ip: clientIP,
      };

      users.set(socket.id, user);
      socket.join("public-room");

      // Send current state to the new user FIRST
      socket.emit("room-state", {
        users: Array.from(users.values()),
        messages: roomMessages.slice(-50),
      });

      // THEN notify others
      socket.to("public-room").emit("user-joined", user);

      console.log(`${user.nickname} joined the room`);
    });

    socket.on("send-message", (messageData) => {
      const user = users.get(socket.id);
      if (!user) return;

      // Basic spam protection (cooldown)
      const now = Date.now();
      if (user.lastMessageAt && now - user.lastMessageAt < 1000) {
        socket.emit("error-message", "Please wait a moment before sending another message.");
        return;
      }
      user.lastMessageAt = now;

      const message = {
        id: Math.random().toString(36).substr(2, 9),
        senderId: socket.id,
        nickname: user.nickname,
        text: messageData.text,
        timestamp: new Date().toISOString(),
      };

      roomMessages.push(message);
      if (roomMessages.length > 100) roomMessages.shift();

      io.to("public-room").emit("new-message", message);
    });

    socket.on("report-user", (reportData) => {
      const reporter = users.get(socket.id);
      const target = users.get(reportData.targetId);
      if (!reporter || !target) return;

      const report = {
        id: Math.random().toString(36).substr(2, 9),
        reporterId: socket.id,
        reporterNickname: reporter.nickname,
        targetId: reportData.targetId,
        targetNickname: target.nickname,
        reason: reportData.reason,
        timestamp: new Date().toISOString(),
      };

      reports.push(report);
      console.log(`User ${target.nickname} reported by ${reporter.nickname}: ${reportData.reason}`);
      
      // Notify admins if any are connected (for now we just broadcast to a special room)
      io.to("admin-room").emit("new-report", report);
    });

    socket.on("admin-join", (password) => {
      // Simple hardcoded admin password for demo
      if (password === "admin123") {
        socket.join("admin-room");
        socket.emit("admin-state", {
          users: Array.from(users.values()),
          reports,
          bannedIPs: Array.from(bannedIPs),
        });
      } else {
        socket.emit("error-message", "Invalid admin password.");
      }
    });

    socket.on("admin-kick", (userId) => {
      const targetSocket = io.sockets.sockets.get(userId);
      if (targetSocket) {
        targetSocket.emit("error-message", "You have been kicked from the room.");
        targetSocket.disconnect();
      }
    });

    socket.on("admin-ban", (userId) => {
      const user = users.get(userId);
      if (user) {
        bannedIPs.add(user.ip);
        const targetSocket = io.sockets.sockets.get(userId);
        if (targetSocket) {
          targetSocket.emit("error-message", "You have been permanently banned.");
          targetSocket.disconnect();
        }
        io.to("admin-room").emit("admin-state", {
          users: Array.from(users.values()),
          reports,
          bannedIPs: Array.from(bannedIPs),
        });
      }
    });

    socket.on("update-status", (status) => {
      const user = users.get(socket.id);
      if (!user) return;

      user.micEnabled = status.micEnabled ?? user.micEnabled;
      user.camEnabled = status.camEnabled ?? user.camEnabled;

      io.to("public-room").emit("user-status-updated", {
        id: socket.id,
        ...status,
      });
    });

    socket.on("disconnect", () => {
      const user = users.get(socket.id);
      if (user) {
        users.delete(socket.id);
        io.to("public-room").emit("user-left", socket.id);
        console.log(`${user.nickname} left the room`);
      }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
