import express from 'express';
import { Channel } from '../models/Channel.js';
import { authMiddleware } from '../middleware/auth.js';

export const createChannelRoutes = (db) => {
    const router = express.Router();
    const channelModel = new Channel(db);

    router.get('/', authMiddleware, async (req, res) => {
        try {
            const channels = await channelModel.findAll();
            res.json(channels);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.post('/', authMiddleware, async (req, res) => {
        try {
            const { name, description } = req.body;

            if (!name) {
                return res.status(400).json({ error: 'Channel name is required' });
            }

            const channel = await channelModel.create({
                name,
                description,
                createdBy: req.user.id
            });

            res.status(201).json(channel);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Join channel
    router.post('/:id/join', authMiddleware, async (req, res) => {
        try {
            await channelModel.addMember(req.params.id, req.user.id);
            res.json({ message: 'Joined channel successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Leave channel
    router.post('/:id/leave', authMiddleware, async (req, res) => {
        try {
            await channelModel.removeMember(req.params.id, req.user.id);
            res.json({ message: 'Left channel successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Get channel members
    router.get('/:id/members', authMiddleware, async (req, res) => {
        try {
            const members = await channelModel.getMembers(req.params.id);
            res.json(members);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    return router;
};
