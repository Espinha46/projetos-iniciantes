const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer, WebSocket } = require('ws');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  fs.createReadStream(path.join(__dirname, 'chat.html')).pipe(res);
});
const wss = new WebSocketServer({ server, maxPayload: 4096 });

wss.on('connection', (socket) => {
  socket.on('error', () => {});
  socket.on('message', (dados) => {
    let msg;
    try { msg = JSON.parse(dados); } catch { return; }
    const nome = String(msg?.nome || 'Anônimo').slice(0, 30);
    const texto = String(msg?.texto || '').trim().slice(0, 500);
    if (!texto) return;
    const saida = JSON.stringify({ nome, texto });
    for (const c of wss.clients) if (c.readyState === WebSocket.OPEN) c.send(saida);
  });
});

const porta = process.env.PORT || 3000;
server.listen(porta, '127.0.0.1', () => console.log(`Chat em http://localhost:${porta}`));
