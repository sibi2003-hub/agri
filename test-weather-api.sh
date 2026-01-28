#!/bin/bash

# Weather API Test Script
echo "🌦️  Testing Weather API..."
echo ""

# Test 1: API with location
echo "Test 1: Fetching weather for Mumbai"
curl -s "http://localhost:3000/api/weather?location=Mumbai&userId=test123" | jq '.'
echo ""

# Test 2: API with different location  
echo "Test 2: Fetching weather for New York"
curl -s "http://localhost:3000/api/weather?location=New%20York&userId=test123" | jq '.'
echo ""

# Test 3: Invalid location
echo "Test 3: Invalid location (should error)"
curl -s "http://localhost:3000/api/weather?location=InvalidCity12345&userId=test123" | jq '.'
echo ""

# Test 4: Missing location parameter
echo "Test 4: Missing location (should error)"
curl -s "http://localhost:3000/api/weather?userId=test123" | jq '.'
echo ""

# Test 5: Cache test (should be faster)
echo "Test 5: Cache test - Fetching Mumbai again (should be cached)"
time curl -s "http://localhost:3000/api/weather?location=Mumbai&userId=test123" | jq '.cached'
echo ""

echo "✅ Tests complete!"
echo ""
echo "Note: Install jq for pretty JSON output: brew install jq"
