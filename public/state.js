export function createClientState() {
  const state = {
    roomId: null,
    alias: "",
    hasChosen: false,
    roomState: "lobby",
    players: [],
    countdownEndsAt: null,
    countdownSeconds: 0
  };

  function setRoomId(roomId) {
    state.roomId = roomId;
  }

  function setAlias(alias) {
    state.alias = alias;
  }

  function setHasChosen(value) {
    state.hasChosen = Boolean(value);
  }

  function setRoomState(payload) {
    state.roomId = payload.roomId;
    state.players = payload.players || [];
    state.roomState = payload.state || "playing";
  }

  function setCountdown({ endsAt, seconds }) {
    state.countdownEndsAt = endsAt;
    state.countdownSeconds = seconds;
  }

  function clearCountdown() {
    state.countdownEndsAt = null;
    state.countdownSeconds = 0;
  }

  return {
    state,
    setRoomId,
    setAlias,
    setHasChosen,
    setRoomState,
    setCountdown,
    clearCountdown
  };
}

