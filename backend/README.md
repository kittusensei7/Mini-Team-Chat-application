# Backend - Chat Application Server

Express + Socket.IO + MongoDB backend for the team chat application.

## Features

- RESTful API with Express.js
- Real-time WebSocket communication via Socket.IO
- JWT-based authentication
- MongoDB data persistence
- Password hashing with bcrypt
- CORS enabled for frontend integration

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify` - Verify JWT token

### Channels
- `GET /api/channels` - Get all channels
- `POST /api/channels` - Create channel
- `POST /api/channels/:id/join` - Join channel
- `POST /api/channels/:id/leave` - Leave channel
- `GET /api/channels/:id/members` - Get members

### Messages
- `GET /api/messages/:channelId?page=1&limit=50` - Get paginated messages

## WebSocket Events

### Client → Server
- `user_online(userId)` - Mark user as online
- `join_channel(channelId)` - Join channel room
- `leave_channel(channelId)` - Leave channel room
- `send_message(messageData)` - Send message

### Server → Client
- `online_users(userIds[])` - Online users update
- `new_message(message)` - New message broadcast

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  createdAt: Date
}
```

### Channels Collection
```javascript
{
  _id: ObjectId,
  name: String (unique),
  description: String,
  members: [userId],
  createdBy: userId,
  createdAt: Date
}
```

### Messages Collection
```javascript
{
  _id: ObjectId,
  content: String,
  sender: {
    id: userId,
    username: String
  },
  channelId: String,
  timestamp: Date
}
```

## Local Development

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```env
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-secret-key
PORT=5000
FRONTEND_URL=http://localhost:5173
```

3. Start server:
```bash
npm start
```

Server runs on `http://localhost:5000`

## Deployment (Render)

1. Push code to GitHub
2. Create new Web Service on Render
3. Set build command: `cd backend && npm install`
4. Set start command: `cd backend && npm start`
5. Add environment variables
6. Deploy

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/chatapp` |
| `JWT_SECRET` | Secret for JWT signing | `your-random-secret-key` |
| `PORT` | Server port | `5000` |
| `FRONTEND_URL` | Frontend URL for CORS | `https://your-app.vercel.app` |
