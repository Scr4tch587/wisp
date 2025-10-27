"""
Unit tests for task management functions.

Tests cover:
- Valid task operations
- Input validation
- Edge cases
- Database integration

All tests use pytest style.
"""

import pytest
import sys
import os

# Add src directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))

from tasks import add, update, delete, next, today, tomorrow
from database import db


@pytest.fixture(autouse=True)
def cleanup():
    """Clean up test data before and after each test."""
    try:
        with db.get_cursor() as cursor:
            cursor.execute("DELETE FROM tasks WHERE description LIKE 'TEST:%'")
    except:
        pass
    
    yield
    
    try:
        with db.get_cursor() as cursor:
            cursor.execute("DELETE FROM tasks WHERE description LIKE 'TEST:%'")
    except:
        pass


class TestAddFunction:
    """Test cases for the add() function."""
    
    def test_add_valid_task(self):
        """TC-ADD-001: Add a valid task to the database."""
        result = add(
            description="TEST: Complete Lab 5",
            due_date="2025-10-10",
            priority="high"
        )
        
        assert result['success'] is True
        assert 'task_id' in result
        assert result['task_id'] > 0
    
    def test_add_task_default_priority(self):
        """TC-ADD-002: Add task with default priority."""
        result = add(
            description="TEST: Review code",
            due_date="2025-10-15"
        )
        
        assert result['success'] is True
        assert 'task_id' in result
        
        # Verify priority is 'medium' in database
        task_id = result['task_id']
        with db.get_cursor() as cursor:
            cursor.execute("SELECT priority FROM tasks WHERE task_id = %s", (task_id,))
            task = cursor.fetchone()
            assert task['priority'] == 'medium'
    
    def test_add_task_empty_description(self):
        """TC-ADD-003: Verify validation for empty description."""
        result = add(
            description="",
            due_date="2025-10-10"
        )
        
        assert result['success'] is False
        assert 'error' in result
        assert 'empty' in result['error'].lower()
    
    def test_add_task_whitespace_description(self):
        """Test that whitespace-only description fails validation."""
        result = add(
            description="   ",
            due_date="2025-10-10"
        )
        
        assert result['success'] is False
        assert 'error' in result
    
    def test_add_task_invalid_date_format(self):
        """TC-ADD-004: Verify validation for invalid date."""
        result = add(
            description="TEST: Task with bad date",
            due_date="invalid-date"
        )
        
        assert result['success'] is False
        assert 'error' in result
        assert 'date' in result['error'].lower()
    
    def test_add_task_past_due_date(self):
        """TC-ADD-005: Verify task with past due date is still created."""
        result = add(
            description="TEST: Overdue task",
            due_date="2020-01-01"
        )
        
        # Should succeed (warning only, not an error)
        assert result['success'] is True
        assert 'task_id' in result
    
    def test_add_task_invalid_priority(self):
        """Test that invalid priority fails validation."""
        result = add(
            description="TEST: Task with bad priority",
            due_date="2025-10-10",
            priority="urgent"
        )
        
        assert result['success'] is False
        assert 'error' in result
        assert 'priority' in result['error'].lower()
    
    def test_add_task_low_priority(self):
        """Test adding task with low priority."""
        result = add(
            description="TEST: Low priority task",
            due_date="2025-10-10",
            priority="low"
        )
        
        assert result['success'] is True
        assert 'task_id' in result
    
    def test_add_task_high_priority(self):
        """Test adding task with high priority."""
        result = add(
            description="TEST: High priority task",
            due_date="2025-10-10",
            priority="high"
        )
        
        assert result['success'] is True
        assert 'task_id' in result
    
    def test_add_task_missing_due_date(self):
        """Test that missing due_date fails validation."""
        result = add(
            description="TEST: Task without date",
            due_date=None
        )
        
        assert result['success'] is False
        assert 'error' in result
    
    def test_add_task_special_characters(self):
        """Test adding task with special characters in description."""
        result = add(
            description="TEST: Task with special chars: !@#$%^&*()",
            due_date="2025-10-10"
        )
        
        assert result['success'] is True
        assert 'task_id' in result
    
    def test_add_task_long_description(self):
        """Test adding task with very long description."""
        long_desc = "TEST: " + "A" * 1000
        result = add(
            description=long_desc,
            due_date="2025-10-10"
        )
        
        assert result['success'] is True
        assert 'task_id' in result
    
    def test_add_task_status_is_pending(self):
        """Verify that newly added task has status 'pending'."""
        result = add(
            description="TEST: Check status",
            due_date="2025-10-10"
        )
        
        assert result['success'] is True
        task_id = result['task_id']
        
        # Verify status in database
        with db.get_cursor() as cursor:
            cursor.execute("SELECT status FROM tasks WHERE task_id = %s", (task_id,))
            task = cursor.fetchone()
            assert task['status'] == 'pending'
    
    def test_add_task_userid_set(self):
        """Verify that task is associated with current user."""
        result = add(
            description="TEST: Check userid",
            due_date="2025-10-10"
        )
        
        assert result['success'] is True
        task_id = result['task_id']
        
        # Verify userid in database
        with db.get_cursor() as cursor:
            cursor.execute("SELECT userid FROM tasks WHERE task_id = %s", (task_id,))
            task = cursor.fetchone()
            assert task['userid'] is not None
            assert task['userid'] != ''


class TestUpdateFunction:
    """Test cases for the update() function."""
    
    def test_update_task_description(self):
        """TC-UPD-001: Update task description."""
        # First add a task
        result = add("TEST: Original description", "2025-10-10")
        task_id = result['task_id']
        
        # Update it
        result = update(task_id, description="TEST: Updated description")
        
        assert result['success'] is True
        assert result['rows_affected'] == 1
    
    def test_update_task_due_date(self):
        """TC-UPD-002: Update task due_date."""
        result = add("TEST: Task", "2025-10-10")
        task_id = result['task_id']
        
        result = update(task_id, due_date="2025-11-01")
        
        assert result['success'] is True
        assert result['rows_affected'] == 1
    
    def test_update_task_priority(self):
        """TC-UPD-003: Update task priority."""
        result = add("TEST: Task", "2025-10-10", "medium")
        task_id = result['task_id']
        
        result = update(task_id, priority="low")
        
        assert result['success'] is True
        assert result['rows_affected'] == 1
    
    def test_update_task_status(self):
        """TC-UPD-004: Update task status to completed."""
        result = add("TEST: Task", "2025-10-10")
        task_id = result['task_id']
        
        result = update(task_id, status="completed")
        
        assert result['success'] is True
        assert result['rows_affected'] == 1
    
    def test_update_multiple_fields(self):
        """TC-UPD-005: Update multiple fields simultaneously."""
        result = add("TEST: Task", "2025-10-10", "low")
        task_id = result['task_id']
        
        result = update(
            task_id,
            description="TEST: Updated",
            due_date="2025-12-01",
            priority="high"
        )
        
        assert result['success'] is True
        assert result['rows_affected'] == 1
    
    def test_update_nonexistent_task(self):
        """TC-UPD-006: Verify behavior when updating non-existent task."""
        result = update(999999, description="TEST: Should fail")
        
        assert result['success'] is True
        assert result['rows_affected'] == 0
    
    def test_update_no_fields_provided(self):
        """TC-UPD-008: Verify validation when no update fields provided."""
        result = add("TEST: Task", "2025-10-10")
        task_id = result['task_id']
        
        result = update(task_id)
        
        assert result['success'] is False
        assert 'error' in result
    
    def test_update_empty_description(self):
        """Verify validation for empty description in update."""
        result = add("TEST: Task", "2025-10-10")
        task_id = result['task_id']
        
        result = update(task_id, description="")
        
        assert result['success'] is False
        assert 'error' in result
    
    def test_update_invalid_date_format(self):
        """Verify validation for invalid date format in update."""
        result = add("TEST: Task", "2025-10-10")
        task_id = result['task_id']
        
        result = update(task_id, due_date="invalid-date")
        
        assert result['success'] is False
        assert 'error' in result
    
    def test_update_invalid_priority(self):
        """Verify validation for invalid priority in update."""
        result = add("TEST: Task", "2025-10-10")
        task_id = result['task_id']
        
        result = update(task_id, priority="urgent")
        
        assert result['success'] is False
        assert 'error' in result
    
    def test_update_invalid_status(self):
        """Verify validation for invalid status in update."""
        result = add("TEST: Task", "2025-10-10")
        task_id = result['task_id']
        
        result = update(task_id, status="in_progress")
        
        assert result['success'] is False
        assert 'error' in result


class TestDeleteFunction:
    """Test cases for the delete() function."""
    
    def test_delete_existing_task(self):
        """TC-DEL-001: Delete existing task."""
        result = add("TEST: Task to delete", "2025-10-10")
        task_id = result['task_id']
        
        result = delete(task_id)
        
        assert result['success'] is True
        assert result['rows_affected'] == 1
        
        # Verify task is actually deleted
        with db.get_cursor() as cursor:
            cursor.execute("SELECT * FROM tasks WHERE task_id = %s", (task_id,))
            task = cursor.fetchone()
            assert task is None
    
    def test_delete_nonexistent_task(self):
        """TC-DEL-002: Verify behavior when deleting non-existent task."""
        result = delete(999999)
        
        assert result['success'] is True
        assert result['rows_affected'] == 0
    
    def test_delete_missing_task_id(self):
        """Verify error when task_id is None."""
        result = delete(None)
        
        assert result['success'] is False
        assert 'error' in result


class TestNextFunction:
    """Test cases for the next() function."""
    
    def test_next_with_single_upcoming_task(self):
        """TC-NEXT-001: Get next task with single upcoming task."""
        add("TEST: Next task", "2025-10-15", "high")
        
        result = next()
        
        assert result['success'] is True
        # Task could be None if there are other users' tasks before ours
    
    def test_next_with_multiple_tasks(self):
        """TC-NEXT-002: Get next task when multiple exist."""
        from datetime import datetime, timedelta
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        in_3_days = (datetime.now() + timedelta(days=3)).strftime('%Y-%m-%d')
        
        add("TEST: Task A", tomorrow, "high")
        add("TEST: Task B", in_3_days, "high")
        add("TEST: Task C", tomorrow, "low")
        
        result = next()
        
        assert result['success'] is True
        if result['task'] is not None:
            # Should return Task A (earliest date, higher priority)
            assert 'TEST:' in result['task']['description']
    
    def test_next_with_no_pending_tasks(self):
        """TC-NEXT-003: Verify behavior when no pending tasks exist."""
        # Add a completed task
        result = add("TEST: Completed task", "2025-10-15")
        task_id = result['task_id']
        update(task_id, status="completed")
        
        result = next()
        
        assert result['success'] is True
    
    def test_next_with_overdue_tasks_only(self):
        """TC-NEXT-004: Verify behavior when all tasks are overdue."""
        add("TEST: Overdue task", "2020-01-01")
        
        result = next()
        
        assert result['success'] is True


class TestTodayFunction:
    """Test cases for the today() function."""
    
    def test_today_with_tasks(self):
        """TC-TODAY-001: Get tasks due today."""
        from datetime import datetime
        today = datetime.now().strftime('%Y-%m-%d')
        
        add("TEST: Task 1 today", today, "high")
        add("TEST: Task 2 today", today, "low")
        
        result = today()
        
        assert result['success'] is True
        assert 'tasks' in result
        assert len(result['tasks']) >= 2
        
        # Verify ordering (high priority first)
        if len(result['tasks']) >= 2:
            assert result['tasks'][0]['priority'] == 'high'
    
    def test_today_with_no_tasks(self):
        """TC-TODAY-002: Verify behavior when no tasks due today."""
        result = today()
        
        assert result['success'] is True
        assert 'tasks' in result
        assert isinstance(result['tasks'], list)
    
    def test_today_includes_completed(self):
        """TC-TODAY-003: Verify today() returns both pending and completed."""
        from datetime import datetime
        today = datetime.now().strftime('%Y-%m-%d')
        
        # Add pending task
        add("TEST: Pending task", today)
        
        # Add completed task
        result = add("TEST: Completed task", today)
        task_id = result['task_id']
        update(task_id, status="completed")
        
        result = today()
        
        assert result['success'] is True
        assert len(result['tasks']) >= 2


class TestTomorrowFunction:
    """Test cases for the tomorrow() function."""
    
    def test_tomorrow_with_tasks(self):
        """TC-TOM-001: Get tasks due tomorrow."""
        from datetime import datetime, timedelta
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        add("TEST: Task 1 tomorrow", tomorrow, "high")
        add("TEST: Task 2 tomorrow", tomorrow, "medium")
        
        result = tomorrow()
        
        assert result['success'] is True
        assert 'tasks' in result
        assert len(result['tasks']) >= 2
        
        # Verify ordering (high priority first)
        if len(result['tasks']) >= 2:
            assert result['tasks'][0]['priority'] == 'high'
    
    def test_tomorrow_with_no_tasks(self):
        """TC-TOM-002: Verify behavior when no tasks due tomorrow."""
        result = tomorrow()
        
        assert result['success'] is True
        assert 'tasks' in result
        assert isinstance(result['tasks'], list)
    
    def test_tomorrow_excludes_today(self):
        """Verify tomorrow() doesn't return today's tasks."""
        from datetime import datetime, timedelta
        today = datetime.now().strftime('%Y-%m-%d')
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        add("TEST: Today's task", today)
        add("TEST: Tomorrow's task", tomorrow)
        
        result = tomorrow()
        
        assert result['success'] is True
        # All tasks should have tomorrow's date
        for task in result['tasks']:
            if 'TEST:' in task['description']:
                assert task['due_date'].strftime('%Y-%m-%d') == tomorrow


if __name__ == '__main__':
    pytest.main([__file__, '-v'])


