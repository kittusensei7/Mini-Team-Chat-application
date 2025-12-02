import { Message } from '../models/Message.js';
import { User } from '../models/User.js';

const onlineUsers = new Map();

export const setupSocketHandlers = (io, db) => {
    const messageModel = new Message(db);
    const userModel = new User(db);

    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);

        socket.on('user_online', async (userId) => {
            socket.userId = userId;

            if (!onlineUsers.has(userId)) {
                onlineUsers.set(userId, new Set());
            }
            onlineUsers.get(userId).add(socket.id);

            const user = await userModel.findById(userId);

            const onlineUserIds = Array.from(onlineUsers.keys());
            io.emit('online_users', onlineUserIds);

            console.log(`User ${user?.username} is online. Total online: ${onlineUsers.size}`);
        });

        socket.on('join_channel', (channelId) => {
            socket.join(channelId);
            console.log(`Socket ${socket.id} joined channel ${channelId}`);
        });

        socket.on('leave_channel', (channelId) => {
            socket.leave(channelId);
            console.log(`Socket ${socket.id} left channel ${channelId}`);
        });

        socket.on('send_message', async (messageData) => {
            try {
                const { content, sender, channelId } = messageData;

                const message = await messageModel.create({
                    content,
                    sender,
                    channelId
                });

                io.to(channelId).emit('new_message', message);
            } catch (error) {
                console.error('Error sending message:', error);
                socket.emit('error', { message: 'Failed to send message' });
            }
        });

        socket.on('disconnect', () => {
            if (socket.userId) {
                const userSockets = onlineUsers.get(socket.userId);
                if (userSockets) {
                    userSockets.delete(socket.id);

                    if (userSockets.size === 0) {
                        onlineUsers.delete(socket.userId);
                    }
                }

                const onlineUserIds = Array.from(onlineUsers.keys());
                io.emit('online_users', onlineUserIds);
            }

            console.log('User disconnected:', socket.id);
        });
    });
};
