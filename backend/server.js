import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import { createAuthRoutes } from './routes/auth.js';
import { createChannelRoutes } from './routes/channels.js';
import { createMessageRoutes } from './routes/messages.js';
import { setupSocketHandlers } from './socket/handlers.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        methods: ['GET', 'POST']
    }
});

app.use(cors());
app.use(express.json());

const mongoClient = new MongoClient(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
});
let db;

async function connectDB() {
    try {
        await mongoClient.connect();
        db = mongoClient.db('chatapp');
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    }
}

await connectDB();

// Routes
app.use('/api/auth', createAuthRoutes(db));
app.use('/api/channels', createChannelRoutes(db));
app.use('/api/messages', createMessageRoutes(db));

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

// Setup Socket.IO handlers
setupSocketHandlers(io, db);

// Start server
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('Shutting down gracefully...');
    await mongoClient.close();
    process.exit(0);
});
