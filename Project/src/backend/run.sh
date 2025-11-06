#!/bin/bash
# Wisp Backend Startup Script

echo "Starting Wisp Backend Server..."
python3 -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
