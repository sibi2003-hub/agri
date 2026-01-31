// Create a test user in MongoDB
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

async function createTestUser() {
  console.log('\n🔧 MongoDB Setup & Test User Creation');
  console.log('=====================================\n');
  
  if (!process.env.MONGODB_URI) {
    console.log('❌ MONGODB_URI not configured in .env.local');
    process.exit(1);
  }
  
  try {
    const { MongoClient } = require('mongodb');
    const client = new MongoClient(process.env.MONGODB_URI);
    
    console.log('📊 Connecting to MongoDB...');
    await client.connect();
    await client.db().admin().ping();
    console.log('✅ MongoDB connected successfully!\n');
    
    const db = client.db();
    console.log(`📦 Database: ${db.databaseName}\n`);
    
    // Check if users collection exists and has data
    const usersCollection = db.collection('users');
    const userCount = await usersCollection.countDocuments();
    
    console.log(`👥 Current users in database: ${userCount}\n`);
    
    if (userCount > 0) {
      console.log('📋 Existing users:');
      const users = await usersCollection.find({}).toArray();
      users.forEach((user, index) => {
        console.log(`   ${index + 1}. ${user.name} (${user.gmail})`);
      });
      console.log('\n');
    }
    
    // Create a test user if none exists
    if (userCount === 0) {
      console.log('🆕 Creating test user...');
      const testUser = {
        name: 'Test Farmer',
        gmail: 'test@agriai.com',
        password: 'test123',
        createdAt: new Date(),
      };
      
      await usersCollection.insertOne(testUser);
      console.log('✅ Test user created successfully!\n');
      console.log('📝 Login credentials:');
      console.log(`   Email: ${testUser.gmail}`);
      console.log(`   Password: ${testUser.password}\n`);
    }
    
    // Show collections in database
    const collections = await db.listCollections().toArray();
    console.log('📁 Collections in database:');
    if (collections.length === 0) {
      console.log('   (none yet - will be created when data is added)\n');
    } else {
      collections.forEach((col, index) => {
        console.log(`   ${index + 1}. ${col.name}`);
      });
      console.log('\n');
    }
    
    await client.close();
    
    console.log('=====================================');
    console.log('✅ Setup Complete!\n');
    console.log('🚀 Next Steps:');
    console.log('   1. Go to http://localhost:3001');
    console.log('   2. Click "Create Account" or use test credentials above');
    console.log('   3. Start using your AgriAI dashboard!\n');
    
    console.log('💡 MongoDB Compass Connection:');
    console.log(`   URI: ${process.env.MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@')}\n`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createTestUser();
