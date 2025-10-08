"""
Task management functions for To-Do App.

This module provides all CRUD and retrieval operations for tasks,
with proper user isolation via userid filtering.
"""

from database import db
from datetime import datetime
import pymysql


def add(description, due_date, priority='medium'):
    """
    Add a new task to the database for the current user.

    Args:
        description (str): Task description (required, non-empty)
        due_date (str): Due date in YYYY-MM-DD format (required)
        priority (str): Priority level - 'low', 'medium', or 'high' (default: 'medium')

    Returns:
        dict: {'success': True, 'task_id': int} on success
              {'success': False, 'error': str} on failure

    Raises:
        ValueError: If validation fails
    """
    # Validation
    if not description or not description.strip():
        return {'success': False, 'error': 'Description cannot be empty'}

    if not due_date:
        return {'success': False, 'error': 'Due date is required'}

    # Validate date format
    try:
        datetime.strptime(due_date, '%Y-%m-%d')
    except ValueError:
        return {'success': False, 'error': 'Invalid date format. Use YYYY-MM-DD'}

    # Validate priority
    valid_priorities = ['low', 'medium', 'high']
    if priority not in valid_priorities:
        return {'success': False, 'error': f'Priority must be one of: {", ".join(valid_priorities)}'}

    # Insert into database
    try:
        with db.get_cursor() as cursor:
            sql = """
                INSERT INTO tasks (userid, description, due_date, priority, status)
                VALUES (CURRENT_USER(), %s, %s, %s, 'pending')
            """
            cursor.execute(sql, (description, due_date, priority))

            # Get the ID of the inserted task
            task_id = cursor.lastrowid

            return {'success': True, 'task_id': task_id}

    except pymysql.Error as e:
        return {'success': False, 'error': f'Database error: {str(e)}'}
    except Exception as e:
        return {'success': False, 'error': f'Unexpected error: {str(e)}'}