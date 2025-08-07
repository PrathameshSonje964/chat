// DOM elements
const loginScreen = document.getElementById('login-screen');
const chatScreen = document.getElementById('chat-screen');
const usernameInput = document.getElementById('username-input');
const joinBtn = document.getElementById('join-btn');
const leaveBtn = document.getElementById('leave-btn');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const messagesContainer = document.getElementById('messages-container');
const usersList = document.getElementById('users-list');
const userCount = document.getElementById('user-count');
const currentUser = document.getElementById('current-user');
const typingIndicator = document.getElementById('typing-indicator');
const typingText = document.getElementById('typing-text');
const fileInput = document.getElementById('file-input');
const fileBtn = document.getElementById('file-btn');
const themeToggle = document.getElementById('theme-toggle');

// Debug: Check if all elements are found
console.log('DOM Elements found:', {
    loginScreen: !!loginScreen,
    chatScreen: !!chatScreen,
    usernameInput: !!usernameInput,
    joinBtn: !!joinBtn,
    leaveBtn: !!leaveBtn,
    messageInput: !!messageInput,
    sendBtn: !!sendBtn,
    messagesContainer: !!messagesContainer,
    usersList: !!usersList,
    userCount: !!userCount,
    currentUser: !!currentUser,
    typingIndicator: !!typingIndicator,
    typingText: !!typingText,
    fileInput: !!fileInput,
    fileBtn: !!fileBtn,
    themeToggle: !!themeToggle
});

// Socket.IO connection
const socket = io();

// App state
let currentUsername = '';
let typingTimeout = null;

// Initialize the app
function init() {
    console.log('Initializing chat app...');
    setupEventListeners();
    initializeTheme();
    focusUsernameInput();
    console.log('Chat app initialized successfully');
}

// Initialize theme from localStorage
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        themeToggle.title = 'Switch to Dark Theme';
    } else {
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        themeToggle.title = 'Switch to Light Theme';
    }
}

// Setup event listeners
function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Login events
    joinBtn.addEventListener('click', handleJoin);
    usernameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleJoin();
    });

    // Chat events
    leaveBtn.addEventListener('click', handleLeave);
    sendBtn.addEventListener('click', handleSendMessage);
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    });

    // File sharing events
    fileBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);

    // Theme toggle events
    themeToggle.addEventListener('click', handleThemeToggle);

    // Typing indicator
    messageInput.addEventListener('input', handleTyping);

    // Socket events
    setupSocketEvents();
    console.log('Event listeners setup complete');
}

// Setup Socket.IO event listeners
function setupSocketEvents() {
    console.log('Setting up Socket.IO events...');
    
    // Connection events
    socket.on('connect', () => {
        console.log('Connected to server');
    });

    socket.on('disconnect', () => {
        console.log('Disconnected from server');
        showSystemMessage('Connection lost. Trying to reconnect...');
    });

    // Chat events
    socket.on('user-joined', (username) => {
        console.log('User joined:', username);
        showSystemMessage(`${username} joined the chat`);
    });

    socket.on('user-left', (username) => {
        console.log('User left:', username);
        showSystemMessage(`${username} left the chat`);
    });

    socket.on('chat-message', (messageData) => {
        console.log('Received message:', messageData);
        addMessage(messageData);
    });

    socket.on('user-list', (users) => {
        console.log('Updated user list:', users);
        updateUsersList(users);
        updateUserCount(users.length);
    });

    socket.on('typing', (data) => {
        if (data.username !== currentUsername) {
            showTypingIndicator(data.username, data.isTyping);
        }
    });

    socket.on('chat-image', (imageData) => {
        console.log('Received image:', imageData);
        addImageMessage(imageData);
    });
    
    console.log('Socket.IO events setup complete');
}

// Handle user joining
function handleJoin() {
    console.log('Handle join called');
    const username = usernameInput.value.trim();
    console.log('Username entered:', username);
    
    if (!username) {
        console.log('No username provided');
        alert('Please enter a username');
        return;
    }

    if (username.length > 20) {
        console.log('Username too long');
        alert('Username must be 20 characters or less');
        return;
    }

    console.log('Joining chat with username:', username);
    currentUsername = username;
    socket.emit('user-join', username);
    
    // Request chat history
    socket.emit('request-chat-history');
    
    // Switch to chat screen
    loginScreen.classList.add('hidden');
    chatScreen.classList.remove('hidden');
    
    // Update UI
    currentUser.textContent = `Logged in as: ${username}`;
    messageInput.focus();
    
    // Clear login form
    usernameInput.value = '';
    console.log('Successfully joined chat');
}

// Handle user leaving
function handleLeave() {
    socket.disconnect();
    currentUsername = '';
    
    // Switch back to login screen
    chatScreen.classList.add('hidden');
    loginScreen.classList.remove('hidden');
    
    // Clear chat
    messagesContainer.innerHTML = '';
    usersList.innerHTML = '';
    userCount.textContent = '0 users online';
    
    // Reconnect socket
    socket.connect();
    focusUsernameInput();
}

// Handle sending messages
function handleSendMessage() {
    const message = messageInput.value.trim();
    
    if (!message) return;
    
    socket.emit('chat-message', message);
    messageInput.value = '';
    
    // Stop typing indicator
    socket.emit('typing', false);
    hideTypingIndicator();
}

// Handle file selection
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Check if file is an image
    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }
    
    // Check file size (limit to 5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
    }
    
    // Read file as base64
    const reader = new FileReader();
    reader.onload = function(e) {
        const imageData = {
            type: 'image',
            data: e.target.result,
            filename: file.name,
            size: file.size
        };
        
        socket.emit('chat-image', imageData);
        console.log('Image sent:', file.name);
    };
    
    reader.readAsDataURL(file);
    
    // Clear the input
    fileInput.value = '';
}

// Handle typing indicator
function handleTyping() {
    if (typingTimeout) {
        clearTimeout(typingTimeout);
    }
    
    socket.emit('typing', true);
    
    typingTimeout = setTimeout(() => {
        socket.emit('typing', false);
    }, 1000);
}

// Add message to chat
function addMessage(messageData) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${messageData.username === currentUsername ? 'own' : 'other'}`;
    
    messageDiv.innerHTML = `
        <div class="message-header">
            <span class="message-username">${escapeHtml(messageData.username)}</span>
            <span class="message-time">${messageData.timestamp}</span>
        </div>
        <div class="message-content">${escapeHtml(messageData.message)}</div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    scrollToBottom();
}

// Add image message to chat
function addImageMessage(imageData) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${imageData.username === currentUsername ? 'own' : 'other'}`;
    
    const img = document.createElement('img');
    img.src = imageData.data;
    img.className = 'message-image';
    img.alt = imageData.filename;
    img.title = `${imageData.filename} (${formatFileSize(imageData.size)})`;
    
    // Add click to view full size
    img.addEventListener('click', () => {
        window.open(imageData.data, '_blank');
    });
    
    messageDiv.innerHTML = `
        <div class="message-header">
            <span class="message-username">${escapeHtml(imageData.username)}</span>
            <span class="message-time">${imageData.timestamp}</span>
        </div>
        <div class="message-content">
            <i class="fas fa-image"></i> Shared an image: ${escapeHtml(imageData.filename)}
        </div>
    `;
    
    messageDiv.querySelector('.message-content').appendChild(img);
    messagesContainer.appendChild(messageDiv);
    scrollToBottom();
}

// Show system message
function showSystemMessage(message) {
    const systemDiv = document.createElement('div');
    systemDiv.className = 'system-message';
    systemDiv.textContent = message;
    
    messagesContainer.appendChild(systemDiv);
    scrollToBottom();
}

// Update users list
function updateUsersList(users) {
    usersList.innerHTML = '';
    
    users.forEach(username => {
        const userDiv = document.createElement('div');
        userDiv.className = 'user-item';
        userDiv.textContent = username;
        usersList.appendChild(userDiv);
    });
}

// Update user count
function updateUserCount(count) {
    userCount.textContent = `${count} user${count !== 1 ? 's' : ''} online`;
}

// Show typing indicator
function showTypingIndicator(username, isTyping) {
    if (isTyping) {
        typingText.textContent = `${username} is typing...`;
        typingIndicator.classList.remove('hidden');
    } else {
        hideTypingIndicator();
    }
}

// Hide typing indicator
function hideTypingIndicator() {
    typingIndicator.classList.add('hidden');
}

// Scroll to bottom of messages
function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Focus username input
function focusUsernameInput() {
    usernameInput.focus();
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Handle theme toggle
function handleThemeToggle() {
    document.body.classList.toggle('light-theme');
    
    if (document.body.classList.contains('light-theme')) {
        localStorage.setItem('theme', 'light');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        themeToggle.title = 'Switch to Dark Theme';
    } else {
        localStorage.setItem('theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        themeToggle.title = 'Switch to Light Theme';
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Handle page visibility change
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Page is hidden, stop typing indicator
        if (typingTimeout) {
            clearTimeout(typingTimeout);
            socket.emit('typing', false);
        }
    }
});

// Handle beforeunload
window.addEventListener('beforeunload', () => {
    if (currentUsername) {
        socket.emit('typing', false);
    }
});
// Handle chat history
socket.on('chat-history', (history) => {
    console.log('Received chat history:', history);
    messagesContainer.innerHTML = ''; // Clear current messages
    
    history.forEach(msg => {
        if (msg.type === 'image') {
            // Handle image messages
            addImageMessage({
                username: msg.user || msg.username,
                data: msg.data,
                filename: msg.filename,
                size: msg.size,
                timestamp: msg.time || msg.timestamp
            });
        } else {
            // Handle text messages
            addMessage({
                username: msg.user || msg.username,
                message: msg.text || msg.message,
                timestamp: msg.time || msg.timestamp
            });
        }
    });
    
    console.log('Chat history loaded successfully');
});

