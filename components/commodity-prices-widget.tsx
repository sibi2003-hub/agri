'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowUp, ArrowDown, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface CommodityPrice {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
  currency: string
}

export default function CommodityPricesWidget() {
  const [prices, setPrices] = useState<CommodityPrice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await fetch('/api/commodity-prices?action=current')
        const data = await response.json()
        
        if (data.success) {
          // Show only top 4 commodities
          setPrices(data.data.slice(0, 4))
        }
      } catch (error) {
        console.error('Error fetching commodity prices:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPrices()
    // Refresh every 5 minutes
    const interval = setInterval(fetchPrices, 300000)
    return () => clearInterval(interval)
  }, [])

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Commodity Prices
            </CardTitle>
            <CardDescription>Live market prices</CardDescription>
          </div>
          <Link href="/reports/market-prices">
            <Button variant="outline" size="sm">View All</Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 bg-muted animate-pulse rounded" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {prices.map((commodity) => {
              const isPositive = commodity.change >= 0
              const Icon = isPositive ? ArrowUp : ArrowDown
              const colorClass = isPositive ? 'text-green-600' : 'text-red-600'

              return (
                <div
                  key={commodity.symbol}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div>
                    <div className="font-semibold">{commodity.name}</div>
                    <div className="text-xs text-muted-foreground">{commodity.symbol}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{formatPrice(commodity.price, commodity.currency)}</div>
                    <div className={`text-xs flex items-center justify-end gap-1 ${colorClass}`}>
                      <Icon className="h-3 w-3" />
                      {Math.abs(commodity.changePercent).toFixed(2)}%
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
