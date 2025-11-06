#!/bin/bash
# Test Wisp Backend API

echo "Testing Wisp Backend API..."
echo ""

BASE_URL="http://localhost:8000"

echo "1. Testing root endpoint..."
curl -s $BASE_URL/ | python3 -m json.tool
echo ""

echo "2. Testing health endpoint..."
curl -s $BASE_URL/health | python3 -m json.tool
echo ""

echo "3. Testing wisps list (should return empty array)..."
curl -s $BASE_URL/api/v1/wisps/ | python3 -m json.tool
echo ""

echo "4. Testing capture endpoint (should return 501)..."
curl -s -X POST $BASE_URL/api/v1/capture/ \
  -H "Content-Type: application/json" \
  -d '{"transcript":"test"}' | python3 -m json.tool
echo ""

echo "5. Testing Notion send endpoint (should return 501)..."
curl -s -X POST "$BASE_URL/api/v1/notion/send?wisp_id=test" \
  -H "Content-Type: application/json" \
  -d '{"parsed_task":{}}' | python3 -m json.tool
echo ""

echo "All tests completed!"
