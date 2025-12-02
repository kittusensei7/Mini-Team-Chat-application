import express from 'express';
import { Message } from '../models/Message.js';
import { authMiddleware } from '../middleware/auth.js';

export const createMessageRoutes = (db) => {
    const router = express.Router();
    const messageModel = new Message(db);

    router.get('/:channelId', authMiddleware, async (req, res) => {
        try {
            const { channelId } = req.params;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 50;

            const messages = await messageModel.findByChannel(channelId, page, limit);
            const total = await messageModel.countByChannel(channelId);

            res.json({
                messages,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit)
                }
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    return router;
};
