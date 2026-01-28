# 🚀 Enhanced Weather API - Complete Setup Guide

## ✅ What's Been Implemented

### **1. Redis Caching** 
📁 `lib/redis.ts`

**Features:**
- ✅ Persistent caching (survives server restarts)
- ✅ 1-hour TTL (auto-expiry)
- ✅ Automatic fallback to in-memory if Redis unavailable
- ✅ Graceful error handling

### **2. MongoDB Historical Storage**
📁 `lib/mongodb.ts`

**Features:**
- ✅ Stores all weather data for analytics
- ✅ Historical data retrieval
- ✅ Automatic cleanup of old records
- ✅ Used as fallback when all APIs fail

### **3. Multi-Provider Weather APIs**
📁 `lib/weather-providers.ts`

**Providers with automatic fallback:**
1. **Open-Meteo** (Primary) - No API key needed
2. **WeatherAPI** (Fallback #1) - 1M calls/month free
3. **OpenWeatherMap** (Fallback #2) - 1000 calls/day free

**Benefits:**
- 🛡️ Triple redundancy
- 🚀 Automatic failover
- 💰 Uses free APIs first
- 📊 Tracks which API was used

### **4. Enhanced API Route**
📁 `app/api/weather/route.ts`

**Flow:**
```
Request → Redis Cache → Memory Cache → API Providers → MongoDB Fallback
```

---

## 📦 Installation Steps

### **Step 1: Install Dependencies**

```bash
cd "/Users/rsibir2003gmail.com/Library/Mobile Documents/com~apple~CloudDocs/Documents/Hackathon/Thinkathon/AgriAI-main 4"

# Install Redis and MongoDB clients
npm install ioredis mongodb

# Or with yarn
yarn add ioredis mongodb
```

### **Step 2: Setup Environment Variables**

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local` and configure:

```env
# === REDIS CONFIGURATION ===
# Option A: Local Redis
REDIS_URL=redis://localhost:6379

# Option B: Upstash (Recommended - Free Tier)
# Sign up at https://upstash.com/
# REDIS_URL=rediss://default:YOUR_PASSWORD@YOUR_INSTANCE.upstash.io:6379

# Option C: Redis Cloud
# Sign up at https://redis.com/try-free/
# REDIS_URL=redis://default:YOUR_PASSWORD@YOUR_HOST:YOUR_PORT

# === MONGODB CONFIGURATION ===
# Option A: Local MongoDB
MONGODB_URI=mongodb://localhost:27017/agriAI

# Option B: MongoDB Atlas (Recommended - Free Tier)
# Sign up at https://www.mongodb.com/cloud/atlas
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/agriAI

# === BACKUP WEATHER APIs (Optional) ===
# WeatherAPI - Get free key at https://www.weatherapi.com/signup.aspx
WEATHERAPI_KEY=your_key_here

# OpenWeatherMap - Get free key at https://openweathermap.org/api
OPENWEATHER_KEY=your_key_here

NODE_ENV=development
```

---

## 🔧 Redis Setup Options

### **Option A: Local Redis (Development)**

**macOS:**
```bash
# Install Redis
brew install redis

# Start Redis
brew services start redis

# Test connection
redis-cli ping
# Should respond: PONG
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
redis-cli ping
```

**Windows:**
```bash
# Use Docker
docker run -d -p 6379:6379 redis:alpine
```

### **Option B: Upstash (Recommended for Production)**

1. Go to https://upstash.com/
2. Sign up (free)
3. Create a Redis database
4. Copy the connection URL
5. Add to `.env.local`:
   ```env
   REDIS_URL=rediss://default:xxxxx@us1-xxxxx.upstash.io:6379
   ```

**Why Upstash?**
- ✅ Serverless (pay per request)
- ✅ Free tier: 10,000 commands/day
- ✅ Global edge locations
- ✅ No server management

### **Option C: Redis Cloud**

1. Go to https://redis.com/try-free/
2. Create account
3. Create a free database (30MB)
4. Copy connection details
5. Update `.env.local`

---

## 🗄️ MongoDB Setup Options

### **Option A: Local MongoDB (Development)**

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu):**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
```

**Windows/Docker:**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### **Option B: MongoDB Atlas (Recommended for Production)**

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up (free)
3. Create a free cluster (M0 - 512MB)
4. Create database user
5. Whitelist your IP (or use 0.0.0.0/0 for development)
6. Get connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/agriAI
   ```
7. Add to `.env.local`

**Why MongoDB Atlas?**
- ✅ Free tier: 512MB storage
- ✅ Managed service
- ✅ Automatic backups
- ✅ Global distribution

---

## 🌤️ Weather API Keys (Optional)

### **WeatherAPI.com**
1. Go to https://www.weatherapi.com/signup.aspx
2. Sign up (free)
3. Get API key
4. Free tier: 1,000,000 calls/month
5. Add to `.env.local`:
   ```env
   WEATHERAPI_KEY=your_key_here
   ```

### **OpenWeatherMap**
1. Go to https://openweathermap.org/api
2. Sign up (free)
3. Get API key
4. Free tier: 1,000 calls/day
5. Add to `.env.local`:
   ```env
   OPENWEATHER_KEY=your_key_here
   ```

**Note:** Open-Meteo (primary) doesn't need an API key!

---

## 🧪 Testing

### **1. Test Without Any Configuration**

The system works without Redis/MongoDB/API keys!
- Uses in-memory cache
- Uses Open-Meteo (no key needed)

```bash
npm run dev
# Visit: http://localhost:3000/api/weather?location=Mumbai&userId=test123
```

### **2. Test with Redis Only**

```bash
# Start Redis
brew services start redis

# Set env
echo "REDIS_URL=redis://localhost:6379" >> .env.local

# Restart server
npm run dev

# Check logs for: "✅ Redis connected successfully"
```

### **3. Test with MongoDB Only**

```bash
# Start MongoDB
brew services start mongodb-community

# Set env
echo "MONGODB_URI=mongodb://localhost:27017/agriAI" >> .env.local

# Restart server
npm run dev

# Check logs for: "✅ MongoDB connected successfully"
```

### **4. Test API Fallback**

```bash
# Test Open-Meteo (should work)
curl "http://localhost:3000/api/weather?location=Mumbai&userId=test123"

# Block Open-Meteo (for testing) and retry
# API will automatically try WeatherAPI and OpenWeatherMap
```

### **5. Check Caching**

```bash
# First request (fresh fetch)
time curl "http://localhost:3000/api/weather?location=Mumbai&userId=test123"

# Second request (from cache - should be faster)
time curl "http://localhost:3000/api/weather?location=Mumbai&userId=test123"

# Response will show: "cached": true
```

---

## 📊 Monitoring & Logs

The API logs everything to console:

```
🌦️ Fetching weather for Mumbai...
🌦️ Trying Open-Meteo...
✅ Success with Open-Meteo
✅ Redis connected successfully
✅ Saved weather data for Mumbai to MongoDB
```

If something fails:
```
❌ Open-Meteo failed: API unavailable
🌦️ Trying WeatherAPI...
✅ Success with WeatherAPI
⚠️ Redis unavailable, using memory cache
```

---

## 🎯 Feature Status

| Feature | Status | Required? |
|---------|--------|-----------|
| In-memory cache | ✅ Working | Yes (built-in) |
| Redis cache | ⚠️ Optional | No (but recommended) |
| MongoDB storage | ⚠️ Optional | No (but recommended) |
| Open-Meteo API | ✅ Working | Yes (no key needed) |
| WeatherAPI | ⚠️ Optional | No (fallback only) |
| OpenWeatherMap | ⚠️ Optional | No (fallback only) |

---

## 🚀 Deployment Checklist

### **For Production:**

- [ ] Install dependencies: `npm install ioredis mongodb`
- [ ] Setup Redis (Upstash recommended)
- [ ] Setup MongoDB (Atlas recommended)
- [ ] Get API keys for backup providers
- [ ] Set all environment variables
- [ ] Test all API endpoints
- [ ] Monitor logs for errors
- [ ] Set up alerts for failures

### **Minimum for MVP:**

- [ ] Just use the current setup (no config needed!)
- [ ] In-memory cache works fine
- [ ] Open-Meteo is reliable enough

---

## ❓ Troubleshooting

**Problem: "Redis URL not configured"**
- This is just a warning, not an error
- System falls back to in-memory cache
- Everything still works!

**Problem: "MongoDB URI not configured"**
- This is just a warning, not an error
- Historical storage is disabled
- Live data still works perfectly

**Problem: "All weather APIs failed"**
- Check internet connection
- Check if APIs are down (https://status.open-meteo.com/)
- Get backup API keys

**Problem: Dependencies not installing**
- Try: `npm install --legacy-peer-deps`
- Or: `yarn add ioredis mongodb`
- Or: `pnpm add ioredis mongodb`

---

## 📝 Next Steps

1. **Install dependencies:**
   ```bash
   npm install ioredis mongodb
   ```

2. **Choose your setup:**
   - **Quick Start**: No config needed, works immediately
   - **Recommended**: Setup Upstash + MongoDB Atlas (free tiers)
   - **Advanced**: Local Redis/MongoDB + backup API keys

3. **Test it:**
   ```bash
   npm run dev
   # Visit: http://localhost:3000/api/weather?location=Mumbai&userId=test
   ```

4. **Check logs** to see which services are active

---

## 🆘 Need Help?

If you encounter issues:
1. Check the logs in terminal
2. Test API directly: `/api/weather?location=Mumbai&userId=test`
3. Verify environment variables in `.env.local`
4. Make sure dependencies are installed
5. Check if Redis/MongoDB are running (if configured)

The system is designed to work **WITHOUT** any configuration. Redis, MongoDB, and backup APIs are all **optional enhancements**!
