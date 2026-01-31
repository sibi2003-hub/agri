'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { ArrowUp, ArrowDown, RefreshCw, TrendingUp, DollarSign, Activity } from 'lucide-react'
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart } from 'recharts'

interface CommodityPrice {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
  currency: string
  lastUpdated: string
}

interface HistoricalData {
  date: string
  price: number
  volume: number
}

export default function MarketPricesPage() {
  const [prices, setPrices] = useState<CommodityPrice[]>([])
  const [selectedCommodity, setSelectedCommodity] = useState<string>('CORN')
  const [historicalData, setHistoricalData] = useState<HistoricalData[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [timeRange, setTimeRange] = useState<string>('30')
  const [currency, setCurrency] = useState<string>('USD')
  const [lastUpdate, setLastUpdate] = useState<string>('')

  // Fetch current prices
  const fetchPrices = async () => {
    try {
      setRefreshing(true)
      const response = await fetch(`/api/commodity-prices?action=current&currency=${currency}`)
      const data = await response.json()
      
      if (data.success) {
        setPrices(data.data)
        setLastUpdate(new Date(data.timestamp).toLocaleString())
      }
    } catch (error) {
      console.error('Error fetching prices:', error)
    } finally {
      setRefreshing(false)
      setLoading(false)
    }
  }

  // Fetch historical data for selected commodity
  const fetchHistoricalData = async (symbol: string, days: string) => {
    try {
      const response = await fetch(
        `/api/commodity-prices?action=historical&symbol=${symbol}&days=${days}&currency=${currency}`
      )
      const data = await response.json()
      
      if (data.success) {
        setHistoricalData(data.data)
      }
    } catch (error) {
      console.error('Error fetching historical data:', error)
    }
  }

  useEffect(() => {
    fetchPrices()
    // Auto-refresh every 5 minutes
    const interval = setInterval(fetchPrices, 300000)
    return () => clearInterval(interval)
  }, [currency])

  useEffect(() => {
    if (selectedCommodity) {
      fetchHistoricalData(selectedCommodity, timeRange)
    }
  }, [selectedCommodity, timeRange, currency])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price)
  }

  const formatChange = (change: number, percent: number) => {
    const isPositive = change >= 0
    const Icon = isPositive ? ArrowUp : ArrowDown
    const colorClass = isPositive ? 'text-green-600' : 'text-red-600'
    
    return (
      <span className={`flex items-center gap-1 ${colorClass}`}>
        <Icon className="h-4 w-4" />
        {formatPrice(Math.abs(change))} ({Math.abs(percent).toFixed(2)}%)
      </span>
    )
  }

  // Calculate market statistics
  const marketStats = {
    totalCommodities: prices.length,
    gainers: prices.filter(p => p.change > 0).length,
    losers: prices.filter(p => p.change < 0).length,
    avgChange: prices.length > 0 
      ? (prices.reduce((sum, p) => sum + p.changePercent, 0) / prices.length).toFixed(2)
      : '0.00'
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Commodity Market Prices</h1>
          <p className="text-muted-foreground mt-1">
            Live agricultural commodity prices and market trends
          </p>
          {lastUpdate && (
            <p className="text-sm text-muted-foreground mt-1">
              Last updated: {lastUpdate}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Select value={currency} onValueChange={setCurrency}>
            <SelectTrigger className="w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="USD">USD</SelectItem>
              <SelectItem value="EUR">EUR</SelectItem>
              <SelectItem value="GBP">GBP</SelectItem>
              <SelectItem value="INR">INR</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            onClick={fetchPrices} 
            disabled={refreshing}
            variant="outline"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Market Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Commodities</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{marketStats.totalCommodities}</div>
            <p className="text-xs text-muted-foreground">Tracked commodities</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gainers</CardTitle>
            <ArrowUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{marketStats.gainers}</div>
            <p className="text-xs text-muted-foreground">Price increased</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Losers</CardTitle>
            <ArrowDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{marketStats.losers}</div>
            <p className="text-xs text-muted-foreground">Price decreased</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Change</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${parseFloat(marketStats.avgChange) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {marketStats.avgChange}%
            </div>
            <p className="text-xs text-muted-foreground">Market average</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Market Overview</TabsTrigger>
          <TabsTrigger value="details">Detailed Analysis</TabsTrigger>
          <TabsTrigger value="comparison">Compare Commodities</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Price Table */}
            <Card>
              <CardHeader>
                <CardTitle>Current Prices</CardTitle>
                <CardDescription>Real-time commodity prices</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-[500px] overflow-y-auto">
                  {loading ? (
                    <p className="text-center py-4">Loading prices...</p>
                  ) : (
                    prices.map((commodity) => (
                      <div
                        key={commodity.symbol}
                        className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors ${
                          selectedCommodity === commodity.symbol ? 'border-primary bg-muted' : ''
                        }`}
                        onClick={() => setSelectedCommodity(commodity.symbol)}
                      >
                        <div>
                          <div className="font-semibold">{commodity.name}</div>
                          <div className="text-sm text-muted-foreground">{commodity.symbol}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">{formatPrice(commodity.price)}</div>
                          <div className="text-sm">{formatChange(commodity.change, commodity.changePercent)}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Price Trend Chart */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {prices.find(p => p.symbol === selectedCommodity)?.name || 'Commodity'} Price Trend
                </CardTitle>
                <CardDescription>
                  <div className="flex items-center gap-2 mt-2">
                    <Select value={timeRange} onValueChange={setTimeRange}>
                      <SelectTrigger className="w-[150px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">Last 7 days</SelectItem>
                        <SelectItem value="30">Last 30 days</SelectItem>
                        <SelectItem value="90">Last 90 days</SelectItem>
                        <SelectItem value="180">Last 6 months</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={historicalData}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip 
                      formatter={(value: number) => formatPrice(value)}
                      labelFormatter={(label) => new Date(label).toLocaleDateString()}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="price" 
                      stroke="#8884d8" 
                      fillOpacity={1} 
                      fill="url(#colorPrice)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Volume Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Trading Volume</CardTitle>
              <CardDescription>Daily trading volume for {prices.find(p => p.symbol === selectedCommodity)?.name}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={historicalData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip labelFormatter={(label) => new Date(label).toLocaleDateString()} />
                  <Bar dataKey="volume" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Details Tab */}
        <TabsContent value="details" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Commodity Price Details</CardTitle>
              <CardDescription>Comprehensive price information and analytics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 font-semibold">Commodity</th>
                      <th className="text-right p-3 font-semibold">Current Price</th>
                      <th className="text-right p-3 font-semibold">Change</th>
                      <th className="text-right p-3 font-semibold">Change %</th>
                      <th className="text-center p-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {prices.map((commodity) => (
                      <tr key={commodity.symbol} className="border-b hover:bg-muted/50">
                        <td className="p-3">
                          <div className="font-medium">{commodity.name}</div>
                          <div className="text-sm text-muted-foreground">{commodity.symbol}</div>
                        </td>
                        <td className="text-right p-3 font-semibold">{formatPrice(commodity.price)}</td>
                        <td className={`text-right p-3 ${commodity.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatPrice(commodity.change)}
                        </td>
                        <td className={`text-right p-3 font-medium ${commodity.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {commodity.changePercent.toFixed(2)}%
                        </td>
                        <td className="text-center p-3">
                          <Badge variant={commodity.change >= 0 ? 'default' : 'destructive'}>
                            {commodity.change >= 0 ? 'Bullish' : 'Bearish'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Comparison Tab */}
        <TabsContent value="comparison" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Commodity Comparison</CardTitle>
              <CardDescription>Compare price trends across multiple commodities</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={500}>
                <LineChart>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date"
                    type="category"
                    allowDuplicatedCategory={false}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  {prices.slice(0, 5).map((commodity, index) => {
                    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#a78bfa']
                    return (
                      <Line
                        key={commodity.symbol}
                        data={historicalData}
                        type="monotone"
                        dataKey="price"
                        stroke={colors[index]}
                        name={commodity.name}
                        strokeWidth={2}
                      />
                    )
                  })}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
