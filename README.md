# Real-Time Chat Application

A modern, real-time chat application built with Node.js, Express, and Socket.IO. Features a beautiful, responsive UI with real-time messaging, user presence, and typing indicators.

## Features

- 🚀 **Real-time messaging** with Socket.IO
- 👥 **User presence** - see who's online
- ⌨️ **Typing indicators** - know when someone is typing
- 📱 **Responsive design** - works on desktop and mobile
- 🎨 **Modern UI** - beautiful gradient design with smooth animations
- 🔒 **XSS protection** - secure message handling
- ⚡ **Fast and lightweight** - optimized for performance

## Screenshots

The application features:
- **Login Screen**: Clean username entry interface
- **Chat Interface**: Modern chat layout with sidebar showing online users
- **Message Bubbles**: Different styles for own vs other messages
- **System Messages**: Notifications for user join/leave events
- **Typing Indicators**: Animated dots showing when someone is typing

## Installation

1. **Clone or download** the project files
2. **Install dependencies**:
   ```bash
   npm install
   ```

## Running the Application

### Development Mode (with auto-restart)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3000` by default.

## Usage

1. **Open your browser** and navigate to `http://localhost:3000`
2. **Enter a username** (max 20 characters) and click "Join Chat"
3. **Start chatting!** Type messages and press Enter or click the send button
4. **See who's online** in the sidebar on the right
5. **Watch for typing indicators** when others are typing
6. **Leave the chat** using the "Leave" button to return to the login screen

## Project Structure

```
chat-app/
│
├── public/
│   ├── index.html      # Main HTML file
│   ├── style.css       # Modern CSS styling
│   └── script.js       # Client-side JavaScript
│
├── server.js           # Express + Socket.IO server
├── package.json        # Dependencies and scripts
└── README.md          # This file
```

## Technical Details

### Backend (server.js)
- **Express.js** server serving static files
- **Socket.IO** for real-time bidirectional communication
- **User management** with Map data structure
- **Event handling** for join, leave, message, and typing events

### Frontend (public/)
- **Vanilla JavaScript** for client-side functionality
- **Socket.IO client** for real-time communication
- **Responsive CSS** with modern design patterns
- **Font Awesome** icons for enhanced UI

### Key Features Implementation
- **Real-time messaging**: Messages appear instantly for all connected users
- **User presence**: Tracks and displays online users
- **Typing indicators**: Shows when users are typing with animated dots
- **System messages**: Automatic notifications for user events
- **Responsive design**: Adapts to different screen sizes
- **Security**: XSS protection through HTML escaping

## Customization

### Changing the Port
Edit the `PORT` variable in `server.js`:
```javascript
const PORT = process.env.PORT || 3000;
```

### Styling
Modify `public/style.css` to customize colors, fonts, and layout.

### Features
Add new features by extending the Socket.IO event handlers in both `server.js` and `public/script.js`.

## Dependencies

- **express**: Web framework for Node.js
- **socket.io**: Real-time bidirectional communication
- **nodemon**: Development dependency for auto-restart (dev mode)

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## License

This project is open source and available under the ISC License.

## Contributing

Feel free to fork this project and submit pull requests for improvements! 