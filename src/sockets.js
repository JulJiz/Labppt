const { safeRoomId, randomRoomId } = require("./utils");
const {
  DEFAULT_COUNTDOWN_SECONDS,
  getPlayer,
  getRoomSummary,
  resetRound,
  buildRoomStatePayload,
  maybeStartCountdown
} = require("./game");

function createSocketHandlers({ io, store, countdownSeconds }) {
  const cd = Number(countdownSeconds || DEFAULT_COUNTDOWN_SECONDS);

  function broadcastRooms() {
    const list = store
      .getAllRooms()
      .slice()
      .sort((a, b) => a.createdAt - b.createdAt)
      .map(getRoomSummary);
    io.emit("rooms:update", list);
  }

  function emitRoomState(room) {
    io.to(room.id).emit("room:state", buildRoomStatePayload(room));
  }

  function handleDisconnect(socket) {
    const affected = store.findRoomsBySocketId(socket.id);
    if (affected.length === 0) return;

    for (const room of affected) {
      const removed = store.removePlayerFromRoom(room, socket.id);
      if (!removed) continue;

      io.to(room.id).emit(
        "error:message",
        "Un jugador se desconectó. Se reinició la ronda."
      );

      if (room.players.length === 0) {
        store.deleteRoom(room.id);
      } else {
        resetRound(room);
        emitRoomState(room);
      }
    }

    broadcastRooms();
  }

  function bind(ioInstance) {
    ioInstance.on("connection", (socket) => {
      socket.emit("rooms:update", store.getAllRooms().map(getRoomSummary));

      socket.on("rooms:list", () => {
        socket.emit("rooms:update", store.getAllRooms().map(getRoomSummary));
      });

      socket.on("room:create", (payload = {}) => {
        let id = safeRoomId(payload.roomId);
        if (!id) id = randomRoomId();
        if (store.hasRoom(id)) {
          socket.emit("error:message", "Ese room ya existe.");
          return;
        }
        store.createRoom(id);
        broadcastRooms();
        socket.emit("room:created", { roomId: id });
      });

      socket.on("room:join", (payload = {}) => {
        const id = safeRoomId(payload.roomId);
        const room = store.getRoom(id);
        if (!room) {
          socket.emit("error:message", "Room no existe.");
          return;
        }
        if (room.players.length >= 2) {
          socket.emit("error:message", "Room lleno (máximo 2).");
          return;
        }
        if (getPlayer(room, socket.id)) {
          socket.emit("error:message", "Ya estás en este room.");
          return;
        }

        room.players.push({ socketId: socket.id, alias: "", choice: null });
        room.state = "playing";
        socket.join(room.id);

        socket.emit("room:joined", { roomId: room.id });
        emitRoomState(room);
        broadcastRooms();
      });

      socket.on("player:setAlias", (payload = {}) => {
        const id = safeRoomId(payload.roomId);
        const room = store.getRoom(id);
        if (!room) return;
        const player = getPlayer(room, socket.id);
        if (!player) return;
        player.alias = String(payload.alias || "").trim().slice(0, 18);
        emitRoomState(room);
      });

      socket.on("player:choose", (payload = {}) => {
        const id = safeRoomId(payload.roomId);
        const room = store.getRoom(id);
        if (!room) return;
        if (room.state !== "playing") return;

        const player = getPlayer(room, socket.id);
        if (!player) return;
        if (player.choice) return; // prevent changes after selection

        const choice = String(payload.choice || "");
        if (!["rock", "paper", "scissors"].includes(choice)) return;
        player.choice = choice;

        emitRoomState(room);
        maybeStartCountdown(room, {
          countdownSeconds: cd,
          onCountdown: (payload2) => io.to(room.id).emit("round:countdown", payload2),
          onResult: (payload2) => io.to(room.id).emit("round:result", payload2)
        });
      });

      socket.on("room:restart", (payload = {}) => {
        const id = safeRoomId(payload.roomId);
        const room = store.getRoom(id);
        if (!room) return;
        resetRound(room);
        emitRoomState(room);
        broadcastRooms();
      });

      socket.on("room:leave", (payload = {}) => {
        const id = safeRoomId(payload.roomId);
        const room = store.getRoom(id);
        if (!room) return;

        const removed = store.removePlayerFromRoom(room, socket.id);
        if (removed) socket.leave(room.id);

        if (room.players.length === 0) {
          store.deleteRoom(room.id);
        } else {
          resetRound(room);
          emitRoomState(room);
        }

        broadcastRooms();
      });

      socket.on("disconnect", () => handleDisconnect(socket));
    });
  }

  return { bind, broadcastRooms };
}

module.exports = { createSocketHandlers };

