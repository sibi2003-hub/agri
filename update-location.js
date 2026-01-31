// Script to update user location to Perundurai
const { MongoClient, ObjectId } = require('mongodb')

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agriAI'

async function updateUserLocation() {
  const client = new MongoClient(MONGODB_URI)
  
  try {
    await client.connect()
    console.log('✅ Connected to MongoDB')
    
    const db = client.db()
    const usersCollection = db.collection('users')
    
    // Update all users to have Perundurai as location
    // You can modify this to update a specific user if needed
    const result = await usersCollection.updateMany(
      {},
      { 
        $set: { 
          location: 'Perundurai, Tamil Nadu, India',
          updatedAt: new Date().toISOString()
        } 
      }
    )
    
    console.log(`✅ Updated ${result.modifiedCount} user(s) with location: Perundurai, Tamil Nadu, India`)
    
    // Verify the update
    const users = await usersCollection.find({}).toArray()
    console.log('\n📋 Current users:')
    users.forEach(user => {
      console.log(`  - ${user.name} (${user.gmail}): ${user.location || 'No location'}`)
    })
    
  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await client.close()
    console.log('\n✅ Connection closed')
  }
}

updateUserLocation()
