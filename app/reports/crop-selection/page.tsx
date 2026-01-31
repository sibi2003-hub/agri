"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Sidebar } from "@/components/sidebar"
import { Sparkles, Loader2, Leaf, Droplets, Users, Warehouse, Bug, Sprout, Plus, Eye, MapPin, Snowflake, Phone, CheckCircle2, X, Search } from "lucide-react"

interface CropRecommendation {
  cropName: string
  suitabilityScore: number
  reasoning: string[]
  expectedYield: string
  profitability: string
  riskLevel: string
}

interface StoragePlace {
  id?: string
  name?: string
  region?: string
  type?: string
  capacity?: number
  coldStorage?: boolean
  distanceKm?: number
  contact?: string
  address?: string
  temperature?: string
  crops?: string[]
  facilities?: string[]
  phone?: string
  state?: string
  city?: string
}

export default function AICropSelectionPage() {
  const [loading, setLoading] = useState(false)
  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([])
  const [storagePlaces, setStoragePlaces] = useState<StoragePlace[]>([])
  const [storageLoading, setStorageLoading] = useState(false)
  const [storageError, setStorageError] = useState("")
  const [selectedStorage, setSelectedStorage] = useState<StoragePlace | null>(null)
  const [showStorageModal, setShowStorageModal] = useState(false)
  const [storageSearchQuery, setStorageSearchQuery] = useState("")
  const [formData, setFormData] = useState({
    waterAvailability: '',
    soilType: '',
    laborAvailability: '',
    storageInfrastructure: '',
    cropPreference: '',
    pestRisk: ''
  })

  useEffect(() => {
    const fetchStoragePlaces = async () => {
      setStorageLoading(true)
      setStorageError("")
      try {
        const response = await fetch("/storage-places.json", { cache: "no-store" })
        if (!response.ok) {
          throw new Error("Storage dataset not found")
        }
        const data = await response.json()
        const list = Array.isArray(data) ? data : data?.places || []
        const normalized: StoragePlace[] = list.map((item: any, index: number) => ({
          id: item.id?.toString() || `${index}`,
          name: item.name || item.location || item.facility || "Storage Facility",
          region: item.region || item.state || item.city || "",
          type: item.type || item.storageType || "General",
          capacity: Number(item.capacity || item.capacityTons || item.capacityMT || 0),
          coldStorage: Boolean(item.coldStorage ?? item.isColdStorage ?? item.cold_storage),
          distanceKm: item.distanceKm ? Number(item.distanceKm) : undefined,
          contact: item.contact || item.phone || "",
          address: item.address || "",
          temperature: item.temperature || "Ambient",
          crops: item.crops || [],
          facilities: item.facilities || [],
          phone: item.phone || item.contact || "",
          state: item.state || "",
          city: item.city || "",
        }))
        setStoragePlaces(normalized)
      } catch (error: any) {
        setStorageError(error?.message || "Failed to load storage dataset")
        setStoragePlaces([])
      } finally {
        setStorageLoading(false)
      }
    }

    fetchStoragePlaces()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const defaultClimate = {
      pH: 6.5,
      temperature: 28,
      rainfall: 100,
      region: "Tamil Nadu",
    }

    try {
      const response = await fetch('/api/crop-recommendation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          soilType: formData.soilType || "Loamy",
          pH: defaultClimate.pH,
          temperature: defaultClimate.temperature,
          rainfall: defaultClimate.rainfall,
          waterAvailability: formData.waterAvailability || "Good",
          region: defaultClimate.region,
          laborAvailability: formData.laborAvailability,
          storageInfrastructure: formData.storageInfrastructure,
          cropPreference: formData.cropPreference,
          pestRisk: formData.pestRisk,
        })
      })

      const data = await response.json()

      if (data.success) {
        setRecommendations(data.recommendations)
      } else {
        alert('Failed to get recommendations: ' + data.error)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to get crop recommendations')
    } finally {
      setLoading(false)
    }
  }

  const cropMeta: Record<string, { seedCost: number; waterNeeds: string; soils: string; season: string; pestRisk: string }> = {
    Rice: { seedCost: 3500, waterNeeds: "High", soils: "clay, loamy", season: "Kharif", pestRisk: "moderate" },
    Wheat: { seedCost: 2800, waterNeeds: "Medium", soils: "loamy, alluvial", season: "Rabi", pestRisk: "low" },
    Soybeans: { seedCost: 3000, waterNeeds: "Medium", soils: "loamy, sandy", season: "Kharif", pestRisk: "low" },
    Potatoes: { seedCost: 6000, waterNeeds: "Medium", soils: "sandy, loamy", season: "Rabi", pestRisk: "moderate" },
    Barley: { seedCost: 2200, waterNeeds: "Low", soils: "sandy, loamy", season: "Rabi", pestRisk: "low" },
  }

  const getCropMeta = (cropName: string) => {
    return cropMeta[cropName] || { seedCost: 3200, waterNeeds: "Medium", soils: "loamy", season: "Kharif", pestRisk: "low" }
  }

  const scoreStoragePlace = (place: StoragePlace) => {
    let score = 0
    if (place.coldStorage) score += 2
    if (place.capacity) score += Math.min(place.capacity / 1000, 2)
    if (typeof place.distanceKm === "number") {
      score += Math.max(0, 2 - place.distanceKm / 50)
    }
    if (formData.storageInfrastructure.toLowerCase().includes("cold") && place.coldStorage) {
      score += 1
    }
    return score
  }

  const recommendedStorage = [...storagePlaces]
    .sort((a, b) => scoreStoragePlace(b) - scoreStoragePlace(a))
    .filter(place => {
      if (!storageSearchQuery.trim()) return true
      const query = storageSearchQuery.toLowerCase()
      return (
        place.name?.toLowerCase().includes(query) ||
        place.region?.toLowerCase().includes(query) ||
        place.city?.toLowerCase().includes(query) ||
        place.state?.toLowerCase().includes(query) ||
        place.type?.toLowerCase().includes(query)
      )
    })
    .slice(0, 5)

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50 dark:from-gray-900 dark:via-green-900/20 dark:to-emerald-900/20">
      <Sidebar />

      <div className="flex-1 p-6 md:ml-64 ml-0">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">AI Crop Selection</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Get personalized crop recommendations based on your farm conditions
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-white/80 dark:bg-gray-900/80">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Leaf className="h-5 w-5 text-green-600" />
                  Farm Conditions
                </CardTitle>
                <CardDescription>Enter your current farm conditions for AI analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="waterAvailability" className="flex items-center gap-2">
                        <Droplets className="h-4 w-4 text-blue-600" />
                        Water Availability
                      </Label>
                      <Select
                        value={formData.waterAvailability}
                        onValueChange={(value) => setFormData({ ...formData, waterAvailability: value })}
                      >
                        <SelectTrigger id="waterAvailability">
                          <SelectValue placeholder="Select water availability" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Adequate">Adequate</SelectItem>
                          <SelectItem value="Moderate">Moderate</SelectItem>
                          <SelectItem value="Low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="soilType" className="flex items-center gap-2">
                        <Sprout className="h-4 w-4 text-green-600" />
                        Soil Type
                      </Label>
                      <Select
                        value={formData.soilType}
                        onValueChange={(value) => setFormData({ ...formData, soilType: value })}
                      >
                        <SelectTrigger id="soilType">
                          <SelectValue placeholder="Select soil type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Loamy">Loamy</SelectItem>
                          <SelectItem value="Clay">Clay</SelectItem>
                          <SelectItem value="Sandy">Sandy</SelectItem>
                          <SelectItem value="Silty">Silty</SelectItem>
                          <SelectItem value="Black">Black</SelectItem>
                          <SelectItem value="Red">Red</SelectItem>
                          <SelectItem value="Alluvial">Alluvial</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="laborAvailability" className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-purple-600" />
                        Labor Availability
                      </Label>
                      <Select
                        value={formData.laborAvailability}
                        onValueChange={(value) => setFormData({ ...formData, laborAvailability: value })}
                      >
                        <SelectTrigger id="laborAvailability">
                          <SelectValue placeholder="Select labor availability" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Abundant">Abundant labor</SelectItem>
                          <SelectItem value="Limited">Limited labor</SelectItem>
                          <SelectItem value="Family">Family labor</SelectItem>
                          <SelectItem value="Mechanized">Mechanized</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="storageInfrastructure" className="flex items-center gap-2">
                        <Warehouse className="h-4 w-4 text-amber-600" />
                        Storage & Infrastructure
                      </Label>
                      <Select
                        value={formData.storageInfrastructure}
                        onValueChange={(value) => setFormData({ ...formData, storageInfrastructure: value })}
                      >
                        <SelectTrigger id="storageInfrastructure">
                          <SelectValue placeholder="Select storage" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="On-farm">On-farm storage</SelectItem>
                          <SelectItem value="Community">Community storage</SelectItem>
                          <SelectItem value="Cold">Cold storage</SelectItem>
                          <SelectItem value="None">No storage</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cropPreference" className="flex items-center gap-2">
                        <Leaf className="h-4 w-4 text-green-600" />
                        Crop Preference
                      </Label>
                      <Select
                        value={formData.cropPreference}
                        onValueChange={(value) => setFormData({ ...formData, cropPreference: value })}
                      >
                        <SelectTrigger id="cropPreference">
                          <SelectValue placeholder="Select crop preference" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Conventional">Conventional farming</SelectItem>
                          <SelectItem value="Organic">Organic farming</SelectItem>
                          <SelectItem value="High-Value">High-value crops</SelectItem>
                          <SelectItem value="Cash">Cash crops</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="pestRisk" className="flex items-center gap-2">
                        <Bug className="h-4 w-4 text-red-600" />
                        Pest Risk
                      </Label>
                      <Select
                        value={formData.pestRisk}
                        onValueChange={(value) => setFormData({ ...formData, pestRisk: value })}
                      >
                        <SelectTrigger id="pestRisk">
                          <SelectValue placeholder="Select pest risk" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Low">Low</SelectItem>
                          <SelectItem value="Moderate">Moderate</SelectItem>
                          <SelectItem value="High">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Get AI Recommendations
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="bg-white/80 dark:bg-gray-900/80">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Warehouse className="h-5 w-5 text-amber-600" />
                    Storage Places
                  </CardTitle>
                  <CardDescription>Nearby storage facilities from your dataset</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search by area, region, or name..."
                      value={storageSearchQuery}
                      onChange={(e) => setStorageSearchQuery(e.target.value)}
                      className="pl-10 bg-white dark:bg-gray-950"
                    />

                    {/* Real-time Search Results Dropdown */}
                    {storageSearchQuery.trim() && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
                        {recommendedStorage.length > 0 ? (
                          <div className="p-2">
                            <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 px-3 py-2">
                              Found {recommendedStorage.length} storage place{recommendedStorage.length !== 1 ? 's' : ''}
                            </div>
                            {recommendedStorage.map((place, index) => (
                              <div
                                key={place.id || `${place.name}-${index}`}
                                onClick={() => {
                                  setSelectedStorage(place)
                                  setShowStorageModal(true)
                                  setStorageSearchQuery("")
                                }}
                                className="px-3 py-2 hover:bg-green-50 dark:hover:bg-green-900/20 cursor-pointer rounded transition-colors border-b border-gray-100 dark:border-gray-800 last:border-b-0"
                              >
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="font-medium text-gray-900 dark:text-white text-sm">
                                      {place.name}
                                    </p>
                                    <div className="flex items-center gap-2 mt-1">
                                      <MapPin className="h-3 w-3 text-purple-600" />
                                      <span className="text-xs text-gray-600 dark:text-gray-400">
                                        {place.region}
                                      </span>
                                      {typeof place.distanceKm === "number" && (
                                        <span className="text-xs text-gray-500 dark:text-gray-500">
                                          • {place.distanceKm} km
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  {place.coldStorage && (
                                    <Badge className="bg-blue-100 text-blue-700 text-xs flex items-center gap-1">
                                      <Snowflake className="h-3 w-3" />
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400 text-center">
                            No storage places match "{storageSearchQuery}"
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {storageLoading && (
                    <div className="text-sm text-gray-500">Loading storage places...</div>
                  )}
                  {storageError && (
                    <div className="text-sm text-red-600">
                      {storageError}. Add your dataset at public/storage-places.json
                    </div>
                  )}
                  
                  {/* Show prompt when not searching */}
                  {!storageLoading && !storageSearchQuery.trim() && (
                    <div className="rounded-lg border border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900/50 p-6 text-center">
                      <Search className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600 dark:text-gray-400 font-medium">
                        Search for storage places by area or region
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                        Type in the search bar above to find nearby storage facilities
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-white/80 dark:bg-gray-900/80">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-blue-600" />
                    AI Recommendations
                  </CardTitle>
                  <CardDescription>Personalized crop suggestions for your farm</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {recommendations.length === 0 && !loading && (
                    <div className="rounded-lg border border-dashed border-gray-200 dark:border-gray-700 p-6 text-center text-sm text-gray-500">
                      Submit your farm conditions to see AI recommendations.
                    </div>
                  )}

                  {recommendations.map((crop, index) => {
                    const meta = getCropMeta(crop.cropName)
                    return (
                      <div key={crop.cropName} className="rounded-lg border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-lg font-bold text-gray-500">#{index + 1}</span>
                            <span className="text-lg font-semibold">{crop.cropName}</span>
                          </div>
                          <Badge className="bg-green-100 text-green-700">{Math.round(crop.suitabilityScore)}% Match</Badge>
                        </div>

                        <div className="mt-3 rounded-md bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-900 p-2 text-sm text-green-700 dark:text-green-300">
                          Seed cost per acre: ₹ {meta.seedCost.toLocaleString("en-IN")}
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <span><strong>Water needs:</strong> {meta.waterNeeds}</span>
                          <span><strong>Soil:</strong> {meta.soils}</span>
                          <span><strong>Growing Season:</strong> {meta.season}</span>
                          <span><strong>Pest Risk:</strong> {meta.pestRisk}</span>
                        </div>

                        <div className="mt-4 flex gap-2">
                          <Button size="sm" className="bg-green-600 hover:bg-green-700">
                            <Plus className="mr-2 h-4 w-4" />
                            Add to Plan
                          </Button>
                          <Button size="sm" variant="outline">
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Storage Details Modal */}
      <Dialog open={showStorageModal} onOpenChange={setShowStorageModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <Warehouse className="h-6 w-6 text-amber-600" />
              {selectedStorage?.name}
            </DialogTitle>
            <DialogDescription>
              Complete facility information and specifications
            </DialogDescription>
          </DialogHeader>

          {selectedStorage && (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Storage Type</p>
                  <p className="text-lg text-gray-900 dark:text-white">{selectedStorage.type}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Region</p>
                  <p className="text-lg text-gray-900 dark:text-white">{selectedStorage.region}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Capacity</p>
                  <p className="text-lg font-bold text-green-600">{selectedStorage.capacity?.toLocaleString("en-IN")} MT</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Distance</p>
                  <p className="text-lg text-gray-900 dark:text-white">{typeof selectedStorage.distanceKm === "number" ? `${selectedStorage.distanceKm} km` : "N/A"}</p>
                </div>
              </div>

              {/* Temperature & Cold Storage */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  {selectedStorage.coldStorage ? (
                    <CheckCircle2 className="h-5 w-5 text-blue-600" />
                  ) : (
                    <X className="h-5 w-5 text-gray-400" />
                  )}
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {selectedStorage.coldStorage ? "Cold Storage Available" : "Standard Storage"}
                  </p>
                </div>
                {selectedStorage.temperature && (
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Temperature Range: <strong>{selectedStorage.temperature}</strong>
                  </p>
                )}
              </div>

              {/* Contact Information */}
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Phone className="h-4 w-4 text-green-600" />
                  Contact Information
                </h4>
                <div className="space-y-2 text-sm">
                  {selectedStorage.phone && (
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">Phone</p>
                      <p className="font-medium text-gray-900 dark:text-white">{selectedStorage.phone}</p>
                    </div>
                  )}
                  {selectedStorage.address && (
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">Address</p>
                      <p className="font-medium text-gray-900 dark:text-white">{selectedStorage.address}</p>
                    </div>
                  )}
                  {selectedStorage.city && selectedStorage.state && (
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">Location</p>
                      <p className="font-medium text-gray-900 dark:text-white">{selectedStorage.city}, {selectedStorage.state}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Facilities */}
              {selectedStorage.facilities && selectedStorage.facilities.length > 0 && (
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Facilities</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedStorage.facilities.map((facility, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">{facility}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suitable Crops */}
              {selectedStorage.crops && selectedStorage.crops.length > 0 && (
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Leaf className="h-4 w-4 text-green-600" />
                    Suitable Crops
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedStorage.crops.map((crop, idx) => (
                      <Badge key={idx} className="bg-green-100 text-green-700">
                        {crop}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Button */}
              <div className="flex gap-2">
                <Button className="flex-1 bg-green-600 hover:bg-green-700">
                  <Plus className="mr-2 h-4 w-4" />
                  Select This Storage
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setShowStorageModal(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
