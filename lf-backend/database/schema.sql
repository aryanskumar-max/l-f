CREATE DATABASE IF NOT EXISTS lost_found_db;
USE lost_found_db;

CREATE TABLE IF NOT EXISTS reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    report_type ENUM('lost', 'found') NOT NULL,
    item_name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    location VARCHAR(255) NOT NULL,
    item_date DATE NOT NULL,
    status ENUM('active', 'resolved') NOT NULL DEFAULT 'active',
    owner_token_hash CHAR(64) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_reports_status_created (status, created_at),
    INDEX idx_reports_owner (owner_token_hash)
);

-- If you already created the reports table using the earlier tutorial,
-- run this migration ONCE instead of recreating the table:
-- ALTER TABLE reports ADD COLUMN owner_token_hash CHAR(64) NULL;
-- CREATE INDEX idx_reports_owner ON reports (owner_token_hash);
