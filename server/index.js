const http = require("node:http");
const express = require("express");
const { Server, Room } = require("colyseus");
const { WebSocketTransport } = require("@colyseus/ws-transport");
const { Schema, MapSchema, defineTypes } = require("@colyseus/schema");\nconst { normalizeRoomCode, sanitizePlayerName, normalizePosition } = require("./lib/validation");

const PORT = Number(process.env.PORT) || 2567;
const MAX_PLAYERS = 50;
const COLORS = [
  "#67b982", "#69a9dc", "#a78bdb", "#e99aaf", "#e6b75f",
  "#55bdb3", "#e58c69", "#8eacd9", "#c58dbb", "#91b86c"
];

class Player extends Schema {
  constructor(name, color) {
    super();
    this.name = name;
    this.color = color;
    this.x = 50;
    this.y = 50;
  }
}
defineTypes(Player, {
  name: "string",
  color: "string",
  x: "number",
  y: "number"
});

class GummyState extends Schema {
  constructor(roomCode) {
    super();
    this.roomCode = roomCode;
    this.players = new MapSchema();
  }
}
defineTypes(GummyState, {
  roomCode: "string",
  players: { map: Player }
});

class GummyRoom extends Room {
  onCreate(options) {
    const code = String(options.roomCode || "").trim().toUpperCase();
    if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) {
      throw new Error("Invalid room code.");
    }

    this.maxClients = MAX_PLAYERS;
    this.setState(new GummyState(code));
    this.setMetadata({ roomCode: code });
    this.lastMoveAt = new Map();
    console.log(`Room ${code} created.`);

    this.onMessage("move", (client, data) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;

      const now = Date.now();
      const previous = this.lastMoveAt.get(client.sessionId) || 0;
      if (now - previous < 40) return;
      this.lastMoveAt.set(client.sessionId, now);

      const x = Number(data.x);
      const y = Number(data.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;

      player.x = Math.max(3, Math.min(97, x));
      player.y = Math.max(3, Math.min(97, y));
    });
  }

  onJoin(client, options) {
    const name = String(options.name || "Gummy Player")
      .replace(/[<>\u0000-\u001F]/g, "")
      .trim()
      .slice(0, 16) || "Gummy Player";
    const color = COLORS[this.state.players.size % COLORS.length];
    this.state.players.set(client.sessionId, new Player(name, color));
    console.log(`${name} joined room ${this.state.roomCode}.`);
  }

  onLeave(client) {
    this.state.players.delete(client.sessionId);
    this.lastMoveAt.delete(client.sessionId);
    console.log(`A player left room ${this.state.roomCode}.`);
  }

  onDispose() {
    console.log(`Room ${this.state.roomCode} closed.`);
  }
}

const app = express();
app.get("/", (_req, res) => {
  res.json({
    name: "Gummy Games Multiplayer Server",
    status: "online",
    maxPlayersPerRoom: MAX_PLAYERS,
    bots: false
  });
});
app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

const httpServer = http.createServer(app);
const gameServer = new Server({
  transport: new WebSocketTransport({ server: httpServer })
});

gameServer.define("gummy_test", GummyRoom).filterBy(["roomCode"]);

httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`Gummy Games server listening on port ${PORT}`);
});

process.on("SIGTERM", async () => {
  await gameServer.gracefullyShutdown(false);
  httpServer.close(() => process.exit(0));
});