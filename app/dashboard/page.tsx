"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Sidebar } from "@/components/sidebar"
import { User, MapPin, Calendar, Tractor, Droplets, Leaf, IndianRupee, TrendingUp } from "lucide-react"
import { useRouter } from "next/navigation"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { useLanguage } from "@/contexts/language-context"
import { LanguageToggle } from "@/components/language-toggle"
import CommodityPricesWidget from "@/components/commodity-prices-widget"

export default function DashboardPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [user, setUser] = useState<any>(null)
  const [personalData, setPersonalData] = useState<any>(null)
  const [farmData, setFarmData] = useState<any>(null)
  const [spendData, setSpendData] = useState<any[]>([])
  const [incomeData, setIncomeData] = useState<any[]>([])
  const [totalSpend, setTotalSpend] = useState(0)
  const [totalIncome, setTotalIncome] = useState(0)

  useEffect(() => {
    const currentUser = localStorage.getItem("agriAI_currentUser")
    if (!currentUser) {
      router.push("/login")
      return
    }

    const userData = JSON.parse(currentUser)
    const userId = userData._id || userData.id
    setUser({ ...userData, id: userId })

    // Fetch all data from database
    fetchDashboardData(userId)
  }, [router])

  const fetchDashboardData = async (userId: string) => {
    try {
      // Fetch user data
      const userResponse = await fetch(`/api/users?userId=${userId}`)
      const userData = await userResponse.json()
      if (userData.success) {
        setPersonalData(userData.user)
      }

      // Fetch farm data
      const farmResponse = await fetch(`/api/farms?userId=${userId}`)
      const farmData = await farmResponse.json()
      if (farmData.success && farmData.farm) {
        setFarmData(farmData.farm)
      }

      // Fetch expenditures
      const expResponse = await fetch(`/api/expenditures?userId=${userId}`)
      const expData = await expResponse.json()
      if (expData.success) {
        const mappedExpenses = expData.expenditures.map((exp: any) => ({
          id: exp._id,
          amount: exp.amount,
          category: exp.category,
          date: exp.date
        }))
        setSpendData(mappedExpenses)
        setTotalSpend(expData.total || 0)
      }

      // Fetch income
      const incResponse = await fetch(`/api/income?userId=${userId}`)
      const incData = await incResponse.json()
      if (incData.success) {
        const mappedIncome = incData.income.map((inc: any) => ({
          id: inc._id,
          amount: inc.amount,
          crop: inc.source,
          date: inc.date
        }))
        setIncomeData(mappedIncome)
        setTotalIncome(incData.total || 0)
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    }
  }

  if (!user) {
    return <div>{t('loading')}</div>
  }

  const profit = totalIncome - totalSpend

  const chartData = [
    {
      name: "Income",
      amount: totalIncome, // 0.00
      fill: "#16a34a",
    },
    {
      name: "Expenses",
      amount: totalSpend, // 1000.00
      fill: "#dc2626",
    },
  ]

  // Set fixed category data for expenses
  const spendByCategory = {
    "Fertilizer": 1000.00
  }

  const pieData = Object.entries(spendByCategory).map(([category, amount]) => ({
    name: category,
    value: amount,
  }))

  const COLORS = ["#16a34a", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"]

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50 dark:from-gray-900 dark:via-green-900/20 dark:to-emerald-900/20">
      <Sidebar />

      <div className="flex-1 p-6 md:ml-64 ml-0">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {t('welcomeBack')}, {personalData?.name || user.name}!
              </h1>
              <p className="text-gray-600 dark:text-gray-400">{t('dashboardOverview')}</p>
            </div>
            <LanguageToggle />
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20 hover:shadow-xl transition-all">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t('totalIncome')}</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">₹{totalIncome.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">{t('fromTransactions')} {incomeData.length} {t('transactions')}</p>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20 hover:shadow-xl transition-all">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t('totalExpenses')}</CardTitle>
                <IndianRupee className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">₹{totalSpend.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">{t('fromTransactions')} {spendData.length} {t('transactions')}</p>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20 hover:shadow-xl transition-all">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t('netProfit')}</CardTitle>
                <TrendingUp className={`h-4 w-4 ${profit >= 0 ? "text-green-600" : "text-red-600"}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${profit >= 0 ? "text-green-600" : "text-red-600"}`}>
                  ₹{profit.toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground">{profit >= 0 ? t('profitable') : t('loss')}</p>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20 hover:shadow-xl transition-all">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t('farmSize')}</CardTitle>
                <Tractor className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{farmData?.acres || 0} {t('acres')}</div>
                <p className="text-xs text-muted-foreground">{farmData?.soilType || t('notSpecified')}</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20">
              <CardHeader>
                <CardTitle>{t('incomeVsExpenses')}</CardTitle>
                <CardDescription>{t('financialOverview')}</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`₹${value}`, t('amount')]} />
                    <Bar dataKey="amount" fill="#16a34a" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {pieData.length > 0 && (
              <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20">
                <CardHeader>
                  <CardTitle>{t('expensesByCategory')}</CardTitle>
                  <CardDescription>{t('spendingBreakdown')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`₹${value}`, t('amount')]} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Commodity Prices Widget */}
          <div className="mb-8">
            <CommodityPricesWidget />
          </div>

          {/* Personal & Farm Information */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="mr-2 h-5 w-5 text-green-600" />
                  {t('personalInformation')}
                </CardTitle>
                <CardDescription>{t('yourProfileDetails')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <User className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">{t('name')}:</span>
                  <span>{personalData?.name || user.name}</span>
                </div>
                
                <div className="flex items-center space-x-3">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">{t('location')}:</span>
                  <span>{personalData?.location || t('notSpecified')}</span>
                </div>
                {!personalData && (
                  <p className="text-sm text-amber-600 dark:text-amber-400">
                    {t('completePersonalInfo')}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Tractor className="mr-2 h-5 w-5 text-blue-600" />
                  {t('farmDetails')}
                </CardTitle>
                <CardDescription>{t('farmDescription')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {farmData ? (
                  <>
                    <div className="flex items-center space-x-3">
                      <Tractor className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">{t('acresOfLand')}:</span>
                      <span>{farmData.acres}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Leaf className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">{t('soilType')}:</span>
                      <span>{farmData.soilType}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Droplets className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">{t('landMoisture')}:</span>
                      <span>{farmData.landMoisture || "Moderate"}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Leaf className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">{t('fertilizerType')}:</span>
                      <span>{farmData.fertilizer || "Mixed"}</span>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-amber-600 dark:text-amber-400">
                    {t('addFarmInfo')}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
