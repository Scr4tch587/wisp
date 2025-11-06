#!/bin/bash

# Setup script for To-Do App
# This script automates the project setup process

echo "🚀 Setting up To-Do App..."
echo "================================"
echo ""

# Check Python version
echo "1️⃣  Checking Python version..."
if command -v python3 &> /dev/null; then
    python_version=$(python3 --version 2>&1 | awk '{print $2}')
    echo "   ✅ Found Python $python_version"
else
    echo "   ❌ Python3 not found. Please install Python 3.8+"
    exit 1
fi

# Create virtual environment
echo ""
echo "2️⃣  Creating virtual environment..."
if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo "   ✅ Virtual environment created"
else
    echo "   ℹ️  Virtual environment already exists"
fi

# Activate virtual environment
echo ""
echo "3️⃣  Activating virtual environment..."
source venv/bin/activate
echo "   ✅ Virtual environment activated"

# Upgrade pip
echo ""
echo "4️⃣  Upgrading pip..."
pip install --upgrade pip --quiet
echo "   ✅ pip upgraded"

# Install dependencies
echo ""
echo "5️⃣  Installing dependencies..."
if [ -f "requirements.txt" ]; then
    pip install -r requirements.txt --quiet
    echo "   ✅ Dependencies installed"
else
    echo "   ❌ requirements.txt not found!"
    exit 1
fi

# Create .env file
echo ""
echo "6️⃣  Setting up environment variables..."
if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo "   ✅ .env file created from template"
        echo "   ⚠️  IMPORTANT: Verify database credentials in .env"
    else
        echo "   ❌ .env.example not found!"
    fi
else
    echo "   ℹ️  .env file already exists"
fi

# Make scripts executable
echo ""
echo "7️⃣  Making scripts executable..."
if [ -f "run_tests.sh" ]; then
    chmod +x run_tests.sh
    echo "   ✅ run_tests.sh is now executable"
fi
chmod +x setup.sh
echo "   ✅ setup.sh is now executable"

# Test database connection
echo ""
echo "8️⃣  Testing database connection..."
python3 -c "
import sys
import os
sys.path.insert(0, 'src')
try:
    from database import db
    with db.get_cursor() as cursor:
        cursor.execute('SELECT CURRENT_USER() as user')
        user = cursor.fetchone()
        print(f'   ✅ Connected to database as: {user[\"user\"]}')
except Exception as e:
    print(f'   ⚠️  Database connection failed: {e}')
    print('   Check your .env file credentials')
"

# Summary
echo ""
echo "================================"
echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo ""
echo "   1. Verify database credentials in .env"
echo ""
echo "   2. Setup database schema (first time only):"
echo "      mysql -u w259yang -p -h riku.shoshin.uwaterloo.ca"
echo "      USE SE101_Team_02;"
echo "      source schema.sql;"
echo ""
echo "   3. Start the Flask app:"
echo "      cd src"
echo "      python app.py"
echo ""
echo "   4. Run tests:"
echo "      ./run_tests.sh"
echo ""
echo "🌐 API will be available at: http://localhost:5000"
echo ""