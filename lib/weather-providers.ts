// Multiple Weather API providers with automatic fallback
// APIs used: Open-Meteo (free), WeatherAPI (free tier), OpenWeatherMap (free tier)

export interface WeatherData {
  locationLabel: string
  coordinates?: {
    lat: number
    lon: number
  }
  lastPeriod: {
    label: string
    temperature: number
    rainfall: number
  }
  nextPeriod: {
    label: string
    temperature: number
    rainfall: number
  }
  source?: string
  cached?: boolean
  timestamp?: number
}

// 1. Open-Meteo (Primary - No API key needed)
export async function fetchFromOpenMeteo(location: string): Promise<WeatherData> {
  // Geocode
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`
  )

  if (!geoRes.ok) throw new Error('Open-Meteo geocoding failed')

  const geoData = await geoRes.json()
  if (!geoData?.results?.length) throw new Error('Location not found')

  const { latitude, longitude, name, country_code } = geoData.results[0]

  // Fetch weather
  const weatherRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&past_days=30&forecast_days=16&timezone=auto`
  )

  if (!weatherRes.ok) throw new Error('Open-Meteo weather fetch failed')

  const w = await weatherRes.json()
  const dates: string[] = w?.daily?.time || []
  const tmax: number[] = w?.daily?.temperature_2m_max || []
  const tmin: number[] = w?.daily?.temperature_2m_min || []
  const rain: number[] = w?.daily?.precipitation_sum || []

  const today = new Date().toISOString().slice(0, 10)

  const pastIndices = dates
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => d < today)
    .slice(-30)
    .map(({ i }) => i)

  const futureIndices = dates
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => d >= today)
    .slice(0, 14)
    .map(({ i }) => i)

  const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0)

  const pastTemps = pastIndices.map((i) => (tmax[i] + tmin[i]) / 2)
  const pastRain = pastIndices.map((i) => rain[i])
  const futureTemps = futureIndices.map((i) => (tmax[i] + tmin[i]) / 2)
  const futureRain = futureIndices.map((i) => rain[i])

  return {
    locationLabel: `${name}${country_code ? ', ' + country_code : ''}`,
    coordinates: {
      lat: latitude,
      lon: longitude,
    },
    lastPeriod: {
      label: 'Last 30 days',
      temperature: Number(avg(pastTemps).toFixed(1)),
      rainfall: Number(avg(pastRain).toFixed(1)),
    },
    nextPeriod: {
      label: 'Next 2 weeks',
      temperature: Number(avg(futureTemps).toFixed(1)),
      rainfall: Number(avg(futureRain).toFixed(1)),
    },
    source: 'Open-Meteo',
    timestamp: Date.now(),
  }
}

// 2. WeatherAPI.com (Fallback #1 - Requires API key)
export async function fetchFromWeatherAPI(location: string): Promise<WeatherData> {
  const apiKey = process.env.WEATHERAPI_KEY
  if (!apiKey) throw new Error('WeatherAPI key not configured')

  // Current weather
  const currentRes = await fetch(
    `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${encodeURIComponent(location)}&aqi=no`
  )

  if (!currentRes.ok) throw new Error('WeatherAPI current weather failed')

  const current = await currentRes.json()

  // Forecast (14 days)
  const forecastRes = await fetch(
    `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${encodeURIComponent(location)}&days=14&aqi=no&alerts=no`
  )

  if (!forecastRes.ok) throw new Error('WeatherAPI forecast failed')

  const forecast = await forecastRes.json()

  // Calculate averages
  const futureTemps = forecast.forecast.forecastday.map((day: any) => day.day.avgtemp_c)
  const futureRain = forecast.forecast.forecastday.map((day: any) => day.day.totalprecip_mm)

  const avgFutureTemp = futureTemps.reduce((a: number, b: number) => a + b, 0) / futureTemps.length
  const avgFutureRain = futureRain.reduce((a: number, b: number) => a + b, 0) / futureRain.length

  return {
    locationLabel: `${current.location.name}, ${current.location.country}`,
    coordinates: {
      lat: current.location.lat,
      lon: current.location.lon,
    },
    lastPeriod: {
      label: 'Last 30 days',
      temperature: current.current.temp_c, // Note: WeatherAPI doesn't provide historical average
      rainfall: 0, // Historical data requires paid plan
    },
    nextPeriod: {
      label: 'Next 2 weeks',
      temperature: Number(avgFutureTemp.toFixed(1)),
      rainfall: Number(avgFutureRain.toFixed(1)),
    },
    source: 'WeatherAPI',
    timestamp: Date.now(),
  }
}

// 3. OpenWeatherMap (Fallback #2 - Requires API key)
export async function fetchFromOpenWeatherMap(location: string): Promise<WeatherData> {
  const apiKey = process.env.OPENWEATHER_KEY
  if (!apiKey) throw new Error('OpenWeatherMap key not configured')

  // Geocoding
  const geoRes = await fetch(
    `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(location)}&limit=1&appid=${apiKey}`
  )

  if (!geoRes.ok) throw new Error('OpenWeatherMap geocoding failed')

  const geoData = await geoRes.json()
  if (!geoData?.length) throw new Error('Location not found')

  const { lat, lon, name, country } = geoData[0]

  // Current weather
  const currentRes = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
  )

  if (!currentRes.ok) throw new Error('OpenWeatherMap current weather failed')

  const current = await currentRes.json()

  // 5-day forecast (free tier limitation)
  const forecastRes = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
  )

  if (!forecastRes.ok) throw new Error('OpenWeatherMap forecast failed')

  const forecast = await forecastRes.json()

  // Calculate daily averages from 3-hour data
  const dailyData: { [key: string]: { temps: number[]; rain: number[] } } = {}

  forecast.list.forEach((item: any) => {
    const date = item.dt_txt.split(' ')[0]
    if (!dailyData[date]) {
      dailyData[date] = { temps: [], rain: [] }
    }
    dailyData[date].temps.push(item.main.temp)
    dailyData[date].rain.push(item.rain?.['3h'] || 0)
  })

  const dailyAvgs = Object.values(dailyData).map((day) => ({
    temp: day.temps.reduce((a, b) => a + b, 0) / day.temps.length,
    rain: day.rain.reduce((a, b) => a + b, 0),
  }))

  const avgTemp = dailyAvgs.reduce((a, b) => a + b.temp, 0) / dailyAvgs.length
  const avgRain = dailyAvgs.reduce((a, b) => a + b.rain, 0) / dailyAvgs.length

  return {
    locationLabel: `${name}, ${country}`,
    coordinates: {
      lat: lat,
      lon: lon,
    },
    lastPeriod: {
      label: 'Last 30 days',
      temperature: current.main.temp, // Note: OpenWeatherMap free tier doesn't provide historical data
      rainfall: 0,
    },
    nextPeriod: {
      label: 'Next 5 days', // Free tier only provides 5 days
      temperature: Number(avgTemp.toFixed(1)),
      rainfall: Number(avgRain.toFixed(1)),
    },
    source: 'OpenWeatherMap',
    timestamp: Date.now(),
  }
}

// Master function with automatic fallback
export async function fetchWeatherWithFallback(location: string): Promise<WeatherData> {
  const providers = [
    { name: 'Open-Meteo', fn: fetchFromOpenMeteo },
    { name: 'WeatherAPI', fn: fetchFromWeatherAPI },
    { name: 'OpenWeatherMap', fn: fetchFromOpenWeatherMap },
  ]

  let lastError: Error | null = null

  for (const provider of providers) {
    try {
      console.log(`🌦️ Trying ${provider.name}...`)
      const data = await provider.fn(location)
      console.log(`✅ Success with ${provider.name}`)
      return data
    } catch (error: any) {
      console.log(`❌ ${provider.name} failed: ${error.message}`)
      lastError = error
      continue
    }
  }

  throw new Error(
    `All weather APIs failed. Last error: ${lastError?.message || 'Unknown error'}`
  )
}
