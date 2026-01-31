import { NextRequest, NextResponse } from 'next/server'
import { getCachedData, setCachedData } from '@/lib/redis'
import { saveWeatherData, getLatestWeatherData } from '@/lib/mongodb'
import { fetchWeatherWithFallback } from '@/lib/weather-providers'

// Fallback in-memory cache if Redis is not available
const memoryCache = new Map<string, { data: any; timestamp: number }>()
const CACHE_DURATION = 3600000 // 1 hour in milliseconds

async function geocodeLocation(location: string) {
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`
  )

  if (!geoRes.ok) return null

  const geoData = await geoRes.json()
  if (!geoData?.results?.length) return null

  const { latitude, longitude } = geoData.results[0]
  return { lat: latitude, lon: longitude }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const location = searchParams.get('location')
  const userId = searchParams.get('userId')

  try {
    if (!location) {
      return NextResponse.json(
        { error: 'Location parameter is required' },
        { status: 400 }
      )
    }

    // Check cache (Redis or in-memory)
    const cacheKey = `weather:${userId}:${location}`
    
    // Try Redis first
    let cached = await getCachedData(cacheKey)
    
    // Fall back to memory cache if Redis not available
    if (!cached) {
      const memCached = memoryCache.get(cacheKey)
      if (memCached && Date.now() - memCached.timestamp < CACHE_DURATION) {
        cached = memCached.data
      }
    }

    if (cached) {
      console.log(`✅ Cache hit for ${location}`)
      let enriched = cached
      if (!cached.coordinates && location) {
        const coords = await geocodeLocation(location)
        if (coords) {
          enriched = { ...cached, coordinates: coords }
        }
      }
      return NextResponse.json({
        ...enriched,
        cached: true
      })
    }

    // Fetch weather data with automatic fallback between providers
    console.log(`🌦️ Fetching weather for ${location}...`)
    const weatherData = await fetchWeatherWithFallback(location)

    // Store in Redis cache (or memory if Redis unavailable)
    const success = await setCachedData(cacheKey, weatherData, 3600) // 1 hour TTL
    
    if (!success) {
      // Fall back to memory cache
      console.log('⚠️ Redis unavailable, using memory cache')
      memoryCache.set(cacheKey, {
        data: weatherData,
        timestamp: Date.now()
      })
    }

    // Save to MongoDB for historical tracking (async, don't wait)
    saveWeatherData(userId || 'anonymous', location, weatherData).catch((err) => {
      console.error('Failed to save to MongoDB:', err)
    })

    return NextResponse.json({
      ...weatherData,
      cached: false
    })

  } catch (error: any) {
    console.error('Weather API error:', error)
    
    // Try to get data from MongoDB as last resort
    if (userId && location) {
      console.log('🔍 Attempting to fetch from MongoDB...')
      const dbData = await getLatestWeatherData(userId, location)
      
      if (dbData) {
        console.log('✅ Found data in MongoDB')
        let enriched = dbData
        if (!dbData.coordinates && location) {
          const coords = await geocodeLocation(location)
          if (coords) {
            enriched = { ...dbData, coordinates: coords }
          }
        }
        return NextResponse.json({
          ...enriched,
          cached: true,
          stale: true,
          source: 'MongoDB (Historical)',
          error: 'Live data unavailable, showing historical data'
        })
      }
    }
    
    return NextResponse.json(
      { 
        error: error.message || 'Failed to fetch weather data',
        details: error.toString()
      },
      { status: 500 }
    )
  }
}
    