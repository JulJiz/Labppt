function safeRoomId(input) {
  const raw = String(input || "").trim();
  const normalized = raw.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9_-]/g, "");
  return normalized.slice(0, 24);
}

function randomRoomId() {
  return `room-${Math.random().toString(16).slice(2, 8)}`;
}

module.exports = { safeRoomId, randomRoomId };

