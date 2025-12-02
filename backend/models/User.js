import bcrypt from 'bcryptjs';
import { ObjectId } from 'mongodb';

export class User {
  constructor(db) {
    this.collection = db.collection('users');
  }

  async create(userData) {
    const { username, email, password } = userData;

    const existingUser = await this.collection.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      throw new Error('User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await this.collection.insertOne({
      username,
      email,
      password: hashedPassword,
      createdAt: new Date()
    });

    return {
      _id: result.insertedId,
      username,
      email
    };
  }

  async findByEmail(email) {
    return await this.collection.findOne({ email });
  }

  async findById(id) {
    return await this.collection.findOne({ _id: new ObjectId(id) });
  }

  async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  async findAll() {
    return await this.collection.find({}, {
      projection: { password: 0 }
    }).toArray();
  }
}
