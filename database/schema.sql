CREATE DATABASE IF NOT EXISTS task_management;
USE task_management;
CREATE TABLE IF NOT EXISTS tasks (
    taskID INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    deadline DATE,
    status ENUM('Pending', 'InProgress', 'Completed') DEFAULT 'Pending',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    Updated DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
INSERT INTO tasks (title, description, deadline, status) VALUES
('Complete Project', 'Finish the task management application', '2024-12-31', 'InProgress'),
('Learn React', 'Study React hooks and components', '2024-12-15', 'Pending'),
('Setup Database', 'Configure MySQL database', '2024-12-10', 'Completed');

