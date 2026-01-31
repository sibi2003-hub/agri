"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Sidebar } from "@/components/sidebar"
import { User, Save, Eye, EyeOff } from "lucide-react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/contexts/language-context"

export default function PersonalPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [user, setUser] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: "",
    gmail: "",
    location: "",
    password: "",
    confirmPassword: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const normalizeUserId = (rawId: any) => {
    if (!rawId) return ""
    if (typeof rawId === "string") return rawId
    if (typeof rawId === "object") {
      if (rawId.$oid && typeof rawId.$oid === "string") return rawId.$oid
      if (Array.isArray(rawId.id?.data)) {
        return rawId.id.data
          .map((byte: number) => byte.toString(16).padStart(2, "0"))
          .join("")
      }
    }
    return ""
  }

  useEffect(() => {
    const currentUser = localStorage.getItem("agriAI_currentUser")
    if (!currentUser) {
      router.push("/login")
      return
    }

    const userData = JSON.parse(currentUser)
    // Ensure userId is available (MongoDB uses _id)
    const userId = normalizeUserId(userData._id) || userData.id
    setUser({ ...userData, id: userId, _id: userId })

    // Fetch user data from database
    fetchUserData(userId)
  }, [router])

  const fetchUserData = async (userId: string) => {
    try {
      const response = await fetch(`/api/users?userId=${userId}`)
      const data = await response.json()

      if (data.success && data.user) {
        setFormData({
          name: data.user.name || '',
          gmail: data.user.gmail || '',
          location: data.user.location || '',
          password: '',
          confirmPassword: '',
        })
      }
    } catch (error) {
      console.error('Failed to fetch user data:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    if (!user?.id) {
      setError(t('failedToUpdate'))
      setLoading(false)
      return
    }

    // Validation for password change
    if (formData.password && formData.password !== formData.confirmPassword) {
      setError(t('passwordsNotMatch'))
      setLoading(false)
      return
    }

    if (formData.password && formData.password.length < 6) {
      setError(t('passwordMinLength'))
      setLoading(false)
      return
    }

    try {
      // Update user profile via API
      const updateData: any = {
        userId: user.id,
        location: formData.location,
      }

      // Only include password if provided
      if (formData.password) {
        updateData.password = formData.password
      }

      const response = await fetch('/api/users', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update profile')
      }

      // Update local user object
      if (data.user) {
        const updatedUser = { ...user, ...data.user }
        localStorage.setItem("agriAI_currentUser", JSON.stringify(updatedUser))
        setUser(updatedUser)
        
        // Update form data with saved values to show they persist
        setFormData({
          name: data.user.name || formData.name,
          gmail: data.user.gmail || formData.gmail,
          location: data.user.location || formData.location,
          password: "",
          confirmPassword: "",
        })
      }

      setSuccess(t('personalInfoUpdated'))
      
      // Auto-dismiss success message after 5 seconds
      setTimeout(() => {
        setSuccess("")
      }, 5000)
    } catch (err: any) {
      setError(err.message || t('failedToUpdate'))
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
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{t('personalInfoTitle')}</h1>
            <p className="text-gray-600 dark:text-gray-400">{t('personalInfoSubtitle')}</p>
          </div>

          <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="mr-2 h-5 w-5 text-green-600" />
                {t('profileSettings')}
              </CardTitle>
              <CardDescription>{t('updatePersonalInfo')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">{t('fullName')}</Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      readOnly
                      className="backdrop-blur-sm bg-gray-100/50 dark:bg-gray-800/50 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-500">{t('nameCannotChange')}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gmail">{t('email')}</Label>
                  <Input
                    id="gmail"
                    type="email"
                    value={formData.gmail}
                    readOnly
                    className="backdrop-blur-sm bg-gray-100/50 dark:bg-gray-800/50 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-500">{t('emailCannotChange')}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">{t('location')}</Label>
                  <Input
                    id="location"
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="backdrop-blur-sm bg-white/50 dark:bg-gray-800/50"
                    placeholder={t('enterLocation')}
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    💡 This location will be used for climate and weather analysis reports. 
                    Enter city name (e.g., "Mumbai, India" or "New York, USA")
                  </p>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{t('changePassword')}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="password">{t('newPassword')}</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          className="backdrop-blur-sm bg-white/50 dark:bg-gray-800/50 pr-10"
                          placeholder={t('leaveBlankPassword')}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">{t('confirmNewPassword')}</Label>
                      <Input
                        id="confirmPassword"
                        type={showPassword ? "text" : "password"}
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="backdrop-blur-sm bg-white/50 dark:bg-gray-800/50"
                        placeholder={t('confirmPasswordPlaceholder')}
                      />
                    </div>
                  </div>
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
                  {loading ? t('saving') : t('saveChanges')}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
