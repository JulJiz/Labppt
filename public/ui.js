function $(id) {
  return document.getElementById(id);
}

export function createUI() {
  const els = {
    screens: {
      landing: $("screen-landing"),
      game: $("screen-game"),
      result: $("screen-result")
    },
    rooms: $("rooms"),
    createRoomId: $("create-room-id"),
    btnCreate: $("btn-create"),

    kpiRoom: $("kpi-room"),
    btnLeave: $("btn-leave"),
    alias: $("alias"),
    btnAlias: $("btn-alias"),
    choiceStatus: $("choice-status"),
    roomStatus: $("room-status"),
    countdown: $("countdown"),

    result: $("result"),
    btnRestart: $("btn-restart"),
    btnBack: $("btn-back"),

    toast: $("toast")
  };

  function showScreen(name) {
    Object.entries(els.screens).forEach(([key, el]) => {
      if (!el) return;
      el.classList.toggle("hidden", key !== name);
    });
  }

  function toast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      els.toast.classList.add("hidden");
    }, 2400);
  }

  function renderRooms(rooms, onJoin) {
    if (!els.rooms) return;
    if (!rooms || rooms.length === 0) {
      els.rooms.innerHTML =
        '<div class="hint">No rooms yet. Create one!</div>';
      return;
    }

    els.rooms.innerHTML = "";
    rooms.forEach((r) => {
      const row = document.createElement("div");
      row.className = "room";

      const meta = document.createElement("div");
      meta.className = "meta";

      const id = document.createElement("div");
      id.className = "id";
      id.textContent = r.id;

      const small = document.createElement("div");
      small.className = "small";
      small.textContent = `${r.players}/2 • ${r.state}`;

      meta.appendChild(id);
      meta.appendChild(small);

      const right = document.createElement("div");
      right.style.display = "flex";
      right.style.gap = "10px";
      right.style.alignItems = "center";

      const tag = document.createElement("span");
      tag.className = `tag ${r.status}`;
      tag.textContent = r.status;

      const btn = document.createElement("button");
      btn.className = "btn primary";
      btn.textContent = "Join";
      btn.disabled = r.status === "full";
      btn.addEventListener("click", () => onJoin(r.id));

      right.appendChild(tag);
      right.appendChild(btn);

      row.appendChild(meta);
      row.appendChild(right);

      els.rooms.appendChild(row);
    });
  }

  function setRoomHeader(roomId) {
    if (els.kpiRoom) els.kpiRoom.textContent = roomId || "-";
  }

  function setRoomStatus(text) {
    if (els.roomStatus) els.roomStatus.textContent = text;
  }

  function setChoiceStatus(text) {
    if (els.choiceStatus) els.choiceStatus.textContent = text;
  }

  function setChoicesEnabled(enabled) {
    document.querySelectorAll("button[data-choice]").forEach((btn) => {
      btn.classList.toggle("disabled", !enabled);
    });
  }

  function showCountdown(textOrNull) {
    if (!els.countdown) return;
    if (!textOrNull) {
      els.countdown.classList.add("hidden");
      els.countdown.textContent = "";
      return;
    }
    els.countdown.classList.remove("hidden");
    els.countdown.textContent = textOrNull;
  }

  function renderResult({ players, winner }) {
    if (!els.result) return;
    const [p1, p2] = players || [];
    const winnerText =
      winner === 0
        ? "Draw!"
        : winner === 1
          ? `${p1?.alias || "Player 1"} wins!`
          : `${p2?.alias || "Player 2"} wins!`;

    els.result.innerHTML = `
      <div class="line"><strong>${p1?.alias || "Player 1"}</strong><span>${p1?.choice || "-"}</span></div>
      <div class="line"><strong>${p2?.alias || "Player 2"}</strong><span>${p2?.choice || "-"}</span></div>
      <div class="line"><strong>Winner</strong><span style="color: var(--ok)">${winnerText}</span></div>
    `;
  }

  return {
    els,
    showScreen,
    toast,
    renderRooms,
    setRoomHeader,
    setRoomStatus,
    setChoiceStatus,
    setChoicesEnabled,
    showCountdown,
    renderResult
  };
}

