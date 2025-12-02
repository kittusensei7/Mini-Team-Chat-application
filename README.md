# Mini Team Chat Application

A real-time team chat application similar to Slack, built with modern web technologies. Features include instant messaging, channels, user authentication, online presence tracking, and message pagination.

![TeamChat](https://img.shields.io/badge/Status-Ready%20to%20Deploy-success)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🌟 Features

### Core Features
- ✅ **User Authentication** - Secure signup/login with JWT tokens
- ✅ **Real-time Messaging** - Instant message delivery using WebSockets
- ✅ **Channels** - Create, join, and leave channels
- ✅ **Online Presence** - See who's currently online
- ✅ **Message History** - Paginated message loading
- ✅ **Persistent Sessions** - Stay logged in on page refresh

### Technical Highlights
- 🚀 Real-time WebSocket communication
- 🎨 Modern, premium UI with glassmorphism effects
- 📱 Responsive design
- 🔐 Secure authentication with bcrypt password hashing
- 💾 MongoDB for data persistence
- ⚡ Optimized pagination for large message histories

## 🛠️ Tech Stack

**Frontend:**
- React 18
- Vite
- React Router
- Socket.IO Client
- Modern CSS with custom properties

**Backend:**
- Node.js
- Express
- Socket.IO
- MongoDB
- JWT Authentication
- bcryptjs

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB Atlas account (free tier)
- npm or yarn

## 🚀 Quick Start

### 1. Clone and Install

```bash
cd "Mini Team Chat Application"

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Set Up Environment Variables

**Backend** (`backend/.env`):
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key_change_this
PORT=5000
FRONTEND_URL=http://localhost:5173
```

**Frontend** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Set Up MongoDB

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (free tier M0)
3. Add a database user
4. Whitelist your IP address (or use 0.0.0.0/0 for testing)
5. Get your connection string and add it to `backend/.env`

### 4. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Access the app at: `http://localhost:5173`

## 📡 Deployment

### MongoDB Atlas (Database)
1. Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free M0 cluster
3. Configure database access and network access
4. Copy connection string for deployment

### Render (Backend)
1. Sign up at [Render](https://render.com)
2. Create a new **Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Build Command:** `cd backend && npm install`
   - **Start Command:** `cd backend && npm start`
   - **Environment Variables:** Add all from `backend/.env`
5. Deploy and copy the backend URL

### Vercel (Frontend)
1. Sign up at [Vercel](https://vercel.com)
2. Import your GitHub repository
3. Configure:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Environment Variables:** 
     - `VITE_API_URL`: Your Render backend URL
     - `VITE_SOCKET_URL`: Your Render backend URL
4. Deploy

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Create new user account |
| POST | `/api/auth/login` | Login and get JWT token |
| GET | `/api/auth/verify` | Verify JWT token validity |

### Channel Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/channels` | Get all channels |
| POST | `/api/channels` | Create new channel |
| POST | `/api/channels/:id/join` | Join a channel |
| POST | `/api/channels/:id/leave` | Leave a channel |
| GET | `/api/channels/:id/members` | Get channel members |

### Message Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/messages/:channelId?page=1&limit=50` | Get paginated messages |

### WebSocket Events

**Client → Server:**
- `user_online` - User comes online
- `join_channel` - Join a channel room
- `leave_channel` - Leave a channel room
- `send_message` - Send a message

**Server → Client:**
- `online_users` - Broadcast online user list
- `new_message` - New message in channel

## 🎨 Screenshots

The application features a modern, premium design with:
- Dark mode theme
- Glassmorphism effects
- Smooth animations
- Vibrant color gradients
- Responsive layout

## 🔧 Development

### Backend Structure
```
backend/
├── models/          # MongoDB models
├── routes/          # API routes
├── middleware/      # Auth middleware
├── socket/          # WebSocket handlers
└── server.js        # Main server file
```

### Frontend Structure
```
frontend/
├── src/
│   ├── components/  # React components
│   ├── pages/       # Page components
│   ├── services/    # API & Socket services
│   └── index.css    # Design system
```

## 🐛 Troubleshooting

**MongoDB Connection Issues:**
- Verify connection string is correct
- Check IP whitelist in MongoDB Atlas
- Ensure database user has proper permissions

**WebSocket Connection Failed:**
- Check CORS configuration
- Verify `FRONTEND_URL` in backend `.env`
- Ensure backend is running before frontend

**Cannot Send Messages:**
- Verify you're logged in
- Check browser console for errors
- Ensure you've joined the channel

## 📝 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🙏 Acknowledgments

Built with modern web technologies and best practices. Special attention to:
- Real-time architecture
- Security best practices
- User experience
- Code organization

---

**Ready to deploy?** Follow the deployment guide above and share your live URLs!

## 🔗 Deployed Application Links

Once deployed, update these:
- **Frontend URL:** `https://your-app.vercel.app`
- **Backend URL:** `https://your-backend.onrender.com`
