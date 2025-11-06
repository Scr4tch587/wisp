"""
Flask Application Entry Point for To-Do App.

This module initializes and runs the Flask web server with REST API endpoints.
"""

from flask import Flask, jsonify, request
from database import db
from tasks import add, update, delete, next, today, tomorrow
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
app.config['JSON_SORT_KEYS'] = False

# Health check endpoint
@app.route('/', methods=['GET'])
def home():
    """Home endpoint - API status check."""
    try:
        with db.get_cursor() as cursor:
            cursor.execute("SELECT CURRENT_USER() as user")
            current_user = cursor.fetchone()

        return jsonify({
            'status': 'success',
            'message': 'To-Do API is running',
            'current_user': current_user['user'] if current_user else 'unknown',
            'endpoints': {
                'add': 'POST /add',
                'update': 'POST /update',
                'delete': 'POST /delete',
                'next': 'GET /next',
                'today': 'GET /today',
                'tomorrow': 'GET /tomorrow'
            }
        }), 200
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Database connection error: {str(e)}'
        }), 500


@app.route('/add', methods=['POST'])
def add_task():
    """
    Add a new task.

    Expected JSON body:
    {
        "description": "Task description",
        "due_date": "YYYY-MM-DD",
        "priority": "low|medium|high" (optional, default: medium)
    }
    """
    try:
        data = request.get_json()

        if not data:
            return jsonify({
                'success': False,
                'error': 'Request body must be JSON'
            }), 400

        description = data.get('description')
        due_date = data.get('due_date')
        priority = data.get('priority', 'medium')

        result = add(description, due_date, priority)

        if result['success']:
            return jsonify(result), 201
        else:
            return jsonify(result), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Unexpected error: {str(e)}'
        }), 500


@app.route('/update', methods=['POST'])
def update_task():
    """
    Update an existing task.

    Expected JSON body:
    {
        "task_id": 123,
        "description": "New description" (optional),
        "due_date": "YYYY-MM-DD" (optional),
        "priority": "low|medium|high" (optional),
        "status": "pending|completed" (optional)
    }
    """
    try:
        data = request.get_json()

        if not data:
            return jsonify({
                'success': False,
                'error': 'Request body must be JSON'
            }), 400

        task_id = data.get('task_id')

        if not task_id:
            return jsonify({
                'success': False,
                'error': 'task_id is required'
            }), 400

        description = data.get('description')
        due_date = data.get('due_date')
        priority = data.get('priority')
        status = data.get('status')

        result = update(task_id, description, due_date, priority, status)

        if result['success']:
            if result['rows_affected'] == 0:
                return jsonify({
                    'success': False,
                    'error': 'Task not found or you do not have permission to update it'
                }), 404
            return jsonify(result), 200
        else:
            return jsonify(result), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Unexpected error: {str(e)}'
        }), 500


@app.route('/delete', methods=['POST'])
def delete_task():
    """
    Delete a task.

    Expected JSON body:
    {
        "task_id": 123
    }
    """
    try:
        data = request.get_json()

        if not data:
            return jsonify({
                'success': False,
                'error': 'Request body must be JSON'
            }), 400

        task_id = data.get('task_id')

        if not task_id:
            return jsonify({
                'success': False,
                'error': 'task_id is required'
            }), 400

        result = delete(task_id)

        if result['success']:
            if result['rows_affected'] == 0:
                return jsonify({
                    'success': False,
                    'error': 'Task not found or you do not have permission to delete it'
                }), 404
            return jsonify(result), 200
        else:
            return jsonify(result), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Unexpected error: {str(e)}'
        }), 500


@app.route('/next', methods=['GET'])
def next_task():
    """Get the next upcoming task."""
    try:
        result = next()

        if result['success']:
            if result['task'] is None:
                return jsonify({
                    'success': True,
                    'task': None,
                    'message': 'No upcoming tasks'
                }), 200
            return jsonify(result), 200
        else:
            return jsonify(result), 500

    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Unexpected error: {str(e)}'
        }), 500


@app.route('/today', methods=['GET'])
def today_tasks():
    """Get all tasks due today."""
    try:
        result = today()

        if result['success']:
            return jsonify({
                'success': True,
                'tasks': result['tasks'],
                'count': len(result['tasks'])
            }), 200
        else:
            return jsonify(result), 500

    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Unexpected error: {str(e)}'
        }), 500


@app.route('/tomorrow', methods=['GET'])
def tomorrow_tasks():
    """Get all tasks due tomorrow."""
    try:
        result = tomorrow()

        if result['success']:
            return jsonify({
                'success': True,
                'tasks': result['tasks'],
                'count': len(result['tasks'])
            }), 200
        else:
            return jsonify(result), 500

    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Unexpected error: {str(e)}'
        }), 500


# Error handlers
@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors."""
    return jsonify({
        'success': False,
        'error': 'Endpoint not found'
    }), 404


@app.errorhandler(405)
def method_not_allowed(error):
    """Handle 405 errors."""
    return jsonify({
        'success': False,
        'error': 'Method not allowed'
    }), 405


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors."""
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500


if __name__ == '__main__':
    # Development server configuration
    debug_mode = os.getenv('FLASK_DEBUG', '1') == '1'
    port = int(os.getenv('FLASK_PORT', 5000))

    print(f"\n🚀 Starting To-Do API server...")
    print(f"📍 Running on: http://localhost:{port}")
    print(f"🔧 Debug mode: {debug_mode}\n")

    app.run(
        host='0.0.0.0',
        port=port,
        debug=debug_mode
    )
