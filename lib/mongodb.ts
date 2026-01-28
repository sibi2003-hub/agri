// MongoDB client configuration
// Install: npm install mongodb

import { MongoClient, Db } from 'mongodb'

let client: MongoClient | null = null
let db: Db | null = null

export async function getMongoClient(): Promise<Db | null> {
  // Only use MongoDB if URI is configured
  if (!process.env.MONGODB_URI) {
    console.log('MongoDB URI not configured, skipping database storage')
    return null
  }

  if (db) {
    return db
  }

  try {
    client = new MongoClient(process.env.MONGODB_URI)
    await client.connect()
    db = client.db()
    console.log('✅ MongoDB connected successfully')
    return db
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error)
    return null
  }
}

export interface WeatherRecord {
  userId: string
  location: string
  locationLabel: string
  temperature: number
  rainfall: number
  period: 'past' | 'future'
  timestamp: Date
  data: any
}

// Save weather data to MongoDB
export async function saveWeatherData(
  userId: string,
  location: string,
  weatherData: any
): Promise<boolean> {
  const db = await getMongoClient()
  if (!db) return false

  try {
    const collection = db.collection('weather_history')

    const record: WeatherRecord = {
      userId,
      location,
      locationLabel: weatherData.locationLabel,
      temperature: weatherData.lastPeriod.temperature,
      rainfall: weatherData.lastPeriod.rainfall,
      period: 'past',
      timestamp: new Date(),
      data: weatherData,
    }

    await collection.insertOne(record)
    
    // Also save future prediction
    const futureRecord: WeatherRecord = {
      userId,
      location,
      locationLabel: weatherData.locationLabel,
      temperature: weatherData.nextPeriod.temperature,
      rainfall: weatherData.nextPeriod.rainfall,
      period: 'future',
      timestamp: new Date(),
      data: weatherData,
    }

    await collection.insertOne(futureRecord)

    console.log(`✅ Saved weather data for ${location} to MongoDB`)
    return true
  } catch (error) {
    console.error('MongoDB save error:', error)
    return false
  }
}

// Get historical weather data
export async function getWeatherHistory(
  userId: string,
  location: string,
  limit: number = 30
): Promise<WeatherRecord[]> {
  const db = await getMongoClient()
  if (!db) return []

  try {
    const collection = db.collection('weather_history')
    const history = await collection
      .find({ userId, location })
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray()

    return history as unknown as WeatherRecord[]
  } catch (error) {
    console.error('MongoDB fetch error:', error)
    return []
  }
}

// Get latest weather data from DB (fallback)
export async function getLatestWeatherData(
  userId: string,
  location: string
): Promise<any | null> {
  const db = await getMongoClient()
  if (!db) return null

  try {
    const collection = db.collection('weather_history')
    const latest = await collection
      .findOne(
        { userId, location, period: 'past' },
        { sort: { timestamp: -1 } }
      )

    return latest ? latest.data : null
  } catch (error) {
    console.error('MongoDB fetch latest error:', error)
    return null
  }
}

// Clean up old records (optional maintenance)
export async function cleanupOldRecords(daysToKeep: number = 90): Promise<number> {
  const db = await getMongoClient()
  if (!db) return 0

  try {
    const collection = db.collection('weather_history')
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep)

    const result = await collection.deleteMany({
      timestamp: { $lt: cutoffDate }
    })

    console.log(`🧹 Cleaned up ${result.deletedCount} old weather records`)
    return result.deletedCount
  } catch (error) {
    console.error('MongoDB cleanup error:', error)
    return 0
  }
}
