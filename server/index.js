const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const authRoutes = require("./routes/auth");
const messageRoutes = require("./routes/messages");
const https = require("https");
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const app = express();
const socket = require("socket.io");
const { seedPersonas, getPersonaIds } = require("./services/aiPersonas");
require("dotenv").config();

app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(async () => {
    console.log("DB Connetion Successfull");
    await seedPersonas();
    io.emit("online-users", getOnlineUserIds());
  })
  .catch((err) => {
    console.log(err.message);
  });

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

// Return JSON errors instead of default HTML error pages
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ status: false, msg: err.message || "Internal server error" });
});

// Proxy for multiavatar to avoid browser CORS issues
app.get("/api/avatar/:id", (req, res) => {
  const url = `https://api.multiavatar.com/4645646/${req.params.id}`;
  https.get(url, (response) => {
    res.setHeader("Content-Type", "image/svg+xml");
    response.pipe(res);
  }).on("error", (err) => {
    res.status(500).json({ error: err.message });
  });
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () =>
  console.log(`Server started on ${PORT}`)
);
const io = socket(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || true,
    credentials: true,
  },
});

global.io = io;
global.onlineUsers = new Map();

function getOnlineUserIds() {
  return Array.from(new Set([...onlineUsers.keys(), ...getPersonaIds()]));
}

io.on("connection", (socket) => {
  global.chatSocket = socket;
  socket.on("add-user", (userId) => {
    onlineUsers.set(userId, socket.id);
    io.emit("online-users", getOnlineUserIds());
  });

  socket.on("send-msg", (data) => {
    const sendUserSocket = onlineUsers.get(data.to);
    if (sendUserSocket) {
      socket.to(sendUserSocket).emit("msg-recieve", {
        msg: data.msg,
        from: data.from,
        createdAt: new Date().toISOString(),
      });
    }
  });

  socket.on("disconnect", () => {
    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        io.emit("online-users", getOnlineUserIds());
        break;
      }
    }
  });
});
