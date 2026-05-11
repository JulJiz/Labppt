# Rock Paper Scissors (Sockets) — Simple & Modular

Proyecto simple para laboratorio usando **Socket.IO** con:

- Lobby con **crear/unirse** a rooms
- Rooms con **máximo 2 jugadores**
- Alias por jugador
- Selección **una sola vez** (no se puede cambiar)
- Countdown antes de revelar
- Resultados + restart o volver al landing
- Manejo básico de **desconexión**

## Run

```bash
cd Labppt
npm --prefix "$(pwd)" install
node server.js
```

Abre `http://localhost:3000` en **dos pestañas** para probar.

> Nota: si `npm install` falla por ruta, usa exactamente el comando con `--prefix` de arriba.

## Estructura (responsabilidades)

- `server.js`: bootstrap de Express + Socket.IO.
- `src/roomStore.js`: almacenamiento en memoria de rooms.
- `src/game.js`: reglas del juego (winner, reset, countdown).
- `src/sockets.js`: eventos de sockets y coordinación (rooms + juego).
- `public/`: frontend sin frameworks (HTML/CSS/JS).
  - `public/app.js`: orquestación (estado + ui + socket client).
  - `public/socketClient.js`: wrapper de emits/listeners.
  - `public/state.js`: estado del cliente.
  - `public/ui.js`: render y cambios de pantallas.

