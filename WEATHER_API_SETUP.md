# Weather API Backend - Setup Guide

## ✅ What Has Been Implemented

### **1. Next.js API Route: `/api/weather`**
Location: `app/api/weather/route.ts`

**Features:**
- ✅ Server-side API calls to Open-Meteo
- ✅ In-memory caching (1-hour duration)
- ✅ Automatic fallback to cached data when API fails
- ✅ User-specific and location-specific caching
- ✅ Error handling and graceful degradation
- ✅ Stale data indicators

**How it works:**
```
Client Request → /api/weather?location=Mumbai&userId=123
     ↓
Check Server Cache (1 hour TTL)
     ↓
If cached → Return immediately
If not cached → Fetch from Open-Meteo → Cache → Return
If API fails → Return stale cache (if available)
```

### **2. Updated Climate Page**
Location: `app/reports/climate/page.tsx`

**Changes:**
- Now calls `/api/weather` instead of calling Open-Meteo directly
- Simplified frontend code (just makes one API call)
- Automatic handling of cached/stale data

## 📋 What You Need for Production

### **Option 1: Current Setup (Good for MVP/Testing)**
✅ **Already Working!**
- In-memory cache on the server
- Automatic caching and fallback
- No database required

**Limitations:**
- Cache clears when server restarts
- Not shared across multiple server instances
- Limited scalability

### **Option 2: Add Redis for Production (Recommended)**

**Why Redis?**
- Persistent cache (survives server restarts)
- Shared across multiple server instances
- Very fast (microsecond latency)
- Built-in TTL (automatic expiry)

**What you need:**

1. **Install Redis client**
```bash
npm install ioredis
```

2. **Get Redis server** (Choose one):
   - **Local Development**: `brew install redis` (Mac) or Docker
   - **Production**: 
     - [Upstash](https://upstash.com/) - Free tier, serverless
     - [Redis Cloud](https://redis.com/cloud/) - Free 30MB
     - [Railway](https://railway.app/) - Easy deploy

3. **Environment Variables** (`.env.local`)
```env
REDIS_URL=redis://localhost:6379
# OR for Upstash:
REDIS_URL=rediss://default:xxxxx@us1-xxxxx.upstash.io:6379
```

4. **Update API Route** - I can help with this

### **Option 3: Add Database (Most Robust)**

**For long-term storage and analytics:**

**MongoDB (Recommended for this project)**
```bash
npm install mongodb
```

**What you need:**
- MongoDB Atlas account (free tier available)
- Connection string
- Schema for weather data

**PostgreSQL (Alternative)**
```bash
npm install pg
```

**What you need:**
- PostgreSQL server (Neon, Supabase, or Railway - all have free tiers)
- Connection string

## 🚀 Current Setup Testing

**1. Start the server:**
```bash
npm run dev
```

**2. Test the API directly:**
Open in browser:
```
http://localhost:3000/api/weather?location=Mumbai&userId=test123
```

**3. Test through the app:**
- Go to Personal Info
- Set your location (e.g., "New York")
- Go to Climate page
- Should load weather data

**4. Test caching:**
- Refresh the page multiple times
- Check Network tab - subsequent requests should be faster
- Server logs will show if using cache

## 📊 API Response Format

```json
{
  "locationLabel": "Mumbai, IN",
  "lastPeriod": {
    "label": "Last 30 days",
    "temperature": 28.5,
    "rainfall": 2.3
  },
  "nextPeriod": {
    "label": "Next 2 weeks",
    "temperature": 29.1,
    "rainfall": 5.6
  },
  "cached": true,
  "stale": false,
  "cacheAge": 1800,
  "timestamp": 1706400000000
}
```

## 🔧 Troubleshooting

**Problem: "Failed to fetch weather data"**
- Check if location is set in Personal Info
- Check browser console for errors
- Check server logs for API errors

**Problem: Always showing stale data message**
- Open-Meteo API might be down
- Check if you can access: https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&daily=temperature_2m_max

**Problem: Cache not working**
- Server cache clears on restart
- Upgrade to Redis for persistent cache

## 🎯 Next Steps (Optional Improvements)

1. **Add Redis** for persistent caching
2. **Add Database** for historical data storage
3. **Add Rate Limiting** to prevent API abuse
4. **Add Webhook/Cron** to refresh data automatically
5. **Add Multiple Weather APIs** as fallbacks (WeatherAPI, OpenWeatherMap)
6. **Add WebSocket** for real-time updates

## 📝 Environment Variables Needed

Current setup works without any env variables!

**For Production (recommended):**
```env
# .env.local
REDIS_URL=your_redis_url_here
WEATHER_API_KEY=optional_backup_api_key
NODE_ENV=production
```

## 🆘 Need Help?

If you need help implementing:
- Redis integration
- Database setup
- Multiple API fallbacks
- Rate limiting
- Webhook/cron jobs

Just ask!
