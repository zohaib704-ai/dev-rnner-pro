-- MySQL Database Schema for CodeCompiler

-- Create database
CREATE DATABASE IF NOT EXISTS code_compiler;
USE code_compiler;

-- Users table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    avatar_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- User settings table
CREATE TABLE user_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    theme VARCHAR(20) DEFAULT 'dark',
    font_size INT DEFAULT 14,
    enable_ai BOOLEAN DEFAULT TRUE,
    auto_save BOOLEAN DEFAULT TRUE,
    language VARCHAR(20) DEFAULT 'javascript',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_settings (user_id)
);

-- Conversion history table
CREATE TABLE conversion_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    source_language VARCHAR(20) NOT NULL,
    target_language VARCHAR(20) NOT NULL,
    source_code LONGTEXT NOT NULL,
    converted_code LONGTEXT NOT NULL,
    ai_used BOOLEAN DEFAULT FALSE,
    execution_time_ms INT,
    status VARCHAR(20) DEFAULT 'success',
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_created (user_id, created_at),
    INDEX idx_languages (source_language, target_language)
);

-- Saved snippets table
CREATE TABLE saved_snippets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    code LONGTEXT NOT NULL,
    language VARCHAR(20) NOT NULL,
    tags VARCHAR(255),
    is_public BOOLEAN DEFAULT FALSE,
    is_favorite BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_language (user_id, language),
    INDEX idx_user_created (user_id, created_at)
);

-- AI usage statistics
CREATE TABLE ai_usage (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    endpoint VARCHAR(50) NOT NULL,
    tokens_used INT DEFAULT 0,
    cost DECIMAL(10, 4) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_endpoint (user_id, endpoint)
);

-- User activity log
CREATE TABLE user_activity (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    activity_type VARCHAR(50) NOT NULL,
    description TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_activity (user_id, activity_type, created_at)
);

-- Insert sample data
INSERT INTO users (username, email, password_hash, full_name, is_admin) 
VALUES 
    ('admin', 'admin@compiler.com', '$2b$10$YourHashedPasswordHere', 'System Administrator', TRUE),
    ('demo', 'demo@compiler.com', '$2b$10$DemoHashedPasswordHere', 'Demo User', FALSE);

INSERT INTO user_settings (user_id, theme, font_size, enable_ai) 
VALUES 
    (1, 'dark', 14, TRUE),
    (2, 'light', 12, TRUE);

-- Create views for common queries
CREATE VIEW user_statistics AS
SELECT 
    u.id,
    u.username,
    u.email,
    COUNT(DISTINCT ch.id) as total_conversions,
    COUNT(DISTINCT ss.id) as total_snippets,
    COUNT(DISTINCT ai.id) as total_ai_uses,
    MAX(ch.created_at) as last_conversion,
    MAX(ss.created_at) as last_snippet
FROM users u
LEFT JOIN conversion_history ch ON u.id = ch.user_id
LEFT JOIN saved_snippets ss ON u.id = ss.user_id
LEFT JOIN ai_usage ai ON u.id = ai.user_id
GROUP BY u.id, u.username, u.email;

-- Create stored procedure for cleaning old data
DELIMITER //
CREATE PROCEDURE clean_old_data(IN days_old INT)
BEGIN
    -- Delete conversion history older than specified days
    DELETE FROM conversion_history 
    WHERE created_at < DATE_SUB(NOW(), INTERVAL days_old DAY);
    
    -- Delete AI usage data older than specified days
    DELETE FROM ai_usage 
    WHERE created_at < DATE_SUB(NOW(), INTERVAL days_old DAY);
    
    -- Delete user activity older than specified days
    DELETE FROM user_activity 
    WHERE created_at < DATE_SUB(NOW(), INTERVAL days_old DAY);
END//
DELIMITER ;