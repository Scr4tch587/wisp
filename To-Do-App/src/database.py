"""
Database connection and utility module for To-Do App.

This module provides database connection management and helper functions
for interacting with the MySQL database.
"""

import pymysql
import os
from contextlib import contextmanager


class Database:
    """Database connection manager for To-Do App."""

    def __init__(self, host=None, user=None, password=None, database=None):
        """
        Initialize database connection parameters.

        Args:
            host: Database host (default: from env or riku.shoshin.uwaterloo.ca)
            user: Database user (default: from env or w259yang)
            password: Database password (default: from env)
            database: Database name (default: from env or SE101_Team_02)
        """
        self.host = host or os.getenv('DB_HOST', 'riku.shoshin.uwaterloo.ca')
        self.user = user or os.getenv('DB_USER', 'w259yang')
        self.password = password or os.getenv('DB_PASSWORD', 'YourNewPassword123!')
        self.database = database or os.getenv('DB_NAME', 'SE101_Team_02')

    def get_connection(self):
        """
        Create and return a new database connection.

        Returns:
            pymysql.Connection: Database connection object

        Raises:
            pymysql.Error: If connection fails
        """
        try:
            connection = pymysql.connect(
                host=self.host,
                user=self.user,
                password=self.password,
                database=self.database,
                cursorclass=pymysql.cursors.DictCursor
            )
            return connection
        except pymysql.Error as e:
            raise Exception(f"Database connection failed: {e}")

    @contextmanager
    def get_cursor(self):
        """
        Context manager for database operations.
        Automatically handles connection and cursor cleanup.

        Yields:
            pymysql.cursors.DictCursor: Database cursor

        Example:
            with db.get_cursor() as cursor:
                cursor.execute("SELECT * FROM tasks")
                results = cursor.fetchall()
        """
        connection = None
        cursor = None
        try:
            connection = self.get_connection()
            cursor = connection.cursor()
            yield cursor
            connection.commit()
        except Exception as e:
            if connection:
                connection.rollback()
            raise e
        finally:
            if cursor:
                cursor.close()
            if connection:
                connection.close()


# Global database instance
db = Database()