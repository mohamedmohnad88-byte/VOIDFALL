const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const MatchManager = require('./match');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 3000;

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, '../public')));

const matchManager = new MatchManager(io);

io.on('connection', (socket) => {
    console.log(`Player connected: ${socket.id}`);

    socket.on('join', (data) => {
        matchManager.addPlayer(socket, data);
    });

    socket.on('input', (inputData) => {
        matchManager.handlePlayerInput(socket.id, inputData);
    });

    socket.on('shoot', (shootData) => {
        matchManager.handlePlayerShoot(socket.id, shootData);
    });

    socket.on('changeWeapon', (weaponIndex) => {
        matchManager.handleWeaponChange(socket.id, weaponIndex);
    });

    socket.on('disconnect', () => {
        console.log(`Player disconnected: ${socket.id}`);
        matchManager.removePlayer(socket.id);
    });
});

// Authoritative Tick Loop (60Hz)
setInterval(() => {
    matchManager.update();
}, 1000 / 60);

server.listen(PORT, '0.0.0.0', () => {
    console.log(`VOIDFALL Server running on http://localhost:${PORT}`);
    console.log(`LAN Access: http://<your-ip>:${PORT}`);
});
