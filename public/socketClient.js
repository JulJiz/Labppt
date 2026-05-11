export function createSocketClient() {
  const socket = window.io();

  function listRooms() {
    socket.emit("rooms:list");
  }

  function createRoom(roomId) {
    socket.emit("room:create", { roomId });
  }

  function joinRoom(roomId) {
    socket.emit("room:join", { roomId });
  }

  function leaveRoom(roomId) {
    socket.emit("room:leave", { roomId });
  }

  function restart(roomId) {
    socket.emit("room:restart", { roomId });
  }

  function setAlias(roomId, alias) {
    socket.emit("player:setAlias", { roomId, alias });
  }

  function choose(roomId, choice) {
    socket.emit("player:choose", { roomId, choice });
  }

  return {
    socket,
    listRooms,
    createRoom,
    joinRoom,
    leaveRoom,
    restart,
    setAlias,
    choose
  };
}

