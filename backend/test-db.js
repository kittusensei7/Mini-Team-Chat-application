import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const uri = process.env.MONGODB_URI;

console.log('Testing MongoDB connection...');
console.log('URI length:', uri ? uri.length : 0);
// Don't log the full URI to avoid exposing credentials in logs, but log the cluster part
if (uri) {
    const clusterPart = uri.split('@')[1];
    console.log('Targeting cluster:', clusterPart ? clusterPart.split('/')[0] : 'unknown');
}

const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000,
    tlsAllowInvalidCertificates: true, // TESTING ONLY: Try to bypass SSL validation
});

async function run() {
    try {
        await client.connect();
        console.log("✅ Successfully connected to MongoDB!");
        const db = client.db('admin');
        const result = await db.command({ ping: 1 });
        console.log("✅ Ping result:", result);
    } catch (err) {
        console.error("❌ Connection failed!");
        console.error("Error name:", err.name);
        console.error("Error message:", err.message);
        console.error("Full error:", JSON.stringify(err, null, 2));

        if (err.message.includes('SSL') || err.message.includes('tls')) {
            console.log("\n💡 TIP: This looks like a network/SSL issue. Check:");
            console.log("1. IP Whitelist in MongoDB Atlas (Network Access -> Add IP -> Allow Anywhere)");
            console.log("2. Are you on a VPN or corporate firewall? (Try disconnecting)");
            console.log("3. Is the cluster paused in Atlas?");
        }
    } finally {
        await client.close();
    }
}

run();
