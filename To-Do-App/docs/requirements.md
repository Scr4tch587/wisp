# To-Do Application - Functional Requirements


## Overview
This document defines the functional requirements for the To-Do Web Application. All functions must interact with a MySQL database and filter tasks by the currently logged-in database user's `userid`.


## Database Requirements


### Task Table Schema
- **task_id**: Auto-incrementing primary key
- **userid**: VARCHAR(255) - Identifies the user who owns the task
- **description**: TEXT - Task description
- **due_date**: DATE - When the task is due
- **status**: ENUM('pending', 'completed') - Task completion status
- **priority**: ENUM('low', 'medium', 'high') - Task priority level
- **created_at**: TIMESTAMP - When the task was created
- **updated_at**: TIMESTAMP - When the task was last modified


### User Identification
- The `userid` field must match the currently logged-in database user
- All SQL queries must include: `AND userid = CURRENT_USER()`
- This ensures users can only access their own tasks


## Functional Requirements


### 1. add() Function


**Purpose**: Add a new task to the database for the current user.


**Input Parameters**:
- `description` (string, required): Description of the task
- `due_date` (date, required): Due date in YYYY-MM-DD format
- `priority` (string, optional): Priority level ('low', 'medium', 'high'), defaults to 'medium'


**Database Operation**:
```sql
INSERT INTO tasks (userid, description, due_date, priority, status)
VALUES (CURRENT_USER(), <description>, <due_date>, <priority>, 'pending');
```


**Return Value**:
- Success: Task ID of the newly created task
- Failure: Error message


**Validation**:
- Description must not be empty
- Due date must be a valid date
- Due date should not be in the past (warning only)
- Priority must be one of: 'low', 'medium', 'high'


**Web Route**: `/add` (POST)


---


### 2. update() Function


**Purpose**: Update an existing task's fields.


**Input Parameters**:
- `task_id` (int, required): ID of the task to update
- `description` (string, optional): New description
- `due_date` (date, optional): New due date
- `priority` (string, optional): New priority level
- `status` (string, optional): New status ('pending', 'completed')


**Database Operation**:
```sql
UPDATE tasks
SET description = <description>,
   due_date = <due_date>,
   priority = <priority>,
   status = <status>
WHERE task_id = <task_id> AND userid = CURRENT_USER();
```


**Return Value**:
- Success: Number of rows updated (1 if successful, 0 if task not found or not owned by user)
- Failure: Error message


**Validation**:
- At least one field must be provided for update
- Task ID must exist and belong to the current user
- If provided, due_date must be valid
- If provided, priority must be one of: 'low', 'medium', 'high'
- If provided, status must be one of: 'pending', 'completed'


**Web Route**: `/update` (POST)


---


### 3. delete() Function


**Purpose**: Delete a task from the database.


**Input Parameters**:
- `task_id` (int, required): ID of the task to delete


**Database Operation**:
```sql
DELETE FROM tasks
WHERE task_id = <task_id> AND userid = CURRENT_USER();
```


**Return Value**:
- Success: Number of rows deleted (1 if successful, 0 if task not found or not owned by user)
- Failure: Error message


**Validation**:
- Task ID must exist and belong to the current user


**Web Route**: `/delete` (POST)


---


### 4. next() Function


**Purpose**: Retrieve the next upcoming task (earliest due date that hasn't passed).


**Input Parameters**: None


**Database Operation**:
```sql
SELECT task_id, description, due_date, priority, status, created_at
FROM tasks
WHERE userid = CURRENT_USER()
 AND status = 'pending'
 AND due_date >= CURDATE()
ORDER BY due_date ASC, priority DESC
LIMIT 1;
```


**Return Value**:
- Success: Task object with all fields, or NULL if no upcoming tasks
- Failure: Error message


**Web Route**: `/next` (GET)


---


### 5. today() Function


**Purpose**: Retrieve all tasks due today.


**Input Parameters**: None


**Database Operation**:
```sql
SELECT task_id, description, due_date, priority, status, created_at
FROM tasks
WHERE userid = CURRENT_USER()
 AND due_date = CURDATE()
ORDER BY priority DESC, created_at ASC;
```


**Return Value**:
- Success: List of task objects (may be empty)
- Failure: Error message


**Web Route**: `/today` (GET)


---


### 6. tomorrow() Function


**Purpose**: Retrieve all tasks due tomorrow.


**Input Parameters**: None


**Database Operation**:
```sql
SELECT task_id, description, due_date, priority, status, created_at
FROM tasks
WHERE userid = CURRENT_USER()
 AND due_date = DATE_ADD(CURDATE(), INTERVAL 1 DAY)
ORDER BY priority DESC, created_at ASC;
```


**Return Value**:
- Success: List of task objects (may be empty)
- Failure: Error message


**Web Route**: `/tomorrow` (GET)


---


## Web Interface Requirements


### Flask Application
- Local web server running on `http://localhost:5000`
- All routes must handle both GET (display form) and POST (process data) requests where applicable
- Minimal HTML forms for user interaction
- Display results in a readable format
- Error messages must be user-friendly


### Common Web Features
- Home page (`/`) with links to all functions
- Display current database user
- Basic navigation between pages
- Form validation feedback
- Success/error message display


### Security Considerations (Future)
- Current implementation uses database-level userid (CURRENT_USER())
- No web-based authentication in this phase
- Future versions will implement proper user login and session management


## Non-Functional Requirements


### Performance
- Database queries should execute in under 100ms for typical operations
- Web pages should load in under 500ms


### Reliability
- All database operations must use proper error handling
- Invalid inputs should not cause application crashes
- Database connections must be properly closed


### Maintainability
- Code must follow PEP 8 Python style guidelines
- Functions must have clear docstrings
- Database queries must use parameterized statements (no SQL injection)


### Testing
- Each function must have corresponding unit tests
- Integration tests for web routes
- Database operations must be tested with sample data


## Dependencies


### Python Packages
- Flask (web framework)
- pymysql (MySQL database connector)
- python-dotenv (for configuration management)


### Database
- MySQL server (riku.shoshin.uwaterloo.ca)
- Database: SE101_Team_02
- User credentials configured via environment variables


## Configuration


### Environment Variables
```
DB_HOST=riku.shoshin.uwaterloo.ca
DB_USER=w259yang
DB_PASSWORD=YourNewPassword123!
DB_NAME=SE101_Team_02
FLASK_ENV=development
FLASK_DEBUG=1
```


### File Structure
```
To-Do-App/
src/
   app.py          # Flask application
   database.py     # Database connection and utilities
   tasks.py        # Task management functions
   templates/      # HTML templates
tests/
   test_tasks.py   # Unit tests for task functions
   test_routes.py  # Integration tests for web routes
docs/
   charter.md
   requirements.md (this file)
   test_plan.md
schema.sql          # Database schema
.env               # Environment configuration
```


## Revision History


| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-10-07 | SE101 Team 2 | Initial requirements document |

