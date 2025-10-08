# To-Do Application - Test Plan


## 1. Introduction


### 1.1 Purpose
This document outlines the comprehensive testing strategy for the To-Do Web Application. It defines test objectives, scope, test cases, and quality assurance procedures to ensure the application meets all functional and non-functional requirements.


### 1.2 Scope
Testing covers:
- Database operations for all task management functions
- Web interface interactions via Flask routes
- User isolation (userid filtering)
- Input validation and error handling
- Edge cases and boundary conditions


### 1.3 Testing Tools
- **Unit Testing**: Python `unittest` framework
- **Database Testing**: pymysql with test database
- **Web Testing**: Flask test client
- **Coverage**: `coverage.py` for code coverage analysis


---


## 2. Test Strategy


### 2.1 Test Levels
1. **Unit Tests**: Test individual functions in isolation
2. **Integration Tests**: Test database interactions
3. **System Tests**: Test Flask web routes end-to-end
4. **Acceptance Tests**: Verify requirements are met


### 2.2 Test Environment
- **Database**: MySQL (SE101_Team_02) on riku.shoshin.uwaterloo.ca
- **Python Version**: 3.x
- **Web Server**: Flask development server (localhost:5000)
- **Test Data**: Sample tasks with various due dates and priorities


### 2.3 Entry Criteria
- Database schema created and accessible
- All functions implemented
- Flask application runnable
- Test framework installed


### 2.4 Exit Criteria
- All test cases pass
- Code coverage > 80%
- No critical bugs remaining
- All functions meet requirements


---


## 3. Test Cases


### 3.1 add() Function Tests


#### TC-ADD-001: Add Valid Task
**Objective**: Verify that a valid task can be added to the database
**Preconditions**: Database is accessible
**Input**:
- description: "Complete Lab 5"
- due_date: "2025-10-10"
- priority: "high"


**Expected Result**:
- Task is inserted into database
- Returns task_id > 0
- Task userid matches CURRENT_USER()
- Task status is 'pending'


**Test Type**: Unit, Integration


---


#### TC-ADD-002: Add Task with Default Priority
**Objective**: Verify default priority is applied when not specified
**Input**:
- description: "Review code"
- due_date: "2025-10-15"
- priority: None (not provided)


**Expected Result**:
- Task is created with priority = 'medium'
- Returns task_id > 0


**Test Type**: Unit


---


#### TC-ADD-003: Add Task with Empty Description
**Objective**: Verify validation for empty description
**Input**:
- description: ""
- due_date: "2025-10-10"


**Expected Result**:
- Error message: "Description cannot be empty"
- No task inserted into database


**Test Type**: Unit, Validation


---


#### TC-ADD-004: Add Task with Invalid Date Format
**Objective**: Verify validation for invalid date
**Input**:
- description: "Test task"
- due_date: "invalid-date"


**Expected Result**:
- Error message indicating invalid date format
- No task inserted


**Test Type**: Unit, Validation


---


#### TC-ADD-005: Add Task with Past Due Date
**Objective**: Verify warning for past due date (should still allow)
**Input**:
- description: "Overdue task"
- due_date: "2020-01-01"


**Expected Result**:
- Task is created (warning only)
- Returns task_id > 0


**Test Type**: Unit


---


### 3.2 update() Function Tests


#### TC-UPD-001: Update Task Description
**Objective**: Verify task description can be updated
**Preconditions**: Task exists with task_id = X
**Input**:
- task_id: X
- description: "Updated description"


**Expected Result**:
- Task description is updated in database
- Returns rows_affected = 1
- Other fields remain unchanged


**Test Type**: Unit, Integration


---


#### TC-UPD-002: Update Task Due Date
**Objective**: Verify task due_date can be updated
**Input**:
- task_id: X
- due_date: "2025-11-01"


**Expected Result**:
- Task due_date is updated
- Returns rows_affected = 1


**Test Type**: Unit, Integration


---


#### TC-UPD-003: Update Task Priority
**Objective**: Verify task priority can be updated
**Input**:
- task_id: X
- priority: "low"


**Expected Result**:
- Task priority is updated to 'low'
- Returns rows_affected = 1


**Test Type**: Unit


---


#### TC-UPD-004: Update Task Status to Completed
**Objective**: Verify task can be marked as completed
**Input**:
- task_id: X
- status: "completed"


**Expected Result**:
- Task status changes to 'completed'
- Returns rows_affected = 1


**Test Type**: Unit, Integration


---


#### TC-UPD-005: Update Multiple Fields
**Objective**: Verify multiple fields can be updated simultaneously
**Input**:
- task_id: X
- description: "New description"
- due_date: "2025-12-01"
- priority: "high"


**Expected Result**:
- All specified fields are updated
- Returns rows_affected = 1


**Test Type**: Unit, Integration


---


#### TC-UPD-006: Update Non-Existent Task
**Objective**: Verify behavior when updating non-existent task
**Input**:
- task_id: 999999


**Expected Result**:
- Returns rows_affected = 0
- No error thrown


**Test Type**: Unit


---


#### TC-UPD-007: Update Task Belonging to Another User
**Objective**: Verify user isolation in updates
**Preconditions**: Task exists but belongs to different userid
**Input**:
- task_id: Y (owned by different user)


**Expected Result**:
- Returns rows_affected = 0
- Task remains unchanged


**Test Type**: Integration, Security


---


#### TC-UPD-008: Update with No Fields Provided
**Objective**: Verify validation when no update fields provided
**Input**:
- task_id: X
- (no other fields)


**Expected Result**:
- Error message: "At least one field must be provided"


**Test Type**: Unit, Validation


---


### 3.3 delete() Function Tests


#### TC-DEL-001: Delete Existing Task
**Objective**: Verify task can be deleted
**Preconditions**: Task exists with task_id = X
**Input**:
- task_id: X


**Expected Result**:
- Task is removed from database
- Returns rows_affected = 1


**Test Type**: Unit, Integration


---


#### TC-DEL-002: Delete Non-Existent Task
**Objective**: Verify behavior when deleting non-existent task
**Input**:
- task_id: 999999


**Expected Result**:
- Returns rows_affected = 0
- No error thrown


**Test Type**: Unit


---


#### TC-DEL-003: Delete Task Belonging to Another User
**Objective**: Verify user isolation in deletions
**Preconditions**: Task exists but belongs to different userid
**Input**:
- task_id: Y (owned by different user)


**Expected Result**:
- Returns rows_affected = 0
- Task remains in database


**Test Type**: Integration, Security


---


### 3.4 next() Function Tests


#### TC-NEXT-001: Get Next Task with Single Upcoming Task
**Objective**: Verify next() returns the earliest upcoming task
**Preconditions**: One pending task with future due_date
**Expected Result**:
- Returns the task with earliest due_date
- Task has status = 'pending'
- Task due_date >= current date


**Test Type**: Unit, Integration


---


#### TC-NEXT-002: Get Next Task with Multiple Tasks
**Objective**: Verify next() returns earliest task when multiple exist
**Preconditions**:
- Task A: due tomorrow, priority high
- Task B: due in 3 days, priority high
- Task C: due tomorrow, priority low


**Expected Result**:
- Returns Task A (earliest date, higher priority)


**Test Type**: Integration


---


#### TC-NEXT-003: Get Next Task When All Completed
**Objective**: Verify behavior when no pending tasks exist
**Preconditions**: All tasks have status = 'completed'
**Expected Result**:
- Returns NULL or empty result
- No error thrown


**Test Type**: Unit


---


#### TC-NEXT-004: Get Next Task When All Overdue
**Objective**: Verify behavior when all tasks are past due
**Preconditions**: All tasks have due_date < current date
**Expected Result**:
- Returns NULL or empty result


**Test Type**: Unit


---


#### TC-NEXT-005: Next Task with User Isolation
**Objective**: Verify next() only returns current user's tasks
**Preconditions**:
- User A has task due tomorrow
- User B (current) has task due in 3 days


**Expected Result**:
- Returns User B's task (3 days)
- Does not return User A's task


**Test Type**: Integration, Security


---


### 3.5 today() Function Tests


#### TC-TODAY-001: Get Tasks Due Today
**Objective**: Verify today() returns all tasks due on current date
**Preconditions**:
- Task A: due today, priority high
- Task B: due today, priority low
- Task C: due tomorrow


**Expected Result**:
- Returns Task A and Task B only
- Ordered by priority (high first)


**Test Type**: Integration


---


#### TC-TODAY-002: Get Today's Tasks When None Exist
**Objective**: Verify behavior when no tasks due today
**Preconditions**: No tasks with due_date = current date
**Expected Result**:
- Returns empty list
- No error thrown


**Test Type**: Unit


---


#### TC-TODAY-003: Today's Tasks Include Completed
**Objective**: Verify today() returns both pending and completed tasks
**Preconditions**:
- Task A: due today, status pending
- Task B: due today, status completed


**Expected Result**:
- Returns both Task A and Task B


**Test Type**: Integration


---


#### TC-TODAY-004: Today's Tasks with User Isolation
**Objective**: Verify today() only returns current user's tasks
**Preconditions**:
- User A has task due today
- User B (current) has task due today


**Expected Result**:
- Returns only User B's task


**Test Type**: Integration, Security


---


### 3.6 tomorrow() Function Tests


#### TC-TOM-001: Get Tasks Due Tomorrow
**Objective**: Verify tomorrow() returns all tasks due the next day
**Preconditions**:
- Task A: due tomorrow, priority high
- Task B: due tomorrow, priority medium
- Task C: due today


**Expected Result**:
- Returns Task A and Task B only
- Ordered by priority (high first)


**Test Type**: Integration


---


#### TC-TOM-002: Get Tomorrow's Tasks When None Exist
**Objective**: Verify behavior when no tasks due tomorrow
**Expected Result**:
- Returns empty list
- No error thrown


**Test Type**: Unit


---


#### TC-TOM-003: Tomorrow's Tasks with User Isolation
**Objective**: Verify tomorrow() only returns current user's tasks
**Preconditions**:
- User A has task due tomorrow
- User B (current) has task due tomorrow


**Expected Result**:
- Returns only User B's task


**Test Type**: Integration, Security


---


### 3.7 Web Interface Tests


#### TC-WEB-001: Homepage Loads
**Objective**: Verify homepage displays correctly
**Expected Result**:
- HTTP 200 response
- Page contains links to all functions
- Displays current database user


**Test Type**: System


---


#### TC-WEB-002: Add Task via Web Form
**Objective**: Verify /add route accepts and processes form data
**Input**: POST to /add with form data
**Expected Result**:
- Task added to database
- Success message displayed
- Redirects or shows confirmation


**Test Type**: System


---


#### TC-WEB-003: Update Task via Web Form
**Objective**: Verify /update route processes updates
**Expected Result**:
- Task updated in database
- Success message displayed


**Test Type**: System


---


#### TC-WEB-004: Delete Task via Web
**Objective**: Verify /delete route removes task
**Expected Result**:
- Task deleted from database
- Confirmation message displayed


**Test Type**: System


---


#### TC-WEB-005: View Next Task
**Objective**: Verify /next route displays next upcoming task
**Expected Result**:
- Displays task details
- Shows "No upcoming tasks" if none exist


**Test Type**: System


---


#### TC-WEB-006: View Today's Tasks
**Objective**: Verify /today route lists all tasks due today
**Expected Result**:
- Displays list of tasks
- Shows "No tasks today" if none exist


**Test Type**: System


---


#### TC-WEB-007: View Tomorrow's Tasks
**Objective**: Verify /tomorrow route lists all tasks due tomorrow
**Expected Result**:
- Displays list of tasks
- Shows appropriate message if none exist


**Test Type**: System


---


#### TC-WEB-008: Form Validation Errors Display
**Objective**: Verify error messages show in web interface
**Input**: Submit form with invalid data
**Expected Result**:
- Error message displayed to user
- Form data retained (user doesn't lose input)


**Test Type**: System


---


### 3.8 Security and User Isolation Tests


#### TC-SEC-001: User Cannot Access Other User's Tasks
**Objective**: Verify strict user isolation via userid
**Preconditions**:
- User A has tasks in database
- User B is currently logged in


**Test**: Execute all query functions as User B
**Expected Result**:
- No results contain User A's tasks
- All operations only affect User B's tasks


**Test Type**: Integration, Security


---


#### TC-SEC-002: SQL Injection Prevention
**Objective**: Verify parameterized queries prevent SQL injection
**Input**: Malicious input like `'; DROP TABLE tasks; --`
**Expected Result**:
- Input treated as literal string
- No SQL injection occurs
- Error handling works properly


**Test Type**: Security


---


### 3.9 Database Connection Tests


#### TC-DB-001: Database Connection Success
**Objective**: Verify app can connect to database
**Expected Result**:
- Connection established
- No errors thrown


**Test Type**: Integration


---


#### TC-DB-002: Database Connection Failure Handling
**Objective**: Verify graceful handling of connection failures
**Preconditions**: Database unreachable
**Expected Result**:
- Appropriate error message
- Application doesn't crash


**Test Type**: Integration, Error Handling


---


#### TC-DB-003: Connection Pool Management
**Objective**: Verify connections are properly closed
**Expected Result**:
- No connection leaks
- Connections returned to pool after use


**Test Type**: Integration


---


## 4. Test Data


### 4.1 Sample Test Data
```sql
-- User: w259yang
INSERT INTO tasks (userid, description, due_date, status, priority) VALUES
('w259yang', 'Test task 1', CURDATE(), 'pending', 'high'),
('w259yang', 'Test task 2', DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'pending', 'medium'),
('w259yang', 'Test task 3', DATE_ADD(CURDATE(), INTERVAL 3 DAY), 'pending', 'low'),
('w259yang', 'Completed task', CURDATE(), 'completed', 'medium'),
('w259yang', 'Overdue task', DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'pending', 'high');
```


### 4.2 Edge Cases Data
- Empty descriptions
- Very long descriptions (> 1000 chars)
- Special characters in descriptions
- Invalid date formats
- Far future dates (year 2099)
- Far past dates (year 1900)


---


## 5. Test Execution


### 5.1 Running Unit Tests
```bash
cd To-Do-App
python -m unittest discover tests/
```


### 5.2 Running with Coverage
```bash
coverage run -m unittest discover tests/
coverage report
coverage html
```


### 5.3 Manual Testing Checklist
- [ ] Install dependencies: `pip install flask pymysql python-dotenv`
- [ ] Configure database credentials in `.env`
- [ ] Run schema.sql to create tables
- [ ] Insert sample test data
- [ ] Start Flask app: `python src/app.py`
- [ ] Test each web route manually
- [ ] Verify database changes after each operation


---


## 6. Defect Management


### 6.1 Bug Severity Levels
- **Critical**: Application crashes, data loss, security vulnerabilities
- **High**: Major functionality broken, incorrect data
- **Medium**: Minor functionality issues, poor error messages
- **Low**: Cosmetic issues, minor inconveniences


### 6.2 Bug Reporting
Each bug should include:
- Test case ID
- Steps to reproduce
- Expected vs. actual result
- Screenshots/logs if applicable
- Severity level


### 6.3 Bug Tracking
- Use GitLab issues to track bugs
- Link bugs to relevant merge requests
- Mark as closed when fix is merged and verified


---


## 7. Test Metrics


### 7.1 Success Criteria
- **Test Pass Rate**: > 95%
- **Code Coverage**: > 80%
- **Critical Bugs**: 0
- **High Severity Bugs**: < 2


### 7.2 Metrics to Track
- Total test cases executed
- Pass/Fail/Blocked count
- Code coverage percentage
- Bugs found per function
- Time to fix bugs


---


## 8. Risks and Mitigation


| Risk | Impact | Mitigation |
|------|--------|------------|
| Database connection issues | High | Mock database for unit tests, thorough error handling |
| Test data conflicts | Medium | Use isolated test database or cleanup after tests |
| Timezone issues with date comparisons | Medium | Use consistent UTC or local time throughout |
| Race conditions in tests | Low | Ensure tests are independent and idempotent |


---


## 9. Test Schedule


1. **Unit Tests**: Developed alongside each function implementation
2. **Integration Tests**: After database integration complete
3. **Web Interface Tests**: After Flask routes implemented
4. **Full Regression**: Before each merge request
5. **Final Testing**: Before merge to main branch


---


## Revision History


| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-10-07 | SE101 Team 2 | Initial test plan |

