#!/bin/bash

# Test runner script for To-Do App
# Runs all pytest tests with coverage reporting

echo "🧪 Running To-Do App Tests..."
echo "================================"
echo ""

# Check if virtual environment is activated
if [[ -z "$VIRTUAL_ENV" ]]; then
    echo "⚠️  Warning: Virtual environment not activated!"
    echo "   Activating now..."
    if [ -d "venv" ]; then
        source venv/bin/activate
    else
        echo "❌ Virtual environment not found. Run ./setup.sh first"
        exit 1
    fi
fi

# Check if pytest is installed
if ! command -v pytest &> /dev/null; then
    echo "❌ pytest not found. Installing dependencies..."
    pip install -r requirements.txt
fi

# Run all tests with verbose output
echo "📦 Running all tests with pytest..."
echo ""

pytest tests/ -v --tb=short

# Check if tests passed
TEST_EXIT_CODE=$?

if [ $TEST_EXIT_CODE -eq 0 ]; then
    echo ""
    echo "✅ All tests passed!"
else
    echo ""
    echo "❌ Some tests failed. Review output above."
fi

# Generate coverage report
echo ""
echo "📊 Generating coverage report..."
pytest tests/ --cov=src --cov-report=term-missing --cov-report=html --quiet

echo ""
echo "================================"
echo "📈 Coverage report generated!"
echo "   View HTML report: open htmlcov/index.html"
echo ""
echo "💡 Tip: Run specific test files:"
echo "   pytest tests/test_tasks.py -v"
echo "   pytest tests/test_routes.py -v"
echo ""
echo "💡 Tip: Run specific test class:"
echo "   pytest tests/test_tasks.py::TestAddFunction -v"
echo ""
echo "💡 Tip: Run specific test:"
echo "   pytest tests/test_tasks.py::TestAddFunction::test_add_valid_task -v"
echo ""

exit $TEST_EXIT_CODE