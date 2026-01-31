# Database Setup Guide for AgriAI

## Quick Setup Overview

Your `.env.local` file has been created. Follow these steps to activate database connectivity.

---

## MongoDB Atlas Setup (5-10 minutes)

### Step 1: Create Account & Cluster
1. Go to **https://www.mongodb.com/cloud/atlas/register**
2. Sign up with email/Google
3. Create a **Free cluster** (M0 tier - 512MB storage)
4. Choose region closest to you
5. Wait for cluster to be created (2-3 minutes)

### Step 2: Get Connection String
1. Click **"Connect"** button on your cluster
2. Select **"Drivers"** tab
3. Choose **Node.js** driver
4. Copy the connection string
5. Replace `<username>` and `<password>` with:
   - Create database user in "Database Access" section
   - Use those credentials in the URI

### Step 3: Update .env.local
Replace the `MONGODB_URI` value:
```
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/agriAI?retryWrites=true&w=majority
```

**Example:**
```
MONGODB_URI=mongodb+srv://admin:mySecurePass123@cluster0.abc123.mongodb.net/agriAI?retryWrites=true&w=majority
```

---

## Upstash Redis Setup (3-5 minutes)

### Step 1: Create Account & Database
1. Go to **https://console.upstash.com/**
2. Sign up (GitHub login recommended)
3. Click **"Create Database"**
4. Select **"Redis"** product
5. Choose **Free tier**
6. Select region (same as your app if possible)
7. Create database

### Step 2: Get Connection String
1. Open your created Redis database
2. Look for **"REST API"** section
3. Copy the **`UPSTASH_REDIS_REST_URL`** and **`UPSTASH_REDIS_REST_TOKEN`**

### Step 3: Update .env.local
Option A - Using REST URL (recommended for serverless):
```
REDIS_URL=https://default:TOKEN@HOST/
```

Option B - Using standard Redis protocol:
```
REDIS_URL=rediss://default:TOKEN@HOST:6379
```

**Example:**
```
REDIS_URL=rediss://default:AZzyAVExyz123xyz@us1-abc123.upstash.io:36379
```

---

## Your .env.local Template

```env
# Weather API Configuration

# Redis Configuration (Optional - for persistent caching)
REDIS_URL=rediss://default:YOUR_UPSTASH_TOKEN@YOUR_UPSTASH_HOST:36379

# MongoDB Configuration (Optional - for historical data storage)
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/agriAI?retryWrites=true&w=majority

# Backup Weather APIs (Optional)
WEATHERAPI_KEY=your_weatherapi_key_here
OPENWEATHER_KEY=your_openweather_key_here

# Environment
NODE_ENV=development
```

---

## Testing Your Connection

After updating `.env.local`:

```bash
npm run dev
```

Check console for:
- ✅ `MongoDB connected successfully` (if MONGODB_URI is set)
- ✅ `Redis connection established` (if REDIS_URL is set)

---

## Key Features Once Connected

### MongoDB (Historical Data)
- Farm data storage
- User profiles
- Sales history
- Expenditures tracking
- Climate data history

### Redis (Real-time Caching)
- Current weather caching
- Session management
- Rate limiting
- Fast data retrieval

---

## Troubleshooting

### MongoDB Connection Issues
- ✓ Verify credentials in connection string
- ✓ Check IP whitelist in MongoDB Atlas (allow 0.0.0.0/0 for development)
- ✓ Ensure `retryWrites=true` in connection string
- ✓ Database name matches (default: `agriAI`)

### Redis Connection Issues
- ✓ Copy token without quotes
- ✓ Use correct host/port from Upstash
- ✓ For REST API, include the full URL
- ✓ Test connectivity: `redis-cli ping`

### Still Not Working?
1. Check `.env.local` is in project root
2. Restart dev server after updating `.env.local`
3. Verify connection strings have no extra spaces
4. Check MongoDB/Upstash dashboards for active databases

---

## Free Tier Limits

### MongoDB Atlas Free
- 512MB storage
- Shared cluster
- Basic features
- Sufficient for development

### Upstash Free
- 10,000 commands/day
- REST API included
- Global low latency
- Sufficient for small-to-medium apps

---

## Next Steps

1. ✅ Create `.env.local` (DONE)
2. 📝 Get MongoDB connection string
3. 📝 Get Upstash connection string
4. 📝 Update `.env.local` with credentials
5. 🚀 Run `npm run dev`
6. ✅ Verify connections in console

Happy coding! 🚀
