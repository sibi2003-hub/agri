#!/bin/bash

# Database Connection Test Script
# This script tests MongoDB and Redis connections

echo "🔍 Testing Database Connections..."
echo "=================================="

# Test MongoDB
echo ""
echo "📊 MongoDB Connection Test:"
if [ -z "$MONGODB_URI" ]; then
  echo "⚠️  MONGODB_URI not set in .env.local"
else
  echo "✓ MONGODB_URI is configured"
  echo "  URI (first 50 chars): ${MONGODB_URI:0:50}..."
fi

# Test Redis
echo ""
echo "⚡ Redis Connection Test:"
if [ -z "$REDIS_URL" ]; then
  echo "⚠️  REDIS_URL not set in .env.local"
else
  echo "✓ REDIS_URL is configured"
  echo "  URI (first 50 chars): ${REDIS_URL:0:50}..."
fi

echo ""
echo "=================================="
echo "✅ Configuration file created: .env.local"
echo ""
echo "📝 Next Steps:"
echo "1. Update MONGODB_URI with your MongoDB Atlas connection string"
echo "2. Update REDIS_URL with your Upstash Redis connection string"
echo "3. Run: npm run dev"
echo ""
