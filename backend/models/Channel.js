import { ObjectId } from 'mongodb';

export class Channel {
    constructor(db) {
        this.collection = db.collection('channels');
    }

    async create(channelData) {
        const { name, description, createdBy } = channelData;

        const existing = await this.collection.findOne({ name });
        if (existing) {
            throw new Error('Channel already exists');
        }

        const result = await this.collection.insertOne({
            name,
            description: description || '',
            members: [createdBy],
            createdBy,
            createdAt: new Date()
        });

        return {
            _id: result.insertedId,
            name,
            description,
            members: [createdBy],
            createdBy,
            createdAt: new Date()
        };
    }

    async findAll() {
        return await this.collection.find({}).toArray();
    }

    async findById(id) {
        return await this.collection.findOne({ _id: new ObjectId(id) });
    }

    async addMember(channelId, userId) {
        const { ObjectId } = await import('mongodb');
        return await this.collection.updateOne(
            { _id: new ObjectId(channelId) },
            { $addToSet: { members: userId } }
        );
    }

    async removeMember(channelId, userId) {
        const { ObjectId } = await import('mongodb');
        return await this.collection.updateOne(
            { _id: new ObjectId(channelId) },
            { $pull: { members: userId } }
        );
    }

    async getMembers(channelId) {
        const { ObjectId } = await import('mongodb');
        const channel = await this.collection.findOne(
            { _id: new ObjectId(channelId) },
            { projection: { members: 1 } }
        );
        return channel ? channel.members : [];
    }
}
