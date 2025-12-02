import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import dns from 'dns';
import { promisify } from 'util';

dotenv.config();

const resolveSrv = promisify(dns.resolveSrv);

async function debugConnection() {
    const uri = process.env.MONGODB_URI;
    console.log('🔍 Starting MongoDB Connection Debugger');
    console.log('----------------------------------------');

    if (!uri) {
        console.error('❌ Error: MONGODB_URI is undefined in .env file');
        return;
    }

    // 1. Parse URI
    console.log('1. Checking URI format...');
    try {
        const url = new URL(uri.replace('mongodb+srv://', 'http://'));
        console.log('   ✅ URI seems valid');
        console.log(`   Host: ${url.hostname}`);
        console.log(`   Username: ${url.username ? '***' : 'Missing'}`);
    } catch (e) {
        console.log('   ⚠️ Could not parse URI with URL module (normal for some mongo strings)');
    }

    // 2. DNS Check
    console.log('\n2. Testing DNS Resolution...');
    try {
        const hostname = uri.split('@')[1].split('/')[0];
        console.log(`   Resolving ${hostname}...`);
        // For SRV records
        if (uri.includes('mongodb+srv://')) {
            const addresses = await resolveSrv(`_mongodb._tcp.${hostname}`);
            console.log('   ✅ SRV Record found:', addresses);
        } else {
            console.log('   ℹ️ Not an SRV string, skipping SRV lookup');
        }
    } catch (e) {
        console.error('   ❌ DNS Lookup failed:', e.message);
        console.log('   👉 This usually means your internet is blocking the connection or the hostname is wrong.');
    }

    // 3. Connection Attempt
    console.log('\n3. Attempting MongoDB Connection...');
    const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 10000,
        socketTimeoutMS: 45000,
    });

    try {
        console.log('   Connecting...');
        await client.connect();
        console.log('   ✅ Connected successfully!');

        const db = client.db();
        const result = await db.command({ ping: 1 });
        console.log('   ✅ Database Ping Result:', result);

    } catch (error) {
        console.error('\n❌ CONNECTION FAILED');
        console.error('-------------------');
        console.error('Error Name:', error.name);
        console.error('Error Message:', error.message);

        if (error.message.includes('SSL') || error.message.includes('tls')) {
            console.log('\n🚨 DIAGNOSIS: SSL/TLS ERROR');
            console.log('This is 99% likely caused by MongoDB Atlas security settings.');
            console.log('\n👉 SOLUTION 1: IP WHITELIST');
            console.log('   1. Go to MongoDB Atlas Dashboard');
            console.log('   2. Click "Network Access" in the sidebar');
            console.log('   3. Click "Add IP Address"');
            console.log('   4. Select "Allow Access from Anywhere" (0.0.0.0/0)');
            console.log('   5. Click Confirm and wait 1-2 minutes');

            console.log('\n👉 SOLUTION 2: CLUSTER PAUSED');
            console.log('   1. Check if your free tier cluster is "Paused"');
            console.log('   2. Click "Resume" if needed');
        }
    } finally {
        await client.close();
    }
}

debugConnection();
