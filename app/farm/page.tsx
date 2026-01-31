"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Sidebar } from "@/components/sidebar"
import { Tractor, Save } from "lucide-react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/contexts/language-context"

export default function FarmPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [user, setUser] = useState<any>(null)
  const [formData, setFormData] = useState({
    acres: "",
    soilType: "",
    landMoisture: "",
    cropsGrown: "",
    fertilizer: "",
    notes: "",
    waterAvailability: "",
    season: "",
  })
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const currentUser = localStorage.getItem("agriAI_currentUser")
    if (!currentUser) {
      router.push("/login")
      return
    }

    const userData = JSON.parse(currentUser)
    const userId = userData._id || userData.id
    setUser({ ...userData, id: userId })

    // Fetch farm data from database
    fetchFarmData(userId)
  }, [router])

  const fetchFarmData = async (userId: string) => {
    try {
      const response = await fetch(`/api/farms?userId=${userId}`)
      const data = await response.json()

      if (data.success && data.farm) {
        setFormData({
          acres: data.farm.acres?.toString() || '',
          soilType: data.farm.soilType || '',
          landMoisture: data.farm.landMoisture || '',
          cropsGrown: data.farm.cropsGrown || '',
          fertilizer: data.farm.fertilizer || '',
          notes: data.farm.notes || '',
          waterAvailability: data.farm.waterAvailability || '',
          season: data.farm.season || '',
        })
      }
    } catch (error) {
      console.error('Failed to fetch farm data:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    // Validation
    if (!formData.acres || !formData.soilType) {
      setError(t('fillAllFields'))
      setLoading(false)
      return
    }

    try {
      // Create farm record via API
      const response = await fetch('/api/farms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          ...formData,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save farm data')
      }

      setSuccess(t('farmInfoSaved'))
    } catch (err: any) {
      setError(err.message || t('failedToSaveFarm'))
    }

    setLoading(false)
  }

  if (!user) {
    return <div>{t('loading')}</div>
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50 dark:from-gray-900 dark:via-green-900/20 dark:to-emerald-900/20">
      <Sidebar />
      <div className="flex-1 p-6 md:ml-64">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{t('farmInfoTitle')}</h1>
            <p className="text-gray-600 dark:text-gray-400">
              {t('farmInfoSubtitle')}
            </p>
          </div>

          <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Tractor className="mr-2 h-5 w-5 text-blue-600" />
                {t('currentSeasonInfo')}
              </CardTitle>
              <CardDescription>{t('enterFarmDetails')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="acres">{t('acresOfLand')} *</Label>
                    <Input
                      id="acres"
                      type="number"
                      step="0.1"
                      value={formData.acres}
                      onChange={(e) => setFormData({ ...formData, acres: e.target.value })}
                      className="backdrop-blur-sm bg-white/50 dark:bg-gray-800/50"
                      placeholder={t('acresPlaceholder')}
                      required
                    />
                  </div>


                  <div className="space-y-2">
                    <Label htmlFor="soilType">{t('soilTypeLabel')} *</Label>
                    <Select
                      value={formData.soilType}
                      onValueChange={(value) => setFormData({ ...formData, soilType: value })}
                    >
                      <SelectTrigger className="backdrop-blur-sm bg-white/50 dark:bg-gray-800/50">
                        <SelectValue placeholder={t('selectSoilType')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="clay">{t('clay')}</SelectItem>
                        <SelectItem value="sandy">{t('sandy')}</SelectItem>
                        <SelectItem value="loamy">{t('loamy')}</SelectItem>
                        <SelectItem value="silty">{t('silt')}</SelectItem>
                        <SelectItem value="peaty">{t('peaty')}</SelectItem>
                        <SelectItem value="chalky">{t('chalky')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="landMoisture">{t('landMoistureLabel')}</Label>
                    <Select
                      value={formData.landMoisture}
                      onValueChange={(value) => setFormData({ ...formData, landMoisture: value })}
                    >
                      <SelectTrigger className="backdrop-blur-sm bg-white/50 dark:bg-gray-800/50">
                        <SelectValue placeholder={t('selectMoisture')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="very-dry">{t('dry')}</SelectItem>
                        <SelectItem value="dry">{t('dry')}</SelectItem>
                        <SelectItem value="moderate">{t('moderate')}</SelectItem>
                        <SelectItem value="moist">{t('wet')}</SelectItem>
                        <SelectItem value="very-moist">{t('wet')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fertilizer">{t('fertilizerType')}</Label>
                    <Select
                      value={formData.fertilizer}
                      onValueChange={(value) => setFormData({ ...formData, fertilizer: value })}
                    >
                      <SelectTrigger className="backdrop-blur-sm bg-white/50 dark:bg-gray-800/50">
                        <SelectValue placeholder={t('selectFertilizer')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="organic">{t('organic')}</SelectItem>
                        <SelectItem value="synthetic">{t('chemical')}</SelectItem>
                        <SelectItem value="mixed">{t('mixed')}</SelectItem>
                        <SelectItem value="none">{t('none')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="waterAvailability">Water Availability</Label>
                    <Select
                      value={formData.waterAvailability}
                      onValueChange={(value) => setFormData({ ...formData, waterAvailability: value })}
                    >
                      <SelectTrigger className="backdrop-blur-sm bg-white/50 dark:bg-gray-800/50">
                        <SelectValue placeholder="Select input" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="abundant">Abundant</SelectItem>
                        <SelectItem value="adequate">Adequate</SelectItem>
                        <SelectItem value="limited">Limited</SelectItem>
                        <SelectItem value="scarce">Scarce</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="season">Season</Label>
                    <Select
                      value={formData.season}
                      onValueChange={(value) => setFormData({ ...formData, season: value })}
                    >
                      <SelectTrigger className="backdrop-blur-sm bg-white/50 dark:bg-gray-800/50">
                        <SelectValue placeholder="Select input" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="spring">Spring</SelectItem>
                        <SelectItem value="summer">Summer</SelectItem>
                        <SelectItem value="autumn">Autumn</SelectItem>
                        <SelectItem value="winter">Winter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cropsGrown">Crops Grown</Label>
                  <Input
                    id="cropsGrown"
                    type="text"
                    value={formData.cropsGrown}
                    onChange={(e) => setFormData({ ...formData, cropsGrown: e.target.value })}
                    className="backdrop-blur-sm bg-white/50 dark:bg-gray-800/50"
                    placeholder="e.g., Wheat, Corn, Soybeans, Tomatoes"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Additional Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="backdrop-blur-sm bg-white/50 dark:bg-gray-800/50 min-h-[100px]"
                    placeholder="Any additional information about your farm, challenges, or goals..."
                  />
                </div>

                {success && (
                  <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20">
                    <AlertDescription className="text-green-700 dark:text-green-400">{success}</AlertDescription>
                  </Alert>
                )}

                {error && (
                  <Alert className="border-red-200 bg-red-50 dark:bg-red-900/20">
                    <AlertDescription className="text-red-700 dark:text-red-400">{error}</AlertDescription>
                  </Alert>
                )}

                <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={loading}>
                  <Save className="mr-2 h-4 w-4" />
                  {loading ? "Saving..." : "Save Farm Record"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
