# 🔧 Login Troubleshooting Guide

## Current Status
- ✅ MongoDB connected
- ✅ Test user created
- ✅ APIs created
- ✅ Dev server running on http://localhost:3001

## Quick Fix Steps

### Step 1: Restart Dev Server
The new API files need a fresh server restart:

```bash
# Stop current server (Ctrl+C in terminal)
# Then restart:
npm run dev
```

### Step 2: Clear Browser Cache
1. Open **Chrome DevTools** (F12 or Cmd+Option+I)
2. Go to **Application** tab
3. Click **Clear storage**
4. Check "Local storage"
5. Click **Clear site data**

OR use **Incognito/Private Mode** to test

### Step 3: Test Login

**Go to**: http://localhost:3001/login

**Try these credentials**:
- Email: `test@agriai.com`
- Password: `test123`

### Step 4: Check Browser Console

1. Open **DevTools Console** (F12)
2. Try logging in
3. Look for errors in red

**Common errors and fixes:**

#### Error: "Failed to fetch" or "Network error"
**Fix**: Make sure dev server is running
```bash
npm run dev
```

#### Error: "Invalid credentials"
**Fix**: Double-check the email/password (case-sensitive)

#### Error: "Cannot connect to MongoDB"
**Fix**: Check .env.local has correct MONGODB_URI

## Manual API Test

Run this in a **new terminal**:

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"gmail":"test@agriai.com","password":"test123"}'
```

**Expected response**:
```json
{
  "success": true,
  "user": {
    "name": "Test Farmer",
    "gmail": "test@agriai.com",
    "createdAt": "..."
  }
}
```

## Create New User Instead

If test account isn't working, create a fresh one:

1. Go to: http://localhost:3001/signup
2. Fill in:
   - Name: Your Name
   - Email: youremail@example.com
   - Password: yourpassword
   - Confirm Password: yourpassword
3. Click "Sign Up"
4. Should redirect to dashboard

## Check MongoDB Data

Verify user exists in database:

```bash
node setup-mongodb.js
```

This will show all users in the database.

## Still Not Working?

### Check Terminal Logs
Look at the terminal running `npm run dev` for errors like:
- MongoDB connection errors
- API compilation errors
- Runtime errors

### Open Browser Network Tab
1. Open DevTools → **Network** tab
2. Try logging in
3. Find the POST request to `/api/auth/login`
4. Check:
   - Status code (should be 200)
   - Response data
   - Request payload

### Copy paste these for me:
1. Terminal output when you try logging in
2. Browser console errors (if any)
3. Network tab response for `/api/auth/login`

## Quick Test Checklist

- [ ] Dev server running (terminal shows "Ready in...ms")
- [ ] Browser at http://localhost:3001/login
- [ ] Browser console open (F12)
- [ ] Email: test@agriai.com
- [ ] Password: test123
- [ ] Click "Sign In"
- [ ] Check console for errors

## Emergency Reset

If all else fails:

```bash
# 1. Stop dev server (Ctrl+C)
# 2. Clear Next.js cache
rm -rf .next

# 3. Restart
npm run dev
```

Then try login again!
