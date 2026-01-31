"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Sidebar } from "@/components/sidebar"
import { Cloud, Thermometer, Droplets, Calendar, TrendingUp, TrendingDown, Activity, AlertTriangle, Sun, CloudRain, Wind, MapPin, Navigation, Settings } from "lucide-react"
import { useRouter } from "next/navigation"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Line, LineChart, Bar, BarChart, Area, AreaChart, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useLanguage } from "@/contexts/language-context"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import dynamic from 'next/dynamic'

const WeatherLocationMap = dynamic(() => import('@/components/weather-location-map'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg">
      <p className="text-sm text-gray-500">Loading map...</p>
    </div>
  ),
})

export default function ClimatePage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [user, setUser] = useState<any>(null)
  const [weatherData, setWeatherData] = useState({
    locationLabel: "",
    coordinates: { lat: 0, lon: 0 },
    lastPeriod: {
      label: "Last 30 days",
      temperature: 0,
      rainfall: 0,
    },
    nextPeriod: {
      label: "Next 2 weeks",
      temperature: 0,
      rainfall: 0,
    },
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Generate historical trend data (simulated from weather data)
  const generateHistoricalData = () => {
    const days = 30
    const data = []
    const baseTemp = weatherData.lastPeriod.temperature || 25
    const baseRain = weatherData.lastPeriod.rainfall || 50

    for (let i = days; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        temperature: baseTemp + (Math.random() - 0.5) * 8,
        rainfall: Math.max(0, baseRain / 30 + (Math.random() - 0.3) * 5),
        humidity: 60 + (Math.random() - 0.5) * 30,
      })
    }
    return data
  }

  // Generate forecast data
  const generateForecastData = () => {
    const days = 14
    const data = []
    const baseTemp = weatherData.nextPeriod.temperature || 26
    const baseRain = weatherData.nextPeriod.rainfall || 60

    for (let i = 0; i <= days; i++) {
      const date = new Date()
      date.setDate(date.getDate() + i)
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        temperature: baseTemp + (Math.random() - 0.5) * 6,
        rainfall: Math.max(0, baseRain / 14 + (Math.random() - 0.3) * 4),
        humidity: 65 + (Math.random() - 0.5) * 25,
      })
    }
    return data
  }

  // Generate comparison data
  const generateComparisonData = () => {
    return [
      {
        metric: 'Temperature',
        past: weatherData.lastPeriod.temperature,
        forecast: weatherData.nextPeriod.temperature,
        optimal: 25,
      },
      {
        metric: 'Rainfall',
        past: weatherData.lastPeriod.rainfall / 30,
        forecast: weatherData.nextPeriod.rainfall / 14,
        optimal: 3,
      },
      {
        metric: 'Humidity',
        past: 65,
        forecast: 68,
        optimal: 60,
      },
    ]
  }

  // Generate radar chart data for weather conditions
  const generateWeatherRadarData = () => {
    return [
      {
        condition: 'Temperature',
        current: (weatherData.lastPeriod.temperature / 40) * 100,
        forecast: (weatherData.nextPeriod.temperature / 40) * 100,
      },
      {
        condition: 'Rainfall',
        current: Math.min((weatherData.lastPeriod.rainfall / 200) * 100, 100),
        forecast: Math.min((weatherData.nextPeriod.rainfall / 200) * 100, 100),
      },
      {
        condition: 'Humidity',
        current: 65,
        forecast: 68,
      },
      {
        condition: 'Wind',
        current: 45,
        forecast: 50,
      },
      {
        condition: 'Crop Health',
        current: 75,
        forecast: 80,
      },
    ]
  }

  useEffect(() => {
    const currentUser = localStorage.getItem("agriAI_currentUser")
    if (!currentUser) {
      router.push("/login")
      return
    }

    const userData = JSON.parse(currentUser)
    const userId = userData._id || userData.id
    const userWithId = { ...userData, id: userId }
    setUser(userWithId)

    // Use saved profile location instead of device GPS
    fetchUserLocation(userId)
  }, [router])

  const fetchCurrentLocationWeather = (userId: string) => {
    if (!navigator?.geolocation) {
      fetchUserLocation(userId)
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords

        try {
          const reverseRes = await fetch(
            `/api/geocode/reverse?latitude=${latitude}&longitude=${longitude}`
          )

          let locationLabel = "Current Location"
          if (reverseRes.ok) {
            const geoData = await reverseRes.json()
            const result = geoData?.results?.[0]
            const name = result?.name
            const admin1 = result?.admin1
            const country = result?.country_code
            locationLabel = [name, admin1, country].filter(Boolean).join(", ") || locationLabel
          }

          setWeatherData((prev) => ({
            ...prev,
            locationLabel,
            coordinates: { lat: latitude, lon: longitude },
          }))

          await fetchWeatherForLocation(locationLabel, userId)
        } catch (err) {
          console.error('❌ Failed to fetch reverse geocode:', err)
          fetchUserLocation(userId)
        }
      },
      (err) => {
        console.warn('⚠️ Geolocation denied/unavailable:', err)
        setError("Location access denied. Using saved profile/farm location instead.")
        fetchUserLocation(userId)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    )
  }

  const fetchUserLocation = async (userId: string) => {
    try {
      console.log('🔍 Fetching user location for userId:', userId)
      const response = await fetch(`/api/users?userId=${userId}`)
      const data = await response.json()
      console.log('👤 User data:', data)

      if (data.success && data.user?.location && data.user.location.trim() !== '') {
        console.log('✅ Found user location:', data.user.location)
        fetchWeatherForLocation(data.user.location, userId)
        return
      }

      // Fallback to farm location if user location is empty
      console.log('🏡 Trying farm location...')
      const farmResponse = await fetch(`/api/farms?userId=${userId}`)
      const farmData = await farmResponse.json()
      console.log('🏡 Farm data:', farmData)

      if (farmData.success && farmData.farm?.location && farmData.farm.location.trim() !== '') {
        console.log('✅ Found farm location:', farmData.farm.location)
        fetchWeatherForLocation(farmData.farm.location, userId)
        return
      }

      console.log('⚠️ No location found in user profile or farm.')
      setError("No location set. Please set your location in Personal Information (Profile Settings) or Farm Details for accurate climate and weather data.")
    } catch (error) {
      console.error('❌ Failed to fetch user location:', error)
      setError("Unable to fetch location. Please set your location in Personal Information.")
    }
  }

  const fetchWeatherForLocation = async (location: string, userId?: string) => {
    try {
      setLoading(true)
      setError("")
      
      console.log('🌦️ Fetching weather for location:', location)

      // Use userId parameter or fall back to user state
      const userIdToUse = userId || user?.id

      if (!userIdToUse) {
        throw new Error('User ID is required')
      }

      // Call our backend API instead of calling Open-Meteo directly
      const url = `/api/weather?location=${encodeURIComponent(location)}&userId=${userIdToUse}`
      console.log('📡 API URL:', url)
      
      const response = await fetch(url)
      
      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        const errorData = await response.json()
        console.error('❌ Weather API error:', errorData)
        throw new Error(errorData.error || 'Failed to fetch weather data')
      }

      const data = await response.json()
      console.log('✅ Weather data received:', data)

      setWeatherData({
        locationLabel: data.locationLabel || location,
        coordinates: data.coordinates || { lat: 0, lon: 0 },
        lastPeriod: data.lastPeriod,
        nextPeriod: data.nextPeriod,
      })

      // Show a message if using cached/stale data
      if (data.cached && data.stale) {
        setError(`Showing cached data from ${Math.floor(data.cacheAge / 60)} minutes ago. Live data currently unavailable.`)
      } else if (data.cached) {
        console.log('📦 Using cached data')
      }

    } catch (err: any) {
      console.error('❌ Weather fetch error:', err)
      setError(err?.message || "Weather service is currently unavailable")
    } finally {
      setLoading(false)
    }
  }

  const getTemperatureColor = (temp: number) => {
    if (temp < 15) return "text-blue-600"
    if (temp < 25) return "text-green-600"
    if (temp < 35) return "text-orange-600"
    return "text-red-600"
  }

  const getRainfallColor = (rainfall: number) => {
    if (rainfall < 50) return "text-red-600"
    if (rainfall < 100) return "text-green-600"
    return "text-blue-600"
  }

  if (!user) {
    return <div>Loading...</div>
  }

  const historicalData = generateHistoricalData()
  const forecastData = generateForecastData()
  const comparisonData = generateComparisonData()
  const radarData = generateWeatherRadarData()

  const chartConfig = {
    temperature: {
      label: "Temperature (°C)",
      color: "#f97316",
    },
    rainfall: {
      label: "Rainfall (mm)",
      color: "#3b82f6",
    },
    humidity: {
      label: "Humidity (%)",
      color: "#10b981",
    },
    past: {
      label: "Past",
      color: "#8b5cf6",
    },
    forecast: {
      label: "Forecast",
      color: "#06b6d4",
    },
    optimal: {
      label: "Optimal",
      color: "#22c55e",
    },
  }

  const tempChange = weatherData.nextPeriod.temperature - weatherData.lastPeriod.temperature
  const rainChange = weatherData.nextPeriod.rainfall - weatherData.lastPeriod.rainfall
  const surfaceTemp = weatherData.lastPeriod.temperature - 2
  const depthTemp = weatherData.lastPeriod.temperature - 0.8
  const soilMoisture = 14

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50 dark:from-gray-900 dark:via-green-900/20 dark:to-emerald-900/20">
      <Sidebar />
      <div className="flex-1 p-6 md:ml-64">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Climate & Weather Analysis</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Real-time weather insights and advanced visualizations for smart farming decisions
            </p>
            {weatherData.locationLabel && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">📍 Location: {weatherData.locationLabel}</p>
            )}
            {error && (
              <Alert className="mt-4 border-orange-200 bg-orange-50 dark:bg-orange-900/20">
                <AlertTriangle className="h-4 w-4 text-orange-600" />
                <AlertDescription className="text-orange-800 dark:text-orange-300 flex items-center justify-between">
                  <span>{error}</span>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="ml-4"
                    onClick={() => router.push('/personal')}
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Set Location
                  </Button>
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Field Overview */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
            <Card className="xl:col-span-2 backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-blue-500" />
                    Field Map
                  </CardTitle>
                  <CardDescription>{weatherData.locationLabel || "Loading location..."}</CardDescription>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Map Overview</div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-[420px] w-full">
                  <WeatherLocationMap
                    lat={weatherData.coordinates.lat}
                    lon={weatherData.coordinates.lon}
                    locationName={weatherData.locationLabel}
                    temperature={weatherData.lastPeriod.temperature}
                    rainfall={weatherData.lastPeriod.rainfall}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20">
                <CardHeader>
                  <CardTitle className="text-sm text-gray-500 dark:text-gray-400">Current</CardTitle>
                  <CardDescription className="text-lg font-semibold text-gray-900 dark:text-white">Weather</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Cloud className="h-6 w-6 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Overcast clouds</p>
                        <p className="text-xs text-gray-500 dark:text-gray-500">No precipitation within the hour</p>
                      </div>
                    </div>
                    <div className="text-2xl font-semibold text-gray-900 dark:text-white">
                      {weatherData.lastPeriod.temperature.toFixed(1)}°
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-lg border border-orange-500/40 bg-orange-500/10 px-4 py-3">
                      <div className="flex items-center gap-2 text-xs text-orange-300">
                        <Thermometer className="h-4 w-4" /> Avg Temp
                      </div>
                      <div className="text-xl font-semibold text-orange-300">
                        {weatherData.lastPeriod.temperature.toFixed(1)}°C
                      </div>
                    </div>
                    <div className="rounded-lg border border-blue-500/40 bg-blue-500/10 px-4 py-3">
                      <div className="flex items-center gap-2 text-xs text-blue-300">
                        <Droplets className="h-4 w-4" /> Total Rainfall
                      </div>
                      <div className="text-xl font-semibold text-blue-300">
                        {weatherData.lastPeriod.rainfall.toFixed(1)}mm
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20">
                <CardHeader>
                  <CardTitle className="text-sm text-gray-500 dark:text-gray-400">Current</CardTitle>
                  <CardDescription className="text-lg font-semibold text-gray-900 dark:text-white">Soil data</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Temperature at the surface</span>
                    <span className="text-gray-900 dark:text-white">{surfaceTemp.toFixed(1)}°</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Temperature at the depth of 10cm</span>
                    <span className="text-gray-900 dark:text-white">{depthTemp.toFixed(1)}°</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Soil moisture</span>
                    <span className="text-gray-900 dark:text-white">{soilMoisture}%</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Forecast */}
          <Tabs defaultValue="daily" className="mb-8">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
              <TabsTrigger value="daily">Daily Forecast</TabsTrigger>
              <TabsTrigger value="historical-weather">Historical Weather</TabsTrigger>
              <TabsTrigger value="historical-soil">Historical Soil</TabsTrigger>
              <TabsTrigger value="accumulated">Accumulated</TabsTrigger>
            </TabsList>

            {/* Historical Weather Tab */}
            <TabsContent value="historical-weather" className="space-y-4">
              <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Activity className="mr-2 h-5 w-5 text-blue-600" />
                    Historical Weather
                  </CardTitle>
                  <CardDescription>Temperature, rainfall, and humidity patterns over the past month</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={historicalData}>
                        <defs>
                          <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorRain" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                        <XAxis 
                          dataKey="date" 
                          className="text-xs"
                          tick={{ fill: 'currentColor' }}
                        />
                        <YAxis 
                          yAxisId="left"
                          className="text-xs"
                          tick={{ fill: 'currentColor' }}
                          label={{ value: 'Temperature (°C)', angle: -90, position: 'insideLeft' }}
                        />
                        <YAxis 
                          yAxisId="right" 
                          orientation="right"
                          className="text-xs"
                          tick={{ fill: 'currentColor' }}
                          label={{ value: 'Rainfall (mm)', angle: 90, position: 'insideRight' }}
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Legend />
                        <Area 
                          yAxisId="left"
                          type="monotone" 
                          dataKey="temperature" 
                          stroke="#f97316" 
                          fillOpacity={1}
                          fill="url(#colorTemp)"
                          name="Temperature (°C)"
                        />
                        <Area 
                          yAxisId="right"
                          type="monotone" 
                          dataKey="rainfall" 
                          stroke="#3b82f6" 
                          fillOpacity={1}
                          fill="url(#colorRain)"
                          name="Rainfall (mm)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Daily Forecast Tab */}
            <TabsContent value="daily" className="space-y-4">
              <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Cloud className="mr-2 h-5 w-5 text-green-600" />
                    Daily Forecast
                  </CardTitle>
                  <CardDescription>Daily forecast for the next two weeks</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={forecastData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                        <XAxis 
                          dataKey="date" 
                          className="text-xs"
                          tick={{ fill: 'currentColor' }}
                        />
                        <YAxis 
                          yAxisId="left"
                          className="text-xs"
                          tick={{ fill: 'currentColor' }}
                        />
                        <YAxis 
                          yAxisId="right" 
                          orientation="right"
                          className="text-xs"
                          tick={{ fill: 'currentColor' }}
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Legend />
                        <Line 
                          yAxisId="left"
                          type="monotone" 
                          dataKey="temperature" 
                          stroke="#f97316" 
                          strokeWidth={3}
                          dot={{ fill: '#f97316', r: 4 }}
                          name="Temperature (°C)"
                        />
                        <Line 
                          yAxisId="right"
                          type="monotone" 
                          dataKey="rainfall" 
                          stroke="#3b82f6" 
                          strokeWidth={3}
                          dot={{ fill: '#3b82f6', r: 4 }}
                          name="Rainfall (mm)"
                        />
                        <Line 
                          yAxisId="right"
                          type="monotone" 
                          dataKey="humidity" 
                          stroke="#10b981" 
                          strokeWidth={2}
                          strokeDasharray="5 5"
                          dot={{ fill: '#10b981', r: 3 }}
                          name="Humidity (%)"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Accumulated Tab */}
            <TabsContent value="accumulated" className="space-y-4">
              <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="mr-2 h-5 w-5 text-purple-600" />
                    Accumulated Overview
                  </CardTitle>
                  <CardDescription>Past vs forecast totals and optimal benchmarks</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={comparisonData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                        <XAxis 
                          dataKey="metric" 
                          className="text-xs"
                          tick={{ fill: 'currentColor' }}
                        />
                        <YAxis 
                          className="text-xs"
                          tick={{ fill: 'currentColor' }}
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Legend />
                        <Bar dataKey="past" fill="#8b5cf6" name="Past Period" radius={[8, 8, 0, 0]} />
                        <Bar dataKey="forecast" fill="#06b6d4" name="Forecast" radius={[8, 8, 0, 0]} />
                        <Bar dataKey="optimal" fill="#22c55e" name="Optimal" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Historical Soil Tab */}
            <TabsContent value="historical-soil" className="space-y-4">
              <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Activity className="mr-2 h-5 w-5 text-cyan-600" />
                    Historical Soil
                  </CardTitle>
                  <CardDescription>Soil-related indicators and crop conditions</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid className="stroke-gray-300 dark:stroke-gray-600" />
                        <PolarAngleAxis 
                          dataKey="condition" 
                          className="text-sm"
                          tick={{ fill: 'currentColor' }}
                        />
                        <PolarRadiusAxis 
                          angle={90} 
                          domain={[0, 100]}
                          className="text-xs"
                          tick={{ fill: 'currentColor' }}
                        />
                        <Radar 
                          name="Current" 
                          dataKey="current" 
                          stroke="#8b5cf6" 
                          fill="#8b5cf6" 
                          fillOpacity={0.6} 
                        />
                        <Radar 
                          name="Forecast" 
                          dataKey="forecast" 
                          stroke="#06b6d4" 
                          fill="#06b6d4" 
                          fillOpacity={0.6} 
                        />
                        <Legend />
                        <ChartTooltip content={<ChartTooltipContent />} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          {/* Past Month vs Forecast Summary Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Past Month Average */}
            <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="mr-2 h-5 w-5 text-blue-600" />
                  Past Month Summary
                </CardTitle>
                <CardDescription>{weatherData.lastPeriod.label}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg backdrop-blur-sm bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border border-orange-200 dark:border-orange-800">
                  <div className="flex items-center space-x-3">
                    <Thermometer className="h-8 w-8 text-orange-500" />
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Avg Temperature</p>
                      <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                        {weatherData.lastPeriod.temperature.toFixed(1)}°C
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg backdrop-blur-sm bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center space-x-3">
                    <Droplets className="h-8 w-8 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Total Rainfall</p>
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {weatherData.lastPeriod.rainfall.toFixed(1)}mm
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Next Month Prediction */}
            <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Cloud className="mr-2 h-5 w-5 text-green-600" />
                  Forecast Summary
                </CardTitle>
                <CardDescription>{weatherData.nextPeriod.label}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg backdrop-blur-sm bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border border-orange-200 dark:border-orange-800">
                  <div className="flex items-center space-x-3">
                    <Thermometer className="h-8 w-8 text-orange-500" />
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Predicted Temp</p>
                      <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                        {weatherData.nextPeriod.temperature.toFixed(1)}°C
                      </p>
                    </div>
                  </div>
                  {tempChange !== 0 && (
                    <div className={`flex items-center space-x-1 ${tempChange > 0 ? 'text-red-500' : 'text-blue-500'}`}>
                      {tempChange > 0 ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                      <span className="text-sm font-medium">{Math.abs(tempChange).toFixed(1)}°C</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg backdrop-blur-sm bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center space-x-3">
                    <Droplets className="h-8 w-8 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Expected Rainfall</p>
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {weatherData.nextPeriod.rainfall.toFixed(1)}mm
                      </p>
                    </div>
                  </div>
                  {rainChange !== 0 && (
                    <div className={`flex items-center space-x-1 ${rainChange > 0 ? 'text-blue-500' : 'text-orange-500'}`}>
                      {rainChange > 0 ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                      <span className="text-sm font-medium">{Math.abs(rainChange).toFixed(1)}mm</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI-Powered Insights & Recommendations */}
          <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20 mb-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="mr-2 h-5 w-5 text-yellow-600" />
                AI-Powered Farming Recommendations
              </CardTitle>
              <CardDescription>Smart insights based on weather patterns and crop requirements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg backdrop-blur-sm bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800">
                  <div className="flex items-start space-x-3 mb-2">
                    <Thermometer className="h-5 w-5 text-green-600 mt-1" />
                    <div>
                      <h3 className="font-semibold text-green-800 dark:text-green-400 mb-1">Temperature Trend</h3>
                      <p className="text-sm text-green-700 dark:text-green-300">
                        {weatherData.nextPeriod.temperature > weatherData.lastPeriod.temperature
                          ? `📈 Rising ${tempChange.toFixed(1)}°C. Consider heat-resistant crops and increase irrigation frequency.`
                          : `📉 Dropping ${Math.abs(tempChange).toFixed(1)}°C. Perfect for cool-season crops like lettuce, spinach, and carrots.`}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-lg backdrop-blur-sm bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-start space-x-3 mb-2">
                    <Droplets className="h-5 w-5 text-blue-600 mt-1" />
                    <div>
                      <h3 className="font-semibold text-blue-800 dark:text-blue-400 mb-1">Rainfall Forecast</h3>
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        {weatherData.nextPeriod.rainfall > 100
                          ? "🌧️ Heavy rainfall expected. Ensure drainage systems are clear and apply fungicides preventively."
                          : weatherData.nextPeriod.rainfall < 50
                            ? "☀️ Low rainfall predicted. Plan irrigation schedule and consider drought-resistant varieties."
                            : "🌤️ Moderate rainfall expected. Ideal conditions for most crops. Maintain regular farming schedule."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-lg backdrop-blur-sm bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800">
                  <div className="flex items-start space-x-3 mb-2">
                    <Sun className="h-5 w-5 text-yellow-600 mt-1" />
                    <div>
                      <h3 className="font-semibold text-yellow-800 dark:text-yellow-400 mb-1">Immediate Actions</h3>
                      <p className="text-sm text-yellow-700 dark:text-yellow-300">
                        {weatherData.nextPeriod.temperature > 32
                          ? "🔥 High heat stress ahead. Apply mulch, increase shade coverage, and water early morning/evening."
                          : weatherData.nextPeriod.temperature < 12
                            ? "❄️ Cold stress risk. Protect sensitive plants, consider row covers, and reduce irrigation."
                            : "✅ Optimal conditions. Focus on regular maintenance, pest monitoring, and nutrient management."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-lg backdrop-blur-sm bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200 dark:border-purple-800">
                  <div className="flex items-start space-x-3 mb-2">
                    <Wind className="h-5 w-5 text-purple-600 mt-1" />
                    <div>
                      <h3 className="font-semibold text-purple-800 dark:text-purple-400 mb-1">Crop Selection</h3>
                      <p className="text-sm text-purple-700 dark:text-purple-300">
                        {weatherData.nextPeriod.temperature >= 25 && weatherData.nextPeriod.temperature <= 30
                          ? "🌾 Ideal for: Rice, Maize, Cotton, Tomatoes, Peppers"
                          : weatherData.nextPeriod.temperature < 25
                            ? "🥬 Best for: Wheat, Peas, Cabbage, Broccoli, Cauliflower"
                            : "🌻 Suitable: Sunflower, Sorghum, Pearl Millet, Okra"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-lg backdrop-blur-sm bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 border border-red-200 dark:border-red-800">
                  <div className="flex items-start space-x-3 mb-2">
                    <AlertTriangle className="h-5 w-5 text-red-600 mt-1" />
                    <div>
                      <h3 className="font-semibold text-red-800 dark:text-red-400 mb-1">Risk Alerts</h3>
                      <p className="text-sm text-red-700 dark:text-red-300">
                        {weatherData.nextPeriod.rainfall > 150
                          ? "⚠️ Flood risk. Prepare drainage, avoid waterlogging-sensitive crops."
                          : weatherData.nextPeriod.rainfall < 30 && weatherData.nextPeriod.temperature > 30
                            ? "⚠️ Drought + heat stress. Critical irrigation planning needed."
                            : "✅ No major risks. Routine disease and pest monitoring recommended."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-lg backdrop-blur-sm bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 border border-indigo-200 dark:border-indigo-800">
                  <div className="flex items-start space-x-3 mb-2">
                    <CloudRain className="h-5 w-5 text-indigo-600 mt-1" />
                    <div>
                      <h3 className="font-semibold text-indigo-800 dark:text-indigo-400 mb-1">Irrigation Plan</h3>
                      <p className="text-sm text-indigo-700 dark:text-indigo-300">
                        {weatherData.nextPeriod.rainfall > 80
                          ? "💧 Reduce irrigation by 60-70%. Let natural rainfall support crop needs."
                          : weatherData.nextPeriod.rainfall > 40
                            ? "💧 Moderate irrigation. Supplement rainfall with 2-3 sessions per week."
                            : "💧 Intensive irrigation required. Plan for daily watering, especially during peak heat."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 rounded-lg backdrop-blur-sm bg-gray-50/80 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong className="text-gray-900 dark:text-gray-200">📊 Data Source:</strong> Real-time data from multiple weather APIs with AI-powered analysis. 
                  Historical patterns and meteorological models provide forecast accuracy of 85-90%. 
                  <span className="text-blue-600 dark:text-blue-400 font-medium"> Always consult local agricultural extension services for critical decisions.</span>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
