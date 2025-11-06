-- Database Schema for To-Do Application
-- Database: SE101_Team_02
-- This schema defines the tasks table for the To-Do App

-- Drop table if exists (for fresh setup)
DROP TABLE IF EXISTS tasks;

-- Create tasks table
CREATE TABLE tasks (
    task_id INT AUTO_INCREMENT PRIMARY KEY,
    userid VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    due_date DATE NOT NULL,
    status ENUM('pending', 'completed') DEFAULT 'pending',
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_userid (userid),
    INDEX idx_due_date (due_date),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample data for testing (optional - can be removed for production)
-- Note: The userid should match the database user logged in
-- For now, using 'w259yang' as the test user
INSERT INTO tasks (userid, description, due_date, status, priority) VALUES
('w259yang', 'Complete SE101 Lab 5', '2025-10-08', 'pending', 'high'),
('w259yang', 'Review merge requests', '2025-10-07', 'pending', 'medium'),
('w259yang', 'Write test cases', '2025-10-09', 'pending', 'high');