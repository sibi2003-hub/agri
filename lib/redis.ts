// Redis client configuration
// Install: npm install ioredis

import Redis from 'ioredis'

let redis: Redis | null = null

export function getRedisClient(): Redis | null {
  // Only use Redis if URL is configured
  if (!process.env.REDIS_URL) {
    console.log('Redis URL not configured, using in-memory cache')
    return null
  }

  if (!redis) {
    try {
      redis = new Redis(process.env.REDIS_URL, {
        maxRetriesPerRequest: 3,
        retryStrategy(times) {
          const delay = Math.min(times * 50, 2000)
          return delay
        },
        connectTimeout: 10000,
      })

      redis.on('error', (err) => {
        console.error('Redis Client Error:', err)
        redis = null // Reset on error to use fallback
      })

      redis.on('connect', () => {
        console.log('✅ Redis connected successfully')
      })
    } catch (error) {
      console.error('Failed to initialize Redis:', error)
      return null
    }
  }

  return redis
}

// Cache helper functions
export async function getCachedData(key: string): Promise<any | null> {
  const client = getRedisClient()
  if (!client) return null

  try {
    const data = await client.get(key)
    return data ? JSON.parse(data) : null
  } catch (error) {
    console.error('Redis GET error:', error)
    return null
  }
}

export async function setCachedData(
  key: string,
  data: any,
  ttlSeconds: number = 3600
): Promise<boolean> {
  const client = getRedisClient()
  if (!client) return false

  try {
    await client.setex(key, ttlSeconds, JSON.stringify(data))
    return true
  } catch (error) {
    console.error('Redis SET error:', error)
    return false
  }
}

export async function deleteCachedData(key: string): Promise<boolean> {
  const client = getRedisClient()
  if (!client) return false

  try {
    await client.del(key)
    return true
  } catch (error) {
    console.error('Redis DEL error:', error)
    return false
  }
}
