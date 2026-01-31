"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useLanguage } from "@/contexts/language-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Sidebar } from "@/components/sidebar"
import { TrendingUp, Plus, Trash2, IndianRupee, FileText, Share2, Download } from "lucide-react"
import { useRouter } from "next/navigation"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

// Approximate market price per kilogram (₹) for crops
const MARKET_PRICE_INR: Record<string, number> = {
  wheat: 217,
  corn: 242,
  rice: 192,
  soybeans: 217,
  potatoes: 30,
  cotton: 60,
  barley: 180,
  carrots: 25,
  lettuce: 40,
  tomatoes: 80,
}

export default function IncomePage() {
  const { t } = useLanguage()
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [incomeData, setIncomeData] = useState<any[]>([])
  const [formData, setFormData] = useState({
    crop: "",
    amount: "",
    date: new Date().toISOString().split("T")[0],
  })
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [calcReport, setCalcReport] = useState<any | null>(null)
  const [calcError, setCalcError] = useState("")
  const [totalSpend, setTotalSpend] = useState(0)

  useEffect(() => {
    const currentUser = localStorage.getItem("agriAI_currentUser")
    if (!currentUser) {
      router.push("/login")
      return
    }

    const userData = JSON.parse(currentUser)
    const userId = userData._id || userData.id
    setUser({ ...userData, id: userId })

    // Fetch income data from database
    fetchIncomeData(userId)
    
    // Calculate and set total expenses
    fetchExpenses(userId)
    
  }, [router])

  const fetchIncomeData = async (userId: string) => {
    try {
      const response = await fetch(`/api/income?userId=${userId}`)
      const data = await response.json()

      if (data.success && data.income) {
        const mappedData = data.income.map((inc: any) => ({
          id: inc._id,
          crop: inc.source,
          amount: inc.amount,
          date: inc.date.split('T')[0],
          createdAt: inc.createdAt
        }))
        setIncomeData(mappedData)
      }
    } catch (error) {
      console.error('Failed to fetch income data:', error)
    }
  }

  const fetchExpenses = async (userId: string) => {
    try {
      const response = await fetch(`/api/expenditures?userId=${userId}`)
      const data = await response.json()

      if (data.success) {
        setTotalSpend(data.total || 0)
      }
    } catch (error) {
      console.error('Failed to fetch expenses:', error)
    }
  }

  const calculateEstimate = async () => {
    if (!user) return
    setCalcError("")

    try {
      // Fetch farm data
      const farmResponse = await fetch(`/api/farms?userId=${user.id}`)
      const farmData = await farmResponse.json()
      
      const acres = farmData.success && farmData.farm ? Number(farmData.farm.acres || 0) : 0
      if (!acres || Number.isNaN(acres)) {
        setCalcError(t('fillFarmDetailsError'))
        setCalcReport(null)
        return
      }

      // Use the calculated totalSpend value from API
      const totalSpending = totalSpend

      // Fetch crop plan
      const planResponse = await fetch(`/api/history?userId=${user.id}`)
      const planData = await planResponse.json()
      
      const plan = planData.success ? planData.history : []
      const selectedCropKey: string = plan?.[0]?.key || "wheat"
      const seedsCount: number = plan?.[0]?.seeds?.length ? Number(plan[0].seeds.length) : 1

      // Market price (₹/kg)
      const marketPrice = MARKET_PRICE_INR[selectedCropKey] || 150

      // Estimated revenue = market price × acres × seeds purchased (approximation)
      const estimatedRevenue = marketPrice * acres * seedsCount

      const profit = estimatedRevenue - totalSpending

      const report = {
        crop: selectedCropKey,
        acres,
        seedsCount,
        totalSpending,
        marketPrice,
        estimatedRevenue,
        profit,
        createdAt: new Date().toISOString(),
      }
      setCalcReport(report)
    } catch (error) {
      console.error('Failed to calculate estimate:', error)
      setCalcError('Failed to calculate estimate')
    }
  }

  const exportReport = () => {
    if (!calcReport) return
    const blob = new Blob([JSON.stringify(calcReport, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "income-estimate.json"
    a.click()
    URL.revokeObjectURL(url)
  }

  const shareReport = async () => {
    if (!calcReport) return
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Financial Summary",
          text: `Total Income (₹${calcReport.marketPrice}/kg × ${calcReport.acres} acres × ${calcReport.seedsCount} seeds): ₹${calcReport.estimatedRevenue.toFixed(2)} | Total Expenses: ₹${calcReport.totalSpending.toFixed(2)} | Net Profit: ₹${calcReport.profit.toFixed(2)}`,
        })
      } else {
        await navigator.clipboard.writeText(JSON.stringify(calcReport, null, 2))
        setSuccess(t('reportCopied'))
        setTimeout(() => setSuccess(""), 2000)
      }
    } catch (e) {
      setError(t('failedToShare'))
      setTimeout(() => setError(""), 2000)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    if (!formData.crop || !formData.amount || !formData.date) {
      setError(t('fillAllFieldsError'))
      setLoading(false)
      return
    }

    try {
      // Create income record via API
      const response = await fetch('/api/income', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          source: formData.crop,
          amount: parseFloat(formData.amount),
          date: new Date(formData.date).toISOString(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add income')
      }

      // Add to local state
      const newIncome = {
        id: data.income._id,
        crop: data.income.source,
        amount: data.income.amount,
        date: data.income.date.split('T')[0],
        createdAt: data.income.createdAt
      }

      setIncomeData([...incomeData, newIncome])
      setSuccess(t('expenseAdded'))
      setFormData({
        crop: "",
        amount: "",
        date: new Date().toISOString().split("T")[0],
      })
      
      // Refresh expenses
      fetchExpenses(user.id)
    } catch (err: any) {
      setError(err.message || t('failedToAddExpense'))
    }

    setLoading(false)
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/income?incomeId=${id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete income')
      }

      // Remove from local state
      setIncomeData(incomeData.filter((item) => item.id !== id))
      
      // Refresh expenses
      fetchExpenses(user.id)
    } catch (err: any) {
      setError(err.message || 'Failed to delete income')
    }
  }

  const totalIncome = incomeData.reduce((sum, item) => sum + item.amount, 0)

  // Prepare chart data - group by month
  const chartData = incomeData
    .reduce((acc, item) => {
      const month = new Date(item.date).toLocaleDateString("en-US", { year: "numeric", month: "short" })
      const existing = acc.find((entry: any) => entry.month === month)
      if (existing) {
        existing.income += item.amount
      } else {
        acc.push({ month, income: item.amount })
      }
      return acc
    }, [] as any[])
    .sort((a: any, b: any) => new Date(a.month).getTime() - new Date(b.month).getTime())

  if (!user) {
    return <div>{t('loading')}</div>
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50 dark:from-gray-900 dark:via-green-900/20 dark:to-emerald-900/20">
      <Sidebar />
      <div className="flex-1 p-6 md:ml-64">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{t('incomeTitle')}</h1>
            <p className="text-gray-600 dark:text-gray-400">{t('incomeDescription')}</p>
          </div>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{t('incomeEstimate')}</CardTitle>
              <CardDescription>{t('incomeDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <div>
                  <h3 className="font-medium">{t('totalSpendLabel')}</h3>
                  <p className="text-xs text-gray-500">Combined expenses from tracking and plan report</p>
                </div>
                <p className="font-bold text-red-600">₹{totalSpend.toFixed(2)}</p>
              </div>
              <Button 
                onClick={calculateEstimate}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {t('calculateEstimate')}
              </Button>
              
              {calcError && (
                <Alert variant="destructive">
                  <AlertDescription>{calcError}</AlertDescription>
                </Alert>
              )}

              {calcReport && (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={shareReport}
                    >
                      <Share2 className="w-4 h-4 mr-2" /> {t('shareReport')}
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={exportReport}
                    >
                      <Download className="w-4 h-4 mr-2" /> {t('exportReport')}
                    </Button>
                  </div>
                  
                  <div className="space-y-2 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">{t('totalIncomeLabel')}</h3>
                        <p className="text-xs text-gray-500">{t('marketPricePerKg')} (₹{calcReport.marketPrice}/kg) × {t('acres')} ({calcReport.acres}) × {t('seedsPurchased')} ({calcReport.seedsCount})</p>
                      </div>
                      <p className="font-bold">₹{calcReport.estimatedRevenue.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm">{t('totalExpensesLabel')}</p>
                        <p className="text-xs text-gray-500">Combined expenses from tracking and plan report</p>
                      </div>
                      <p className="text-sm">₹{calcReport.totalSpending.toFixed(2)}</p>
                    </div>
                    <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{t('netProfitLabel')}</p>
                        <p className="text-xs text-gray-500">{t('totalIncomeLabel')} minus {t('totalExpensesLabel')}</p>
                      </div>
                      <p className={`font-bold ${calcReport.profit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                        {calcReport.profit >= 0 ? '+' : ''}₹{calcReport.profit.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
