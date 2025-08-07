const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Store connected users
const users = new Map();

// Store message history
const messageHistory = [];
const MAX_MESSAGES = 50;

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Handle user joining
    socket.on('user-join', (username) => {
        console.log('User join event received:', { socketId: socket.id, username: username });
        users.set(socket.id, username);
        socket.broadcast.emit('user-joined', username);
        io.emit('user-list', Array.from(users.values()));
        console.log(`${username} joined the chat`);
        console.log('Current users:', Array.from(users.values()));
    });

    // Handle chat history request
    socket.on('request-chat-history', () => {
        const username = users.get(socket.id);
        if (username) {
            console.log(`Sending chat history to ${username}`);
            socket.emit('chat-history', messageHistory);
        }
    });

    // Handle chat messages
    socket.on('chat-message', (message) => {
        const username = users.get(socket.id);
        if (username) {
            const messageData = {
                username: username,
                message: message,
                timestamp: new Date().toLocaleTimeString()
            };
            
            // Store message in history
            messageHistory.push(messageData);
            
            // Keep history size manageable
            if (messageHistory.length > MAX_MESSAGES) {
                messageHistory.shift(); // Remove oldest message
            }
            
            io.emit('chat-message', messageData);
            console.log(`${username}: ${message}`);
        }
    });

    // Handle typing indicator
    socket.on('typing', (isTyping) => {
        const username = users.get(socket.id);
        if (username) {
            socket.broadcast.emit('typing', { username, isTyping });
        }
    });

    // Handle image sharing
    socket.on('chat-image', (imageData) => {
        const username = users.get(socket.id);
        if (username) {
            const completeImageData = {
                username: username,
                data: imageData.data,
                filename: imageData.filename,
                size: imageData.size,
                timestamp: new Date().toLocaleTimeString()
            };
            
            // Store image in history (but limit the data size for storage)
            const historyData = {
                username: username,
                message: `[Image: ${imageData.filename}]`,
                timestamp: completeImageData.timestamp,
                type: 'image',
                filename: imageData.filename,
                data: imageData.data
            };
            
            messageHistory.push(historyData);
            
            // Keep history size manageable
            if (messageHistory.length > MAX_MESSAGES) {
                messageHistory.shift();
            }
            
            io.emit('chat-image', completeImageData);
            console.log(`${username} shared image: ${imageData.filename}`);
        }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        const username = users.get(socket.id);
        if (username) {
            users.delete(socket.id);
            socket.broadcast.emit('user-left', username);
            io.emit('user-list', Array.from(users.values()));
            console.log(`${username} left the chat`);
        }
        console.log('User disconnected:', socket.id);
    });
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Serve test page for debugging
app.get('/test', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'test.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Chat server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser`);
});
    