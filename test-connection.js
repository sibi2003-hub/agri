// Test database connections
// Load environment variables manually
const fs = require('fs');
const path = require('path');

// Parse .env.local file
try {
  const envFile = fs.readFileSync(path.join(__dirname, '.env.local'), 'utf8');
  envFile.split('\n').forEach(line => {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      const value = match[2].trim();
      process.env[key] = value;
    }
  });
} catch (error) {
  console.log('⚠️  Could not load .env.local');
}

async function testMongoDB() {
  console.log('\n📊 Testing MongoDB Connection...');
  console.log('================================');
  
  if (!process.env.MONGODB_URI) {
    console.log('❌ MONGODB_URI not configured in .env.local');
    return false;
  }
  
  // Hide sensitive parts of URI
  const uri = process.env.MONGODB_URI;
  const hiddenUri = uri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@');
  console.log(`URI: ${hiddenUri.substring(0, 70)}...`);
  
  try {
    const { MongoClient } = require('mongodb');
    const client = new MongoClient(process.env.MONGODB_URI);
    
    await client.connect();
    await client.db().admin().ping();
    
    console.log('✅ MongoDB connected successfully!');
    console.log(`📦 Database: ${client.db().databaseName}`);
    
    await client.close();
    return true;
  } catch (error) {
    console.log('❌ MongoDB connection failed:');
    console.log(`   ${error.message}`);
    
    if (error.message.includes('authentication')) {
      console.log('\n💡 Fix: Check your username and password in MONGODB_URI');
    } else if (error.message.includes('network')) {
      console.log('\n💡 Fix: Check your network connection or MongoDB Atlas IP whitelist');
    }
    
    return false;
  }
}

async function testRedis() {
  console.log('\n⚡ Testing Redis Connection...');
  console.log('================================');
  
  if (!process.env.REDIS_URL) {
    console.log('❌ REDIS_URL not configured in .env.local');
    return false;
  }
  
  const url = process.env.REDIS_URL;
  
  if (url.includes('replace_with')) {
    console.log('❌ REDIS_URL still has placeholder values');
    console.log('💡 Update with your actual Upstash credentials from https://console.upstash.com/');
    return false;
  }
  
  const hiddenUrl = url.replace(/:\/\/default:([^@]+)@/, '://default:***@');
  console.log(`URL: ${hiddenUrl.substring(0, 70)}...`);
  
  try {
    const Redis = require('ioredis');
    const redis = new Redis(process.env.REDIS_URL);
    
    await redis.ping();
    console.log('✅ Redis connected successfully!');
    
    await redis.quit();
    return true;
  } catch (error) {
    console.log('❌ Redis connection failed:');
    console.log(`   ${error.message}`);
    console.log('\n💡 Fix: Get your Redis URL from https://console.upstash.com/');
    return false;
  }
}

async function main() {
  console.log('\n🔍 Database Connection Test');
  console.log('============================\n');
  
  const mongoOk = await testMongoDB();
  const redisOk = await testRedis();
  
  console.log('\n============================');
  console.log('📋 Summary:');
  console.log(`   MongoDB: ${mongoOk ? '✅ Connected' : '❌ Not Connected'}`);
  console.log(`   Redis:   ${redisOk ? '✅ Connected' : '❌ Not Connected'}`);
  console.log('============================\n');
  
  if (!mongoOk || !redisOk) {
    console.log('⚠️  Some connections failed. See errors above for details.\n');
    process.exit(1);
  } else {
    console.log('✅ All databases connected successfully!\n');
    process.exit(0);
  }
}

main().catch(console.error);
