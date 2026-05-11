import { createSocketClient } from "./socketClient.js";
import { createClientState } from "./state.js";
import { createUI } from "./ui.js";

const ui = createUI();
const api = createSocketClient();
const model = createClientState();

let roomsCache = [];
let countdownTimer = null;
let aliasDebounce = null;

function getStoredAlias() {
  try {
    return String(localStorage.getItem("rps_alias") || "");
  } catch {
    return "";
  }
}

function setStoredAlias(alias) {
  try {
    localStorage.setItem("rps_alias", alias);
  } catch {
    // ignore
  }
}

function sendAliasNow() {
  const roomId = model.state.roomId;
  if (!roomId) return;
  const alias = (ui.els.alias?.value || "").trim();
  model.setAlias(alias);
  setStoredAlias(alias);
  api.setAlias(roomId, alias);
}

function setInRoom(roomId) {
  model.setRoomId(roomId);
  ui.setRoomHeader(roomId);
}

function goLanding() {
  model.setRoomId(null);
  model.setHasChosen(false);
  model.clearCountdown();
  ui.showCountdown(null);
  ui.setChoicesEnabled(true);
  ui.setChoiceStatus("No choice yet.");
  ui.setRoomStatus("Waiting…");
  ui.setRoomHeader("-");
  ui.showScreen("landing");
  api.listRooms();
}

function goGame() {
  ui.showScreen("game");
}

function goResult() {
  ui.showScreen("result");
}

function computeRoomStatusText(payload) {
  const players = payload.players || [];
  if (players.length < 2) return "Waiting for opponent…";
  const readyCount = players.filter((p) => p.hasChosen).length;
  if (readyCount === 0) return "Both players connected. Choose now.";
  if (readyCount === 1) return "One player ready. Waiting…";
  return "Both ready!";
}

function startCountdownUI(endsAt) {
  clearInterval(countdownTimer);
  countdownTimer = setInterval(() => {
    const msLeft = Math.max(0, endsAt - Date.now());
    const secondsLeft = Math.ceil(msLeft / 1000);
    if (secondsLeft <= 0) {
      ui.showCountdown(null);
      clearInterval(countdownTimer);
      countdownTimer = null;
      return;
    }
    ui.showCountdown(String(secondsLeft));
  }, 100);
}

// Wire UI events
ui.els.btnCreate?.addEventListener("click", () => {
  const roomId = ui.els.createRoomId?.value || "";
  api.createRoom(roomId);
});

ui.els.btnLeave?.addEventListener("click", () => {
  const roomId = model.state.roomId;
  if (!roomId) return goLanding();
  api.leaveRoom(roomId);
  goLanding();
});

ui.els.btnBack?.addEventListener("click", () => {
  const roomId = model.state.roomId;
  if (roomId) api.leaveRoom(roomId);
  goLanding();
});

ui.els.btnRestart?.addEventListener("click", () => {
  const roomId = model.state.roomId;
  if (!roomId) return;
  model.setHasChosen(false);
  model.clearCountdown();
  ui.showCountdown(null);
  ui.setChoicesEnabled(true);
  ui.setChoiceStatus("No choice yet.");
  api.restart(roomId);
  goGame();
});

ui.els.btnAlias?.addEventListener("click", () => {
  if (!model.state.roomId) return;
  sendAliasNow();
  ui.toast("Alias saved.");
});

ui.els.alias?.addEventListener("input", () => {
  // Auto-save alias while typing (simple debounce).
  clearTimeout(aliasDebounce);
  aliasDebounce = setTimeout(() => {
    if (!model.state.roomId) {
      const alias = (ui.els.alias?.value || "").trim();
      model.setAlias(alias);
      setStoredAlias(alias);
      return;
    }
    sendAliasNow();
  }, 250);
});

ui.els.alias?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    sendAliasNow();
    ui.toast("Alias saved.");
  }
});

document.querySelectorAll("button[data-choice]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const roomId = model.state.roomId;
    if (!roomId) return;
    if (model.state.hasChosen) return;
    const choice = btn.getAttribute("data-choice");

    // Ensure alias is sent before choosing (so results show names).
    sendAliasNow();

    model.setHasChosen(true);
    ui.setChoiceStatus(`You chose: ${choice}`);
    ui.setChoicesEnabled(false);
    api.choose(roomId, choice);
  });
});

// Socket events
api.socket.on("rooms:update", (rooms) => {
  roomsCache = rooms || [];
  ui.renderRooms(roomsCache, (roomId) => api.joinRoom(roomId));
});

api.socket.on("room:created", ({ roomId }) => {
  ui.toast(`Room created: ${roomId}`);
  api.joinRoom(roomId);
});

api.socket.on("room:joined", ({ roomId }) => {
  setInRoom(roomId);
  ui.toast(`Joined: ${roomId}`);
  goGame();

  // Prefill + send alias if we have one.
  const stored = getStoredAlias();
  if (stored && ui.els.alias) ui.els.alias.value = stored;
  if (stored) sendAliasNow();
});

api.socket.on("room:state", (payload) => {
  model.setRoomState(payload);
  setInRoom(payload.roomId);

  ui.setRoomStatus(computeRoomStatusText(payload));

  // If someone left / reset happened, allow choosing again.
  const meCanChoose = payload.state === "playing";
  if (meCanChoose && model.state.hasChosen) {
    // keep locked, user already chose
  } else if (meCanChoose) {
    ui.setChoicesEnabled(true);
    ui.setChoiceStatus("No choice yet.");
    model.setHasChosen(false);
  } else {
    ui.setChoicesEnabled(false);
  }
});

api.socket.on("round:countdown", ({ endsAt }) => {
  model.setCountdown({ endsAt, seconds: 0 });
  ui.setRoomStatus("Revealing in…");
  ui.setChoicesEnabled(false);
  startCountdownUI(endsAt);
});

api.socket.on("round:result", (payload) => {
  ui.showCountdown(null);
  model.clearCountdown();
  ui.renderResult(payload);
  goResult();
});

api.socket.on("error:message", (msg) => {
  ui.toast(msg);
});

// Start
if (ui.els.alias) {
  const stored = getStoredAlias();
  if (stored) ui.els.alias.value = stored;
}
goLanding();

