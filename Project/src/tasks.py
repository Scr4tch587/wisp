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


def update(task_id, description=None, due_date=None, priority=None, status=None):
    """
    Update an existing task's fields.

    Args:
        task_id (int): ID of the task to update (required)
        description (str): New description (optional)
        due_date (str): New due date in YYYY-MM-DD format (optional)
        priority (str): New priority - 'low', 'medium', or 'high' (optional)
        status (str): New status - 'pending' or 'completed' (optional)

    Returns:
        dict: {'success': True, 'rows_affected': int} on success
              {'success': False, 'error': str} on failure
    """
    # Validation: at least one field must be provided
    if description is None and due_date is None and priority is None and status is None:
        return {'success': False, 'error': 'At least one field must be provided for update'}

    # Build dynamic UPDATE query
    update_fields = []
    params = []

    if description is not None:
        if not description.strip():
            return {'success': False, 'error': 'Description cannot be empty'}
        update_fields.append('description = %s')
        params.append(description)

    if due_date is not None:
        try:
            datetime.strptime(due_date, '%Y-%m-%d')
        except ValueError:
            return {'success': False, 'error': 'Invalid date format. Use YYYY-MM-DD'}
        update_fields.append('due_date = %s')
        params.append(due_date)

    if priority is not None:
        valid_priorities = ['low', 'medium', 'high']
        if priority not in valid_priorities:
            return {'success': False, 'error': f'Priority must be one of: {", ".join(valid_priorities)}'}
        update_fields.append('priority = %s')
        params.append(priority)

    if status is not None:
        valid_statuses = ['pending', 'completed']
        if status not in valid_statuses:
            return {'success': False, 'error': f'Status must be one of: {", ".join(valid_statuses)}'}
        update_fields.append('status = %s')
        params.append(status)

    # Add task_id to params
    params.append(task_id)

    try:
        with db.get_cursor() as cursor:
            sql = f"""
                UPDATE tasks
                SET {', '.join(update_fields)}
                WHERE task_id = %s AND userid = CURRENT_USER()
            """
            cursor.execute(sql, params)

            rows_affected = cursor.rowcount

            return {'success': True, 'rows_affected': rows_affected}

    except pymysql.Error as e:
        return {'success': False, 'error': f'Database error: {str(e)}'}
    except Exception as e:
        return {'success': False, 'error': f'Unexpected error: {str(e)}'}


def delete(task_id):
    """
    Delete a task from the database.

    Args:
        task_id (int): ID of the task to delete (required)

    Returns:
        dict: {'success': True, 'rows_affected': int} on success
              {'success': False, 'error': str} on failure
    """
    if not task_id:
        return {'success': False, 'error': 'Task ID is required'}

    try:
        with db.get_cursor() as cursor:
            sql = """
                DELETE FROM tasks
                WHERE task_id = %s AND userid = CURRENT_USER()
            """
            cursor.execute(sql, (task_id,))

            rows_affected = cursor.rowcount

            return {'success': True, 'rows_affected': rows_affected}

    except pymysql.Error as e:
        return {'success': False, 'error': f'Database error: {str(e)}'}
    except Exception as e:
        return {'success': False, 'error': f'Unexpected error: {str(e)}'}


def next():
    """
    Retrieve the next upcoming task (earliest due date that hasn't passed).

    Returns:
        dict: {'success': True, 'task': dict} on success (task may be None if no upcoming tasks)
              {'success': False, 'error': str} on failure
    """
    try:
        with db.get_cursor() as cursor:
            sql = """
                SELECT task_id, description, due_date, priority, status, created_at
                FROM tasks
                WHERE userid = CURRENT_USER()
                  AND status = 'pending'
                  AND due_date >= CURDATE()
                ORDER BY due_date ASC, priority DESC
                LIMIT 1
            """
            cursor.execute(sql)

            task = cursor.fetchone()

            return {'success': True, 'task': task}

    except pymysql.Error as e:
        return {'success': False, 'error': f'Database error: {str(e)}'}
    except Exception as e:
        return {'success': False, 'error': f'Unexpected error: {str(e)}'}


def today():
    """
    Retrieve all tasks due today.

    Returns:
        dict: {'success': True, 'tasks': list} on success (list may be empty)
              {'success': False, 'error': str} on failure
    """
    try:
        with db.get_cursor() as cursor:
            sql = """
                SELECT task_id, description, due_date, priority, status, created_at
                FROM tasks
                WHERE userid = CURRENT_USER()
                  AND due_date = CURDATE()
                ORDER BY priority DESC, created_at ASC
            """
            cursor.execute(sql)

            tasks = cursor.fetchall()

            return {'success': True, 'tasks': tasks}

    except pymysql.Error as e:
        return {'success': False, 'error': f'Database error: {str(e)}'}
    except Exception as e:
        return {'success': False, 'error': f'Unexpected error: {str(e)}'}


def tomorrow():
    """
    Retrieve all tasks due tomorrow.

    Returns:
        dict: {'success': True, 'tasks': list} on success (list may be empty)
              {'success': False, 'error': str} on failure
    """
    try:
        with db.get_cursor() as cursor:
            sql = """
                SELECT task_id, description, due_date, priority, status, created_at
                FROM tasks
                WHERE userid = CURRENT_USER()
                  AND due_date = DATE_ADD(CURDATE(), INTERVAL 1 DAY)
                ORDER BY priority DESC, created_at ASC
            """
            cursor.execute(sql)

            tasks = cursor.fetchall()

            return {'success': True, 'tasks': tasks}

    except pymysql.Error as e:
        return {'success': False, 'error': f'Database error: {str(e)}'}
    except Exception as e:
        return {'success': False, 'error': f'Unexpected error: {str(e)}'}
