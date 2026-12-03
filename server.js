const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const path = require("path");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
res.send("KG INDUSTRIES LIVE - Serveur en ligne");
});

wss.on("connection", (ws) => {
ws.on("message", (message) => {
let data;

try {
  data = JSON.parse(message);
} catch (error) {
  return;
}

wss.clients.forEach((client) => {
  if (client !== ws && client.readyState === WebSocket.OPEN) {
    client.send(JSON.stringify(data));
  }
});

});
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
console.log("KG INDUSTRIES LIVE lancé sur le port ${PORT}");
});
