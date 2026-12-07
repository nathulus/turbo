const path = require('path');
const http = require('http');
const express = require('express');
const { ExpressPeerServer } = require('peer');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

const peerServer = ExpressPeerServer(server, {
  path: '/',
  allow_discovery: false,
});

app.use('/peerjs', peerServer);
app.use(express.static(path.join(__dirname)));

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

server.listen(PORT, () => {
  console.log(`Turbo Foot prêt sur le port ${PORT}`);
});
