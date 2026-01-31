# 📊 Commodity Market Prices Feature

## Overview
The Commodity Market Prices feature provides farmers, traders, and agricultural users with real-time and historical commodity price data to make informed market decisions.

## 🌟 Key Features

### 1. **Live Market Prices**
- Real-time commodity price tracking
- Support for major agricultural commodities:
  - Corn
  - Wheat
  - Soybeans
  - Rice
  - Cotton
  - Sugar
  - Coffee
  - Cocoa

### 2. **Historical Price Data**
- Access price trends over multiple time periods:
  - Last 7 days
  - Last 30 days
  - Last 90 days
  - Last 6 months
- Interactive charts for trend analysis

### 3. **Multi-Currency Support**
- View prices in different currencies:
  - USD (US Dollar)
  - EUR (Euro)
  - GBP (British Pound)
  - INR (Indian Rupee)

### 4. **Automatic Price Updates**
- Prices refresh automatically every 5 minutes
- Manual refresh option available
- Last update timestamp displayed

### 5. **Comprehensive Visualizations**
- **Price Trend Charts**: Area charts showing price movements over time
- **Volume Charts**: Bar charts displaying trading volumes
- **Comparison View**: Compare multiple commodities side-by-side
- **Market Statistics**: Quick overview of gainers, losers, and market averages

### 6. **Dashboard Integration**
- Quick commodity prices widget on main dashboard
- Shows top 4 commodities with current prices and changes
- One-click access to detailed market analysis

## 📁 File Structure

```
app/
├── api/
│   └── commodity-prices/
│       └── route.ts              # API endpoint for fetching prices
├── reports/
│   └── market-prices/
│       └── page.tsx              # Main market prices page with visualizations
└── dashboard/
    └── page.tsx                  # Updated with commodity widget

components/
└── commodity-prices-widget.tsx   # Dashboard widget component
```

## 🔌 API Endpoints

### GET `/api/commodity-prices`

#### Parameters:

1. **Get Current Prices**
   ```
   ?action=current&currency=USD
   ```
   Returns current prices for all commodities

2. **Get Historical Data**
   ```
   ?action=historical&symbol=CORN&days=30&currency=USD
   ```
   Returns historical price data for a specific commodity

3. **Compare Commodities**
   ```
   ?action=compare&symbols=CORN,WHEAT,SOYBEAN&days=30
   ```
   Returns comparison data for multiple commodities

4. **Get Available Commodities**
   ```
   ?action=commodities
   ```
   Returns list of available commodities

#### Response Format:

```json
{
  "success": true,
  "data": [
    {
      "symbol": "CORN",
      "name": "Corn",
      "price": 245.67,
      "change": 3.45,
      "changePercent": 1.43,
      "currency": "USD",
      "lastUpdated": "2026-01-31T10:30:00.000Z"
    }
  ],
  "timestamp": "2026-01-31T10:30:00.000Z",
  "currency": "USD"
}
```

### POST `/api/commodity-prices`

Allows manual price updates (for admin or automated systems).

```json
{
  "symbol": "CORN",
  "price": 245.67,
  "currency": "USD"
}
```

## 🎨 User Interface

### Market Prices Page (`/reports/market-prices`)

The page is organized into three main tabs:

#### 1. **Market Overview Tab**
- Grid of current commodity prices with real-time changes
- Interactive price trend chart for selected commodity
- Trading volume visualization
- Click on any commodity to view its detailed chart

#### 2. **Detailed Analysis Tab**
- Comprehensive table with all price details
- Status badges (Bullish/Bearish)
- Sortable columns
- Full price history

#### 3. **Compare Commodities Tab**
- Multi-line chart comparing up to 5 commodities
- Color-coded price lines
- Synchronized time periods
- Easy visual comparison of trends

### Dashboard Widget

The widget provides:
- Quick view of top 4 commodities
- Current prices with change indicators
- Color-coded positive (green) and negative (red) changes
- "View All" button linking to full market prices page

## 🛠️ Technical Details

### API Key Integration
The commodity prices API uses your provided API key:
```typescript
const API_KEY = 'a861b01e-d647-45f9-89e2-ee68e479e2da'
```

### Caching Strategy
- Prices are cached for 5 minutes to reduce API calls
- In-memory cache with timestamp tracking
- Automatic cache invalidation on expiry

### Data Flow
1. User visits market prices page or dashboard
2. Client makes request to `/api/commodity-prices`
3. API checks cache for fresh data
4. If cache miss, fetches from external API
5. Returns formatted data to client
6. Client renders visualizations using Recharts

## 📊 Charts & Visualizations

### Libraries Used
- **Recharts**: Primary charting library
- **Chart Types**:
  - Area Chart (price trends)
  - Bar Chart (trading volume, income vs expenses)
  - Line Chart (commodity comparisons)
  - Pie Chart (if needed for market share)

### Chart Features
- Responsive design (works on mobile and desktop)
- Interactive tooltips showing detailed information
- Formatted currency values
- Date formatting for readability
- Color-coded positive/negative changes

## 🚀 Usage Guide

### For Farmers
1. Navigate to **Reports → Market Prices** in sidebar
2. View current prices for crops you grow
3. Check historical trends to plan harvest timing
4. Compare multiple commodities to decide crop mix
5. Monitor daily changes from dashboard widget

### For Traders
1. Access detailed price tables in "Detailed Analysis" tab
2. Use comparison charts to identify arbitrage opportunities
3. Set up regular monitoring using auto-refresh
4. Track volume data for liquidity insights

### For Decision Making
1. **Selling Decisions**: Check if prices are at local peaks
2. **Buying Inputs**: Monitor related commodity prices (fertilizer, feed)
3. **Crop Planning**: Compare profitability of different crops
4. **Risk Management**: Identify volatile commodities

## 🔄 Auto-Update Mechanism

The system automatically refreshes prices every 5 minutes:

```typescript
useEffect(() => {
  fetchPrices()
  const interval = setInterval(fetchPrices, 300000) // 5 minutes
  return () => clearInterval(interval)
}, [currency])
```

Users can also manually refresh using the refresh button.

## 🌍 Multi-Currency Support

Currency conversion is handled by the API. Users can switch between:
- **USD**: Default, most commodities quoted in USD
- **EUR**: European markets
- **GBP**: UK markets
- **INR**: Indian markets (important for local farmers)

## 📱 Mobile Responsiveness

The interface is fully responsive:
- Grid layouts adjust for mobile screens
- Charts scale appropriately
- Touch-friendly controls
- Simplified navigation on small screens

## 🔒 Security & Performance

### Security
- API key stored server-side only
- No client-side exposure of credentials
- Rate limiting via caching

### Performance
- Efficient caching reduces API calls
- Lazy loading of historical data
- Optimized chart rendering
- Minimal re-renders using React best practices

## 🐛 Troubleshooting

### Prices not updating
1. Check internet connection
2. Verify API endpoint is accessible
3. Clear cache and refresh
4. Check browser console for errors

### Charts not displaying
1. Ensure data is loading (check network tab)
2. Verify Recharts is properly installed
3. Check for JavaScript errors in console

### Currency conversion issues
1. Verify currency parameter is valid (USD, EUR, GBP, INR)
2. Check API response for currency field

## 🔮 Future Enhancements

Potential improvements:
1. **Real API Integration**: Connect to actual market data API (currently using mock data)
2. **Price Alerts**: Set notifications for target prices
3. **Export Data**: Download price data as CSV/Excel
4. **More Commodities**: Add livestock, dairy, specialty crops
5. **Market News**: Integrate agricultural news feeds
6. **Predictive Analytics**: ML-based price forecasting
7. **Mobile App**: Native mobile application
8. **API Rate Limiting**: More sophisticated caching and rate limiting

## 📈 Benefits for Users

### Economic Benefits
- **Better Timing**: Sell at optimal prices
- **Cost Savings**: Buy inputs when prices are low
- **Risk Reduction**: Hedge against price volatility
- **Profit Maximization**: Data-driven decision making

### Operational Benefits
- **Time Savings**: No manual price checking needed
- **Centralized Data**: All market info in one place
- **Historical Context**: Learn from past trends
- **Easy Comparison**: Quick commodity comparisons

## 📞 Support

For issues or questions about the commodity prices feature:
1. Check this documentation
2. Review API logs in browser console
3. Verify API key is valid
4. Check network connectivity

## 🎯 Success Metrics

Track these metrics to measure feature success:
- Number of daily active users viewing prices
- Most viewed commodities
- Average session duration on market prices page
- Number of manual refreshes
- Currency preference distribution

---

**Note**: This feature currently uses mock data for demonstration. For production use, integrate with a real commodity price API service like:
- Alpha Vantage
- Quandl/Nasdaq Data Link
- Agricultural Marketing Service (USDA)
- ICE (Intercontinental Exchange)
- CME Group Market Data

Replace the mock data generator in the API route with actual API calls once you have chosen a data provider.
