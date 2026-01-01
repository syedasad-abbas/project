const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Simple route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Rooms
const rooms = new Set(['general', 'random']);

io.on('connection', (socket) => {
    console.log('A user connected');

    // Store username
    socket.username = 'Anonymous';

    // Join default room
    socket.join('general');

    // Chat messages
    socket.on('chat message', (data) => {
        const room = Array.from(socket.rooms).find(r => r !== socket.id) || 'general';
        io.to(room).emit('chat message', {
            username: socket.username,
            message: data.message || data, // support both string and object
            timestamp: new Date().toISOString(),
            room: room
        });
    });

    // Change username
    socket.on('set username', (username) => {
        const oldUsername = socket.username;
        socket.username = username || 'Anonymous';
        io.emit('user joined', {
            oldUsername: oldUsername,
            newUsername: socket.username
        });
    });

    // Join a room
    socket.on('join room', (room) => {
        // Leave all rooms except socket.id
        socket.rooms.forEach(r => {
            if (r !== socket.id) socket.leave(r);
        });

        // Join new room
        socket.join(room);
        socket.emit('joined room', room);

        // Notify others in room
        socket.to(room).emit('room message', {
            username: 'System',
            message: `${socket.username} has joined the room`,
            timestamp: new Date().toISOString()
        });
    });

    // Create a room
    socket.on('create room', (roomName) => {
        if (!rooms.has(roomName)) {
            rooms.add(roomName);
            io.emit('room created', roomName);
        }
    });

    // Disconnect
    socket.on('disconnect', () => {
        console.log('A user disconnected');
        io.emit('user left', { username: socket.username });
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
