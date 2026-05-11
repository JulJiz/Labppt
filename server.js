const path = require("path");
const http = require("http");

const express = require("express");
const { Server } = require("socket.io");

const PORT = process.env.PORT || 3000;
const { createRoomStore } = require("./src/roomStore");
const { createSocketHandlers } = require("./src/sockets");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

const store = createRoomStore();
const sockets = createSocketHandlers({
  io,
  store,
  countdownSeconds: 3
});
sockets.bind(io);

server.listen(PORT, () => {
  // Minimal console output (simple project).
  console.log(`Server running on http://localhost:${PORT}`);
});

