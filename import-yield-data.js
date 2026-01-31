#!/usr/bin/env node
// Script to import crop yield data from CSV to MongoDB

const { MongoClient } = require('mongodb')
const fs = require('fs')
const path = require('path')

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agriAI'

// Sample CSV data for different crops
const SAMPLE_YIELD_DATA = {
  wheat: `year,yield,rainfall,temperature,costPerAcre
2014,175,420,22.5,33750
2015,153,380,24.1,37500
2016,164,450,21.8,34500
2017,142,320,25.2,41250
2018,131,290,26.8,45000
2019,153,410,23.4,37500
2020,164,480,22.1,34500
2021,142,350,24.9,41250
2022,131,310,26.2,45000
2023,120,280,27.5,48750`,

  corn: `year,yield,rainfall,temperature,costPerAcre
2014,180,450,24.0,45000
2015,165,420,25.5,48750
2016,175,480,23.8,45000
2017,155,350,26.2,52500
2018,145,320,27.8,56250
2019,165,430,25.4,48750
2020,175,500,24.1,45000
2021,155,370,26.9,52500
2022,145,330,28.2,56250
2023,135,300,29.5,60000`,

  rice: `year,yield,rainfall,temperature,costPerAcre
2014,160,600,26.0,37500
2015,145,550,27.5,41250
2016,155,620,25.8,37500
2017,135,480,28.2,45000
2018,125,450,29.8,48750
2019,145,530,27.4,41250
2020,155,600,26.1,37500
2021,135,470,28.9,45000
2022,125,430,30.2,48750
2023,115,400,31.5,52500`,

  tomatoes: `year,yield,rainfall,temperature,costPerAcre
2019,25,380,24.0,67500
2020,28,420,23.1,60000
2021,22,350,25.9,75000
2022,20,310,27.2,82500
2023,18,280,28.5,90000`
}

async function importYieldData() {
  const client = new MongoClient(MONGODB_URI)
  
  try {
    await client.connect()
    console.log('✅ Connected to MongoDB')
    
    const db = client.db()
    const yieldCollection = db.collection('crop_yield_data')
    
    // Create index for better query performance
    await yieldCollection.createIndex({ userId: 1, cropName: 1, year: 1 })
    console.log('📇 Index created')
    
    // Get all users
    const users = await db.collection('users').find({}).toArray()
    console.log(`\n📊 Found ${users.length} users. Importing yield data for each user and crop...\n`)
    
    let totalInserted = 0
    
    // Import data for each user and each crop
    for (const user of users) {
      const userId = user._id.toString()
      const userName = user.name || 'Unknown'
      
      for (const [cropName, csvData] of Object.entries(SAMPLE_YIELD_DATA)) {
        const records = csvData.split('\n').filter(line => line.trim())
        const processedData = []
        
        // Skip header
        for (let i = 1; i < records.length; i++) {
          const [year, yield_, rainfall, temperature, costPerAcre] = records[i].split(',').map(v => v.trim())
          
          if (year && yield_) {
            processedData.push({
              userId,
              cropName,
              year: parseInt(year),
              yield: parseFloat(yield_),
              rainfall: parseFloat(rainfall) || 0,
              temperature: parseFloat(temperature) || 0,
              costPerAcre: parseFloat(costPerAcre) || 0,
              createdAt: new Date(),
              updatedAt: new Date()
            })
          }
        }
        
        if (processedData.length > 0) {
          // Delete existing data
          await yieldCollection.deleteMany({ userId, cropName })
          
          // Insert new data
          const result = await yieldCollection.insertMany(processedData)
          console.log(`  ✅ ${userName} - ${cropName}: ${result.insertedCount} records`)
          totalInserted += result.insertedCount
        }
      }
    }
    
    console.log(`\n✅ Total records imported: ${totalInserted}`)
    
    // Show summary
    console.log('\n📈 Yield Data Summary:')
    const summary = await yieldCollection.aggregate([
      {
        $group: {
          _id: '$cropName',
          records: { $sum: 1 },
          avgYield: { $avg: '$yield' },
          maxYield: { $max: '$yield' },
          minYield: { $min: '$yield' }
        }
      }
    ]).toArray()
    
    for (const crop of summary) {
      console.log(`\n${crop._id.toUpperCase()}:`)
      console.log(`  Records: ${crop.records}`)
      console.log(`  Avg Yield: ${crop.avgYield.toFixed(2)}`)
      console.log(`  Max Yield: ${crop.maxYield}`)
      console.log(`  Min Yield: ${crop.minYield}`)
    }
    
  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await client.close()
    console.log('\n✅ Connection closed')
  }
}

importYieldData()
