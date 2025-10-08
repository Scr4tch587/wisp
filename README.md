# To-Do Application - REST API

A Flask-based REST API for managing personal tasks with MySQL database integration.

## 📋 Project Structure

```
To-Do-App/
├── src/
│   ├── app.py           # Flask application entry point
│   ├── database.py      # Database connection utilities
│   └── tasks.py         # Task management functions
├── tests/
│   ├── test_tasks.py    # Unit tests for task functions
│   └── test_routes.py   # Integration tests for API routes
├── docs/
│   ├── charter.md       # Project charter
│   ├── requirements.md  # Functional requirements
│   └── test_plan.md     # Testing documentation
├── schema.sql           # Database schema
├── .env                 # Environment variables (create from .env.example)
├── .env.example         # Environment variables template
├── .gitignore           # Git ignore rules
├── requirements.txt     # Python dependencies
├── pytest.ini           # Pytest configuration
├── setup.sh             # Automated setup script
├── run_tests.sh         # Test runner script
└── README.md            # This file
```

## 🚀 Quick Start

### 1. Prerequisites

- Python 3.8+
- MySQL access to `riku.shoshin.uwaterloo.ca`
- Git

### 2. Database Setup

First, connect to the MySQL database and create the schema:

```bash
mysql -u w259yang -p -h riku.shoshin.uwaterloo.ca
```

Enter password: `YourNewPassword123!`

Then run the schema:

```sql
USE SE101_Team_02;
source schema.sql;
exit;
```

### 3. Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd To-Do-App

# Run automated setup
chmod +x setup.sh
./setup.sh
```

The setup script will:
- Create virtual environment
- Install all dependencies
- Create .env file
- Test database connection

### 4. Run the Application

```bash
# Start Flask server
cd src
python app.py
```

The API will be available at `http://localhost:5000`

### 5. Run Tests

```bash
# From project root
./run_tests.sh
```

## 📡 API Endpoints

### Health Check

```http
GET /
```

Returns API status and available endpoints.

**Response:**
```json
{
  "status": "success",
  "current_user": "w259yang@riku.shoshin.uwaterloo.ca",
  "endpoints": {
    "add": "POST /add",
    "update": "POST /update",
    "delete": "POST /delete",
    "next": "GET /next",
    "today": "GET /today",
    "tomorrow": "GET /tomorrow"
  }
}
```

### Add Task

```http
POST /add
Content-Type: application/json

{
  "description": "Complete Lab 5",
  "due_date": "2025-10-10",
  "priority": "high"
}
```

**Response (201):**
```json
{
  "success": true,
  "task_id": 123
}
```

### Update Task

```http
POST /update
Content-Type: application/json

{
  "task_id": 123,
  "description": "Updated description",
  "status": "completed"
}
```

**Response (200):**
```json
{
  "success": true,
  "rows_affected": 1
}
```

### Delete Task

```http
POST /delete
Content-Type: application/json

{
  "task_id": 123
}
```

**Response (200):**
```json
{
  "success": true,
  "rows_affected": 1
}
```

### Get Next Task

```http
GET /next
```

**Response (200):**
```json
{
  "success": true,
  "task": {
    "task_id": 123,
    "description": "Complete assignment",
    "due_date": "2025-10-15",
    "priority": "high",
    "status": "pending",
    "created_at": "2025-10-07T10:30:00"
  }
}
```

### Get Today's Tasks

```http
GET /today
```

**Response (200):**
```json
{
  "success": true,
  "tasks": [
    {
      "task_id": 124,
      "description": "Review code",
      "due_date": "2025-10-07",
      "priority": "high",
      "status": "pending",
      "created_at": "2025-10-07T09:00:00"
    }
  ],
  "count": 1
}
```

### Get Tomorrow's Tasks

```http
GET /tomorrow
```

**Response (200):**
```json
{
  "success": true,
  "tasks": [...],
  "count": 2
}
```

## 🧪 Testing

### Run All Tests

```bash
./run_tests.sh
```

### Run Specific Test File

```bash
pytest tests/test_tasks.py -v
pytest tests/test_routes.py -v
```

### Run with Coverage

```bash
pytest tests/ --cov=src --cov-report=html
open htmlcov/index.html
```

## 📝 Example Usage with curl

### Add a task

```bash
curl -X POST http://localhost:5000/add \
  -H "Content-Type: application/json" \
  -d '{"description":"Complete assignment","due_date":"2025-10-15","priority":"high"}'
```

### Get today's tasks

```bash
curl http://localhost:5000/today
```

### Update a task

```bash
curl -X POST http://localhost:5000/update \
  -H "Content-Type: application/json" \
  -d '{"task_id":1,"status":"completed"}'
```

### Delete a task

```bash
curl -X POST http://localhost:5000/delete \
  -H "Content-Type: application/json" \
  -d '{"task_id":1}'
```

## 🔒 Security Notes

- Currently uses database-level user authentication (CURRENT_USER())
- All tasks are isolated by userid in the database
- No web-based authentication implemented yet (future work)
- Use environment variables for sensitive credentials
- Never commit .env file to version control

## 🐛 Troubleshooting

### Database Connection Issues

- Verify credentials in .env file
- Check network connectivity to riku.shoshin.uwaterloo.ca
- Ensure database and table exist: `SHOW TABLES;`

### Import Errors

- Make sure you're in the correct directory
- Verify virtual environment is activated: `which python`
- Check all dependencies are installed: `pip list`

### Port Already in Use

If port 5000 is busy, change FLASK_PORT in .env:

```bash
FLASK_PORT=8000
```
