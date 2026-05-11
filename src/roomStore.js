function createRoomStore() {
  /** @type {Map<string, any>} */
  const rooms = new Map();

  function createRoom(roomId) {
    const room = {
      id: roomId,
      createdAt: Date.now(),
      players: [],
      state: "lobby",
      countdownEndsAt: null
    };
    rooms.set(roomId, room);
    return room;
  }

  function deleteRoom(roomId) {
    rooms.delete(roomId);
  }

  function getRoom(roomId) {
    return rooms.get(roomId) || null;
  }

  function getAllRooms() {
    return Array.from(rooms.values());
  }

  function hasRoom(roomId) {
    return rooms.has(roomId);
  }

  function findRoomsBySocketId(socketId) {
    const list = [];
    for (const room of rooms.values()) {
      if (room.players.some((p) => p.socketId === socketId)) list.push(room);
    }
    return list;
  }

  function removePlayerFromRoom(room, socketId) {
    const before = room.players.length;
    room.players = room.players.filter((p) => p.socketId !== socketId);
    return before !== room.players.length;
  }

  return {
    createRoom,
    deleteRoom,
    getRoom,
    getAllRooms,
    hasRoom,
    findRoomsBySocketId,
    removePlayerFromRoom
  };
}

module.exports = { createRoomStore };

