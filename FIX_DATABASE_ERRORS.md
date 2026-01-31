# 🔧 Quick Fix Guide for Database Connections

## Current Issues

❌ **MongoDB**: Authentication failed - password is incorrect
❌ **Redis**: Placeholder values - needs actual Upstash credentials

---

## 🚀 SOLUTION 1: Fix MongoDB Authentication

### Problem
Your `.env.local` has: `mongodb+srv://Sibi:<123>@sibi.7wi5i09.mongodb.net/...`
The password `<123>` is being rejected by MongoDB.

### Fix Steps

1. **Go to MongoDB Atlas**: https://cloud.mongodb.com/
2. **Login** to your account
3. **Go to "Database Access"** (left sidebar)
4. **Find your user** (`Sibi`) and click **"Edit"**
5. **Click "Edit Password"**
6. **Set a NEW password** (write it down!) - avoid special characters like `<`, `>`, `@` in passwords
7. **Click "Update User"**

### ✅ Update Your .env.local

Replace the MongoDB line with:
```env
MONGODB_URI=mongodb+srv://Sibi:YOUR_NEW_PASSWORD@sibi.7wi5i09.mongodb.net/agriAI?retryWrites=true&w=majority
```

**Example:**
```env
MONGODB_URI=mongodb+srv://Sibi:MySecurePass123@sibi.7wi5i09.mongodb.net/agriAI?retryWrites=true&w=majority
```

---

## 🚀 SOLUTION 2: Set Up Upstash Redis

### Problem
Your `.env.local` has: `REDIS_URL=rediss://default:replace_with_upstash_token@replace_with...`

### Fix Steps

1. **Go to Upstash**: https://console.upstash.com/
2. **Sign Up** (free) - GitHub login is fastest
3. **Create Database**:
   - Click "Create Database"
   - Select "Redis"
   - Name: `agriai-cache`
   - Region: Choose closest to your location
   - Tier: **Free**
   - Click "Create"

4. **Get Your Credentials**:
   Once created, you'll see your database dashboard.
   
   Look for:
   - **Endpoint**: Something like `happy-dog-12345.upstash.io`
   - **Port**: Usually `6379` or `36379`
   - **Password**: A long token (starts with `AXX...` or similar)

5. **Copy the Connection URL**:
   Upstash shows a "Connection String" - copy it!
   It looks like: `rediss://default:AXX1AAIjcDE...@happy-dog-12345.upstash.io:36379`

### ✅ Update Your .env.local

Replace the Redis line with:
```env
REDIS_URL=rediss://default:YOUR_TOKEN@YOUR_ENDPOINT:PORT
```

**Real Example:**
```env
REDIS_URL=rediss://default:AXX1AAIjcDEyNTY3ODkwYWJjZGVmZ2hpamts@happy-dog-12345.upstash.io:36379
```

---

## 🧪 Test Your Connections

After updating both credentials:

```bash
node test-connection.js
```

You should see:
```
✅ MongoDB connected successfully!
✅ Redis connected successfully!
```

---

## 🆘 Troubleshooting

### MongoDB Still Fails?

**Check Network Access:**
1. Go to MongoDB Atlas → **Network Access** (left sidebar)
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"** (for development)
4. Or add your specific IP: Click "Add Current IP Address"
5. Click **"Confirm"**

**Password Has Special Characters?**
If your password contains `@`, `:`, `/`, `?` or other special characters, they need to be URL-encoded:
- `@` → `%40`
- `:` → `%3A`
- `/` → `%2F`

### Redis Still Fails?

**Double-check you copied:**
- Full password/token (they're long!)
- Correct endpoint
- Correct port (`6379` or `36379`)

**Try REST API format instead:**
In Upstash dashboard, look for "REST API" section and copy:
```env
REDIS_URL=https://happy-dog-12345.upstash.io
```

---

## ✅ Your Updated .env.local Should Look Like:

```env
# Weather API Configuration

# Redis Configuration
REDIS_URL=rediss://default:AXX1AAIjcDEyNTY3ODkw...@happy-dog-12345.upstash.io:36379

# MongoDB Configuration
MONGODB_URI=mongodb+srv://Sibi:MySecurePass123@sibi.7wi5i09.mongodb.net/agriAI?retryWrites=true&w=majority

# Weather APIs (optional)
WEATHERAPI_KEY=your_weatherapi_key_here
OPENWEATHER_KEY=your_openweather_key_here

# Environment
NODE_ENV=development
```

---

## Need More Help?

Run the interactive fixer:
```bash
bash fix-database-connection.sh
```

Or contact me if you need assistance! 🚀
