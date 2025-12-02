# Frontend - Chat Application UI

React + Vite frontend with real-time messaging capabilities.

## Features

- React 18 with modern hooks
- Vite for fast development and builds
- React Router for navigation
- Socket.IO client for real-time updates
- Modern design with glassmorphism
- Responsive layout
- Date formatting with date-fns

## Project Structure

```
src/
├── components/
│   ├── ChannelList.jsx      # Channel sidebar
│   ├── MessageList.jsx      # Message display with pagination
│   └── OnlineUsers.jsx      # Online presence indicator
├── pages/
│   ├── Login.jsx            # Login page
│   ├── Signup.jsx           # Signup page
│   └── Chat.jsx             # Main chat interface
├── services/
│   ├── api.js               # REST API client
│   └── socket.js            # WebSocket client
├── App.jsx                  # Main app with routing
├── main.jsx                 # Entry point
└── index.css                # Design system
```

## Design System

The app uses a modern design system with:
- **Dark mode** theme
- **Glassmorphism** effects
- **Custom CSS properties** for theming
- **Smooth animations** and transitions
- **Inter font** from Google Fonts
- **Vibrant gradients** (indigo/purple)

### Color Palette
- Primary: `#6366f1` (Indigo)
- Secondary: `#8b5cf6` (Purple)
- Success: `#10b981` (Green)
- Background: Dark grays

## Components

### ChannelList
Displays available channels with create button.

### MessageList
Shows messages grouped by date with pagination support.

### OnlineUsers
Displays currently online users with presence indicators.

### Pages
- **Login/Signup**: Authentication forms
- **Chat**: Main interface with channels, messages, and input

## Local Development

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

3. Start dev server:
```bash
npm run dev
```

App runs on `http://localhost:5173`

## Build for Production

```bash
npm run build
```

Output in `dist/` folder.

## Deployment (Vercel)

1. Push code to GitHub
2. Import project on Vercel
3. Set root directory to `frontend`
4. Add environment variables:
   - `VITE_API_URL`: Backend URL
   - `VITE_SOCKET_URL`: Backend URL
5. Deploy

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `https://backend.onrender.com` |
| `VITE_SOCKET_URL` | WebSocket server URL | `https://backend.onrender.com` |

## Key Features Implementation

### Authentication
- JWT stored in localStorage
- Auto-verification on app load
- Protected routes

### Real-time Messaging
- Socket.IO connection on login
- Auto-reconnection handling
- Room-based messaging

### Message Pagination
- Load 50 messages initially
- "Load More" button for older messages
- Maintains scroll position

### Online Presence
- Tracks users across multiple tabs
- Real-time updates
- Visual indicators
