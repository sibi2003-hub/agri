#!/bin/bash

echo "🚀 AgriAI Weather API - Complete Setup"
echo "======================================"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Step 1: Install dependencies
echo "📦 Step 1: Installing dependencies..."
echo ""

if command -v npm &> /dev/null; then
    echo "Using npm..."
    npm install ioredis mongodb
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Dependencies installed successfully${NC}"
    else
        echo -e "${RED}❌ Failed to install dependencies${NC}"
        echo "Try: npm install --legacy-peer-deps"
        exit 1
    fi
else
    echo -e "${RED}❌ npm not found. Please install Node.js first${NC}"
    exit 1
fi

echo ""

# Step 2: Create .env.local if it doesn't exist
echo "⚙️  Step 2: Setting up environment variables..."
echo ""

if [ ! -f .env.local ]; then
    cp .env.example .env.local
    echo -e "${GREEN}✅ Created .env.local from .env.example${NC}"
    echo -e "${YELLOW}⚠️  Please edit .env.local with your configuration${NC}"
else
    echo -e "${YELLOW}⚠️  .env.local already exists, skipping...${NC}"
fi

echo ""

# Step 3: Check for Redis (optional)
echo "🔍 Step 3: Checking for Redis..."
echo ""

if command -v redis-cli &> /dev/null; then
    if redis-cli ping &> /dev/null; then
        echo -e "${GREEN}✅ Redis is running${NC}"
        echo "Add to .env.local: REDIS_URL=redis://localhost:6379"
    else
        echo -e "${YELLOW}⚠️  Redis installed but not running${NC}"
        echo "Start with: brew services start redis (macOS)"
        echo "Or: sudo systemctl start redis-server (Linux)"
    fi
else
    echo -e "${YELLOW}⚠️  Redis not installed${NC}"
    echo "Install with:"
    echo "  macOS: brew install redis"
    echo "  Linux: sudo apt install redis-server"
    echo "  Or use cloud: https://upstash.com/ (free)"
fi

echo ""

# Step 4: Check for MongoDB (optional)
echo "🔍 Step 4: Checking for MongoDB..."
echo ""

if command -v mongod &> /dev/null; then
    if pgrep -x "mongod" > /dev/null; then
        echo -e "${GREEN}✅ MongoDB is running${NC}"
        echo "Add to .env.local: MONGODB_URI=mongodb://localhost:27017/agriAI"
    else
        echo -e "${YELLOW}⚠️  MongoDB installed but not running${NC}"
        echo "Start with: brew services start mongodb-community (macOS)"
        echo "Or: sudo systemctl start mongod (Linux)"
    fi
else
    echo -e "${YELLOW}⚠️  MongoDB not installed${NC}"
    echo "Install with:"
    echo "  macOS: brew tap mongodb/brew && brew install mongodb-community"
    echo "  Linux: See https://docs.mongodb.com/manual/installation/"
    echo "  Or use cloud: https://www.mongodb.com/cloud/atlas (free)"
fi

echo ""
echo "======================================"
echo "🎉 Setup Complete!"
echo "======================================"
echo ""
echo "📋 Next Steps:"
echo ""
echo "1. ${YELLOW}Configure environment variables:${NC}"
echo "   Edit .env.local with your Redis/MongoDB URLs"
echo ""
echo "2. ${YELLOW}Get optional API keys (for fallback):${NC}"
echo "   - WeatherAPI: https://www.weatherapi.com/signup.aspx"
echo "   - OpenWeatherMap: https://openweathermap.org/api"
echo ""
echo "3. ${YELLOW}Start the development server:${NC}"
echo "   npm run dev"
echo ""
echo "4. ${YELLOW}Test the API:${NC}"
echo "   curl 'http://localhost:3000/api/weather?location=Mumbai&userId=test123'"
echo ""
echo "5. ${YELLOW}View the app:${NC}"
echo "   http://localhost:3000"
echo ""
echo "📚 For detailed instructions, see: COMPLETE_SETUP_GUIDE.md"
echo ""
echo -e "${GREEN}✨ The system works WITHOUT Redis/MongoDB - they're optional!${NC}"
echo ""
