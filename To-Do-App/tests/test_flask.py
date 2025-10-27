"""
Integration tests for Flask API routes.

Tests all REST API endpoints using Flask's test client with pytest.
"""

import pytest
import json
import sys
import os
from datetime import datetime, timedelta

# Add src directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))

from app import app
from database import db


@pytest.fixture
def client():
    """Create a test client for the Flask app."""
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client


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


class TestHomeEndpoint:
    """Tests for the home endpoint."""
    
    def test_home_endpoint(self, client):
        """TC-WEB-001: Verify homepage returns API status."""
        response = client.get('/')
        assert response.status_code == 200
        
        data = json.loads(response.data)
        assert data['status'] == 'success'
        assert 'endpoints' in data
        assert 'current_user' in data


class TestAddEndpoint:
    """Tests for the /add endpoint."""
    
    def test_add_valid_task(self, client):
        """TC-WEB-002: Add a valid task via API."""
        response = client.post('/add',
            data=json.dumps({
                'description': 'TEST: Complete Lab 5',
                'due_date': '2025-10-10',
                'priority': 'high'
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['success'] is True
        assert 'task_id' in data
        assert data['task_id'] > 0
    
    def test_add_task_default_priority(self, client):
        """Add task without priority (should default to medium)."""
        response = client.post('/add',
            data=json.dumps({
                'description': 'TEST: Review code',
                'due_date': '2025-10-15'
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['success'] is True
    
    def test_add_task_empty_description(self, client):
        """TC-WEB-008: Verify validation for empty description."""
        response = client.post('/add',
            data=json.dumps({
                'description': '',
                'due_date': '2025-10-10'
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 400
        data = json.loads(response.data)
        assert data['success'] is False
        assert 'error' in data
    
    def test_add_task_invalid_date(self, client):
        """Verify validation for invalid date format."""
        response = client.post('/add',
            data=json.dumps({
                'description': 'TEST: Task with bad date',
                'due_date': 'invalid-date'
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 400
        data = json.loads(response.data)
        assert data['success'] is False
    
    def test_add_task_invalid_priority(self, client):
        """Verify validation for invalid priority."""
        response = client.post('/add',
            data=json.dumps({
                'description': 'TEST: Task with bad priority',
                'due_date': '2025-10-10',
                'priority': 'urgent'
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 400
        data = json.loads(response.data)
        assert data['success'] is False
    
    def test_add_task_no_json_body(self, client):
        """Verify error when no JSON body provided."""
        response = client.post('/add')
        
        assert response.status_code == 400
        data = json.loads(response.data)
        assert data['success'] is False
        assert 'JSON' in data['error']


class TestUpdateEndpoint:
    """Tests for the /update endpoint."""
    
    def test_update_task_description(self, client):
        """TC-WEB-003: Update task description via API."""
        # First, add a task
        add_response = client.post('/add',
            data=json.dumps({
                'description': 'TEST: Original description',
                'due_date': '2025-10-10'
            }),
            content_type='application/json'
        )
        task_id = json.loads(add_response.data)['task_id']
        
        # Now update it
        response = client.post('/update',
            data=json.dumps({
                'task_id': task_id,
                'description': 'TEST: Updated description'
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert data['rows_affected'] == 1
    
    def test_update_task_multiple_fields(self, client):
        """Update multiple fields at once."""
        # Add a task
        add_response = client.post('/add',
            data=json.dumps({
                'description': 'TEST: Original',
                'due_date': '2025-10-10',
                'priority': 'low'
            }),
            content_type='application/json'
        )
        task_id = json.loads(add_response.data)['task_id']
        
        # Update multiple fields
        response = client.post('/update',
            data=json.dumps({
                'task_id': task_id,
                'description': 'TEST: Updated',
                'due_date': '2025-11-01',
                'priority': 'high',
                'status': 'completed'
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
    
    def test_update_nonexistent_task(self, client):
        """Verify behavior when updating non-existent task."""
        response = client.post('/update',
            data=json.dumps({
                'task_id': 999999,
                'description': 'TEST: This should fail'
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 404
        data = json.loads(response.data)
        assert data['success'] is False
    
    def test_update_missing_task_id(self, client):
        """Verify error when task_id not provided."""
        response = client.post('/update',
            data=json.dumps({
                'description': 'TEST: No task_id'
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 400
        data = json.loads(response.data)
        assert data['success'] is False


class TestDeleteEndpoint:
    """Tests for the /delete endpoint."""
    
    def test_delete_existing_task(self, client):
        """TC-WEB-004: Delete a task via API."""
        # Add a task
        add_response = client.post('/add',
            data=json.dumps({
                'description': 'TEST: Task to delete',
                'due_date': '2025-10-10'
            }),
            content_type='application/json'
        )
        task_id = json.loads(add_response.data)['task_id']
        
        # Delete it
        response = client.post('/delete',
            data=json.dumps({
                'task_id': task_id
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert data['rows_affected'] == 1
    
    def test_delete_nonexistent_task(self, client):
        """Verify behavior when deleting non-existent task."""
        response = client.post('/delete',
            data=json.dumps({
                'task_id': 999999
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 404
        data = json.loads(response.data)
        assert data['success'] is False
    
    def test_delete_missing_task_id(self, client):
        """Verify error when task_id not provided."""
        response = client.post('/delete',
            data=json.dumps({}),
            content_type='application/json'
        )
        
        assert response.status_code == 400
        data = json.loads(response.data)
        assert data['success'] is False


class TestNextEndpoint:
    """Tests for the /next endpoint."""
    
    def test_next_with_upcoming_task(self, client):
        """TC-WEB-005: Get next upcoming task."""
        # Add a task due in the future
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        client.post('/add',
            data=json.dumps({
                'description': 'TEST: Next task',
                'due_date': tomorrow,
                'priority': 'high'
            }),
            content_type='application/json'
        )
        
        response = client.get('/next')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert data['task'] is not None
    
    def test_next_with_no_tasks(self, client):
        """Verify behavior when no upcoming tasks."""
        response = client.get('/next')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True


class TestTodayEndpoint:
    """Tests for the /today endpoint."""
    
    def test_today_with_tasks(self, client):
        """TC-WEB-006: Get all tasks due today."""
        # Add tasks due today
        today = datetime.now().strftime('%Y-%m-%d')
        client.post('/add',
            data=json.dumps({
                'description': 'TEST: Task 1 today',
                'due_date': today,
                'priority': 'high'
            }),
            content_type='application/json'
        )
        client.post('/add',
            data=json.dumps({
                'description': 'TEST: Task 2 today',
                'due_date': today,
                'priority': 'low'
            }),
            content_type='application/json'
        )
        
        response = client.get('/today')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert 'tasks' in data
        assert 'count' in data
        assert data['count'] >= 2
    
    def test_today_with_no_tasks(self, client):
        """Verify behavior when no tasks due today."""
        response = client.get('/today')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert 'tasks' in data
        assert isinstance(data['tasks'], list)


class TestTomorrowEndpoint:
    """Tests for the /tomorrow endpoint."""
    
    def test_tomorrow_with_tasks(self, client):
        """TC-WEB-007: Get all tasks due tomorrow."""
        # Add tasks due tomorrow
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        client.post('/add',
            data=json.dumps({
                'description': 'TEST: Task 1 tomorrow',
                'due_date': tomorrow,
                'priority': 'high'
            }),
            content_type='application/json'
        )
        
        response = client.get('/tomorrow')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert 'tasks' in data
        assert 'count' in data
        assert data['count'] >= 1
    
    def test_tomorrow_with_no_tasks(self, client):
        """Verify behavior when no tasks due tomorrow."""
        response = client.get('/tomorrow')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert isinstance(data['tasks'], list)


class TestErrorHandling:
    """Tests for error handling."""
    
    def test_404_not_found(self, client):
        """Test 404 error for non-existent endpoint."""
        response = client.get('/nonexistent')
        
        assert response.status_code == 404
        data = json.loads(response.data)
        assert data['success'] is False
    
    def test_405_method_not_allowed(self, client):
        """Test 405 error for wrong HTTP method."""
        response = client.get('/add')  # Should be POST
        
        assert response.status_code == 405
        data = json.loads(response.data)
        assert data['success'] is False


if __name__ == '__main__':
    pytest.main([__file__, '-v'])

