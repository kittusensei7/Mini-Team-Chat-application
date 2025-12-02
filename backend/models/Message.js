export class Message {
    constructor(db) {
        this.collection = db.collection('messages');
    }

    async create(messageData) {
        const { content, sender, channelId } = messageData;

        const result = await this.collection.insertOne({
            content,
            sender: {
                id: sender.id,
                username: sender.username
            },
            channelId,
            timestamp: new Date()
        });

        return {
            _id: result.insertedId,
            content,
            sender,
            channelId,
            timestamp: new Date()
        };
    }

    async findByChannel(channelId, page = 1, limit = 50) {
        const skip = (page - 1) * limit;

        const messages = await this.collection
            .find({ channelId })
            .sort({ timestamp: -1 })
            .skip(skip)
            .limit(limit)
            .toArray();

        // Return in chronological order
        return messages.reverse();
    }

    async countByChannel(channelId) {
        return await this.collection.countDocuments({ channelId });
    }
}
