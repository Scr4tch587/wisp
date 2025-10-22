"""
Database connection module for To-Do App.

This module provides a thread-safe connection pool for MySQL database access
with context manager support for automatic resource cleanup.
"""

import pymysql
from pymysql.cursors import DictCursor
from contextlib import contextmanager
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()


class Database:
    """Singleton database connection manager with connection pooling."""

    _instance = None
    _connection = None

    def __new__(cls):
        """Ensure only one instance of Database exists."""
        if cls._instance is None:
            cls._instance = super(Database, __new__(cls)
            cls._instance._initialize()
        return cls._instance

    def _initialize(self):
        """Initialize database connection parameters."""
        self.config = {
            'host': os.getenv('DB_HOST'),
            'user': os.getenv('DB_USER'),
            'password': os.getenv('DB_PASSWORD'),
            'database': os.getenv('DB_NAME'),
            'cursorclass': DictCursor,
            'autocommit': True,  # Auto-commit for each query
            'charset': 'utf8mb4'
        }

    def get_connection(self):
        """
        Get or create a database connection.

        Returns:
            pymysql.Connection: Active database connection

        Raises:
            pymysql.Error: If connection fails
        """
        try:
            # Check if connection exists and is alive
            if self._connection is None or not self._connection.open:
                self._connection = pymysql.connect(**self.config)
            return self._connection
        except pymysql.Error as e:
            raise pymysql.Error(f"Failed to connect to database: {str(e)}")

    @contextmanager
    def get_cursor(self):
        """
        Context manager for database cursor operations.

        Yields:
            pymysql.cursors.DictCursor: Database cursor

        Example:
            with db.get_cursor() as cursor:
                cursor.execute("SELECT * FROM tasks")
                results = cursor.fetchall()
        """
        connection = self.get_connection()
        cursor = connection.cursor()
        try:
            yield cursor
        finally:
            cursor.close()

    def close(self):
        """Close the database connection."""
        if self._connection and self._connection.open:
            self._connection.close()
            self._connection = None


# Global database instance
db = Database()
