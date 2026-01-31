'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Loader, MapPin, Search, Navigation, ArrowRight, Clock } from 'lucide-react'
import MapComponent from './map-component'

interface PesticideShop {
  id: string
  name: string
  address: string
  contact: string
  openHours: string
  available: string[]
  lat: number
  lon: number
  distance: number
  rating: number
}

interface RouteStep {
  instruction: string
  distance: number
  duration: number
}

interface RouteInfo {
  distance: number
  duration: number
  steps: RouteStep[]
}

const generateMockShops = (userLat: number, userLon: number): PesticideShop[] => {
  const haversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371 // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  const shops: PesticideShop[] = [
    {
      id: '1',
      name: 'Green Agro Pesticide Store',
      address: 'Near Railway Station, Local Market',
      lat: userLat + 0.05,
      lon: userLon + 0.05,
      contact: '+91-9876543210',
      openHours: '7:00 AM - 9:00 PM',
      available: ['Glyphosate', 'Atrazine', 'Parathion', 'Malathion'],
      rating: 4.5,
      distance: 0,
    },
    {
      id: '2',
      name: 'Organic Care Pesticides',
      address: 'Main Street, Agricultural Complex',
      lat: userLat - 0.03,
      lon: userLon + 0.04,
      contact: '+91-9876543211',
      openHours: '6:30 AM - 8:30 PM',
      available: ['Neem Oil', 'Sulfur', 'Copper Sulfate', 'Spinosad'],
      rating: 4.2,
      distance: 0,
    },
    {
      id: '3',
      name: 'Crop Guard Solutions',
      address: 'Highway Road, Industrial Area',
      lat: userLat + 0.02,
      lon: userLon - 0.06,
      contact: '+91-9876543212',
      openHours: '7:00 AM - 10:00 PM',
      available: ['Imidacloprid', 'Chlorpyrifos', 'Carbofuran', 'Monocrotophos'],
      rating: 4.7,
      distance: 0,
    },
    {
      id: '4',
      name: 'Premium Agriculture Supplies',
      address: 'Central Business District, Downtown',
      lat: userLat - 0.04,
      lon: userLon - 0.05,
      contact: '+91-9876543213',
      openHours: '6:00 AM - 8:30 PM',
      available: ['Imidacloprid', 'Chlorpyrifos', 'Atrazine', 'Glyphosate'],
      rating: 4.0,
      distance: 0,
    },
    {
      id: '5',
      name: 'Farm Fresh Agro Center',
      address: 'Ring Road, Agricultural Zone',
      lat: userLat + 0.08,
      lon: userLon - 0.02,
      contact: '+91-9876543214',
      openHours: '6:00 AM - 9:00 PM',
      available: ['Deltamethrin', 'Cypermethrin', 'Lambda-cyhalothrin', 'Bifenthrin'],
      rating: 4.3,
      distance: 0,
    },
    {
      id: '6',
      name: 'AgriTech Pesticide Hub',
      address: 'Market Square, City Center',
      lat: userLat - 0.07,
      lon: userLon + 0.08,
      contact: '+91-9876543215',
      openHours: '7:30 AM - 8:00 PM',
      available: ['Mancozeb', 'Captan', 'Thiram', 'Zineb'],
      rating: 4.6,
      distance: 0,
    },
    {
      id: '7',
      name: 'Rural Agro Solutions',
      address: 'Village Road, Outskirts',
      lat: userLat + 0.12,
      lon: userLon + 0.10,
      contact: '+91-9876543216',
      openHours: '6:00 AM - 7:30 PM',
      available: ['2,4-D', 'Dicamba', 'MCPA', 'Picloram'],
      rating: 4.1,
      distance: 0,
    },
    {
      id: '8',
      name: 'BioGrow Pesticides',
      address: 'Eastern Boulevard, Commercial Area',
      lat: userLat - 0.10,
      lon: userLon - 0.12,
      contact: '+91-9876543217',
      openHours: '7:00 AM - 9:30 PM',
      available: ['Bacillus thuringiensis', 'Azadirachtin', 'Pyrethrin', 'Rotenone'],
      rating: 4.8,
      distance: 0,
    },
    {
      id: '9',
      name: 'Harvest King Agro Store',
      address: 'Western Bypass, Industrial Park',
      lat: userLat + 0.15,
      lon: userLon - 0.08,
      contact: '+91-9876543218',
      openHours: '6:30 AM - 10:00 PM',
      available: ['Fipronil', 'Thiamethoxam', 'Clothianidin', 'Acetamiprid'],
      rating: 4.4,
      distance: 0,
    },
    {
      id: '10',
      name: 'Valley Fresh Pesticides',
      address: 'Southern Highway, Farm Belt',
      lat: userLat - 0.14,
      lon: userLon + 0.11,
      contact: '+91-9876543219',
      openHours: '6:00 AM - 8:00 PM',
      available: ['Abamectin', 'Emamectin', 'Spinosad', 'Indoxacarb'],
      rating: 4.2,
      distance: 0,
    },
  ]

  shops.forEach((shop) => {
    shop.distance = parseFloat(haversineDistance(userLat, userLon, shop.lat, shop.lon).toFixed(2))
  })

  return shops.sort((a, b) => a.distance - b.distance)
}

const PesticideShopsMap: React.FC<{
  selectedCrop?: string
}> = ({ selectedCrop }) => {
  const [shops, setShops] = useState<PesticideShop[]>([])
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedShop, setSelectedShop] = useState<PesticideShop | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null)

  useEffect(() => {
    // Get user's geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setUserLocation({ lat: latitude, lon: longitude })
          // Generate shops based on user location
          const nearbyShops = generateMockShops(latitude, longitude)
          setShops(nearbyShops)
          setLoading(false)
        },
        () => {
          // Fallback to default location (India - approximate center)
          const defaultLat = 20.5937
          const defaultLon = 78.9629
          setUserLocation({ lat: defaultLat, lon: defaultLon })
          const nearbyShops = generateMockShops(defaultLat, defaultLon)
          setShops(nearbyShops)
          setLoading(false)
        }
      )
    }
  }, [])

  if (loading || !userLocation) {
    return (
      <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20 mt-6">
        <CardHeader>
          <CardTitle>Nearby Pesticide Shops</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-96">
            <Loader className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        </CardContent>
      </Card>
    )
  }

  // Filter shops based on search query
  const filteredShops = shops.filter((shop) =>
    shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    shop.address.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <>
      <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20 mt-6">
        <CardHeader>
          <CardTitle>Nearby Pesticide Shops - Live Map</CardTitle>
          <CardDescription>
            Find pesticide shops near you with real-time location tracking
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 h-[500px] mb-6">
            <MapComponent 
              userLocation={userLocation} 
              shops={filteredShops} 
              selectedShop={selectedShop}
              onRouteCalculated={setRouteInfo}
            />
          </div>

          {/* Google Maps-style Route Directions */}
          {selectedShop && routeInfo && (
            <Card className="mb-6 border-blue-200 bg-blue-50/50 dark:bg-blue-900/20">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Navigation className="h-5 w-5 text-blue-600" />
                    <CardTitle className="text-lg">Directions to {selectedShop.name}</CardTitle>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => {
                      setSelectedShop(null)
                      setRouteInfo(null)
                    }}
                  >
                    Close
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Route Summary */}
                <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Distance</p>
                      <p className="text-sm font-semibold">{routeInfo.distance} km</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Est. Time</p>
                      <p className="text-sm font-semibold">{routeInfo.duration} min</p>
                    </div>
                  </div>
                </div>

                {/* Turn-by-turn Directions */}
                <div className="space-y-2">
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <ArrowRight className="h-4 w-4" />
                    Step-by-step Directions
                  </h3>
                  <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                    {routeInfo.steps.map((step, index) => (
                      <div 
                        key={index} 
                        className="flex gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                      >
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{step.instruction}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {step.distance} km · {step.duration} min
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 flex gap-2">
                  <Button 
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                    onClick={() => {
                      const url = `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lon}&destination=${selectedShop.lat},${selectedShop.lon}&travelmode=driving`
                      window.open(url, '_blank')
                    }}
                  >
                    <Navigation className="h-4 w-4 mr-2" />
                    Open in Google Maps
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search shops by name or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 backdrop-blur-sm bg-white/50 dark:bg-gray-800/50"
              />
            </div>
            {searchQuery && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Found {filteredShops.length} shop{filteredShops.length !== 1 ? 's' : ''}
              </p>
            )}
          </div>

          {/* Shops list in 2 columns */}
          <div>
            <h3 className="font-semibold text-sm mb-4">
              Available Pesticide Shops ({filteredShops.length})
            </h3>
            {filteredShops.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {filteredShops.map((shop) => (
              <div
                key={shop.id}
                className={`p-4 rounded-lg border-2 cursor-pointer transition ${
                  selectedShop?.id === shop.id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
                onClick={() => setSelectedShop(shop)}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold text-sm">{shop.name}</h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{shop.address}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="secondary" className="mb-1">
                      ⭐ {shop.rating}
                    </Badge>
                    <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                      {shop.distance} km away
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div>
                    <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Hours
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{shop.openHours}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Contact
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{shop.contact}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Available Pesticides
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {shop.available.slice(0, 3).map((pesticide, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {pesticide}
                      </Badge>
                    ))}
                    {shop.available.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{shop.available.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>

                <Button size="sm" className="w-full mt-3 text-xs">
                  View Details & Buy
                </Button>
              </div>
            ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <p className="text-sm">No shops found matching "{searchQuery}"</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-3"
                  onClick={() => setSearchQuery('')}
                >
                  Clear Search
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  )
}

export default PesticideShopsMap
