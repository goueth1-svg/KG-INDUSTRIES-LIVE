const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const path = require("path");
const crypto = require("crypto");

const app = express();
const server = http.createServer(app);

const wss = new WebSocket.Server({
  server,
  maxPayload: 1024 * 1024
});

app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (req, res) => {
  res.json({
    application: "KG INDUSTRIES LIVE",
    status: "online"
  });
});

wss.on("connection", (ws, req) => {
  const params = new URL(req.url, "http://localhost").searchParams;

  ws.room = params.get("room") || "kg-live";
  ws.role = params.get("role") || "unknown";
  ws.clientId = crypto.randomUUID();

  console.log("Connexion :", ws.role, ws.clientId);

  ws.send(JSON.stringify({
    type: "connected",
    clientId: ws.clientId,
    room: ws.room
  }));

  ws.on("message", (raw) => {
    let message;

    try {
      message = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (!message || typeof message !== "object") return;

    const outgoing = JSON.stringify({
      ...message,
      sender: ws.clientId,
      role: ws.role
    });

    wss.clients.forEach((client) => {
      if (
        client !== ws &&
        client.readyState === WebSocket.OPEN &&
        client.room === ws.room &&
        (!message.to || client.clientId === message.to)
      ) {
        client.send(outgoing);
      }
    });
  });

  ws.on("close", () => {
    console.log("Déconnexion :", ws.clientId);
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
  console.log("KG INDUSTRIES LIVE lancé sur le port " + PORT);
});
