const DEFAULT_COUNTDOWN_SECONDS = 3;

function getPlayer(room, socketId) {
  return room.players.find((p) => p.socketId === socketId) || null;
}

function getRoomSummary(room) {
  const count = room.players.length;
  const status = count >= 2 ? "full" : "waiting";
  return { id: room.id, players: count, status, state: room.state };
}

function computeWinner(aChoice, bChoice) {
  // returns: 0 draw, 1 A wins, 2 B wins
  if (!aChoice || !bChoice) return 0;
  if (aChoice === bChoice) return 0;
  const beats = { rock: "scissors", paper: "rock", scissors: "paper" };
  if (beats[aChoice] === bChoice) return 1;
  return 2;
}

function resetRound(room) {
  room.players.forEach((p) => {
    p.choice = null;
  });
  room.state = "playing";
  room.countdownEndsAt = null;
}

function buildRoomStatePayload(room) {
  const playersPublic = room.players.map((p) => ({
    alias: p.alias || "",
    hasChosen: Boolean(p.choice)
  }));
  return { roomId: room.id, players: playersPublic, state: room.state };
}

function startCountdown({
  room,
  countdownSeconds = DEFAULT_COUNTDOWN_SECONDS,
  onCountdown,
  onResult
}) {
  room.state = "countdown";
  room.countdownEndsAt = Date.now() + countdownSeconds * 1000;

  onCountdown({
    seconds: countdownSeconds,
    endsAt: room.countdownEndsAt
  });

  setTimeout(() => {
    // Result should only happen if still in countdown.
    if (room.state !== "countdown") return;
    if (room.players.length !== 2) return;
    const [a, b] = room.players;
    const winner = computeWinner(a.choice, b.choice);
    room.state = "result";

    onResult({
      players: [
        { alias: a.alias || "Player 1", choice: a.choice },
        { alias: b.alias || "Player 2", choice: b.choice }
      ],
      winner
    });
  }, countdownSeconds * 1000);
}

function maybeStartCountdown(room, callbacks) {
  if (room.players.length !== 2) return false;
  if (room.state !== "playing") return false;
  const bothChosen = room.players.every((p) => Boolean(p.choice));
  if (!bothChosen) return false;
  startCountdown({ room, ...callbacks });
  return true;
}

module.exports = {
  DEFAULT_COUNTDOWN_SECONDS,
  getPlayer,
  getRoomSummary,
  resetRound,
  buildRoomStatePayload,
  maybeStartCountdown
};

