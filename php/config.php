<?php
// Gmail SMTP configuration for all transactional emails.
define('BARANGAY_GMAIL_ACCOUNT', 'jermaintelan12@gmail.com');
define('BARANGAY_GMAIL_APP_PASSWORD', 'qezw wzyd cgbs pfpx');

// XAMPP Database Configuration
$db_host = 'localhost';
$db_user = 'root';
$db_password = '';
$db_name = 'barangay_services';

// Create connection
$conn = new mysqli($db_host, $db_user, $db_password, $db_name);

// Check connection
if ($conn->connect_error) {
    http_response_code(500);
    die(json_encode(['success' => false, 'message' => 'Database connection failed: ' . $conn->connect_error]));
}

// Set charset to utf8mb4
$conn->set_charset("utf8mb4");

function ensureUploadedFilesTable($conn) {
    try {
        $conn->query("
            CREATE TABLE IF NOT EXISTS `uploaded_files` (
                `id` INT(11) NOT NULL AUTO_INCREMENT,
                `user_id` INT(11) NOT NULL,
                `file_type` VARCHAR(50) NOT NULL,
                `stored_path` VARCHAR(255) NOT NULL,
                `original_name` VARCHAR(255) NULL,
                `mime_type` VARCHAR(100) NULL,
                `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                PRIMARY KEY (`id`),
                UNIQUE KEY `uniq_user_file_type` (`user_id`, `file_type`),
                KEY `idx_user_id` (`user_id`),
                KEY `idx_file_type` (`file_type`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        ");

        foreach (['profile_pic', 'valid_id_front', 'valid_id_back'] as $column) {
            $check = $conn->query("SHOW COLUMNS FROM users LIKE '$column'");
            if ($check && $check->num_rows === 0) {
                $conn->query("ALTER TABLE users ADD COLUMN `$column` VARCHAR(255) NULL DEFAULT NULL");
            }
        }
    } catch (Exception $e) {
        error_log('Uploaded files schema check failed: ' . $e->getMessage());
    }
}

function ensureIdentityVerificationTables($conn) {
    try {
        $conn->query("
            CREATE TABLE IF NOT EXISTS `identity_verification_sessions` (
                `id` INT(11) NOT NULL AUTO_INCREMENT,
                `user_id` INT(11) NOT NULL,
                `verification_session_id` VARCHAR(128) NOT NULL,
                `status` VARCHAR(30) NOT NULL DEFAULT 'pending',
                `camera_orientation` VARCHAR(20) NOT NULL DEFAULT 'normal',
                `request_context` VARCHAR(30) NOT NULL DEFAULT 'general',
                `id_document_path` VARCHAR(255) NULL,
                `id_verification_status` VARCHAR(30) NOT NULL DEFAULT 'pending',
                `id_verification_reason` TEXT NULL,
                `liveness_status` VARCHAR(30) NOT NULL DEFAULT 'pending',
                `face_match_status` VARCHAR(30) NOT NULL DEFAULT 'pending',
                `face_match_score` TINYINT UNSIGNED NULL,
                `verification_method` VARCHAR(30) NOT NULL DEFAULT 'client_legacy',
                `overall_status` VARCHAR(30) NOT NULL DEFAULT 'pending',
                `verification_reason` TEXT NULL,
                `attempt_count` INT NOT NULL DEFAULT 0,
                `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                `expires_at` DATETIME NULL,
                `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                PRIMARY KEY (`id`),
                UNIQUE KEY `uniq_session_id` (`verification_session_id`),
                KEY `idx_user_id` (`user_id`),
                KEY `idx_status` (`status`),
                KEY `idx_expires_at` (`expires_at`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        ");

        foreach ([
            'request_context' => "VARCHAR(30) NOT NULL DEFAULT 'general'",
            'face_match_score' => 'TINYINT UNSIGNED NULL',
            'verification_method' => "VARCHAR(30) NOT NULL DEFAULT 'client_legacy'"
        ] as $column => $definition) {
            $check = $conn->query("SHOW COLUMNS FROM identity_verification_sessions LIKE '$column'");
            if ($check && $check->num_rows === 0) {
                $conn->query("ALTER TABLE identity_verification_sessions ADD COLUMN `$column` $definition");
            }
        }

        $conn->query("
            CREATE TABLE IF NOT EXISTS `identity_verifications` (
                `id` INT(11) NOT NULL AUTO_INCREMENT,
                `user_id` INT(11) NOT NULL,
                `verification_session_id` VARCHAR(128) NOT NULL,
                `id_verification_status` VARCHAR(30) NOT NULL DEFAULT 'pending',
                `liveness_status` VARCHAR(30) NOT NULL DEFAULT 'pending',
                `face_match_status` VARCHAR(30) NOT NULL DEFAULT 'pending',
                `overall_status` VARCHAR(30) NOT NULL DEFAULT 'pending',
                `verification_reason` TEXT NULL,
                `attempt_count` INT NOT NULL DEFAULT 0,
                `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                `verified_at` DATETIME NULL,
                PRIMARY KEY (`id`),
                UNIQUE KEY `uniq_verification_session` (`verification_session_id`),
                KEY `idx_user_id` (`user_id`),
                KEY `idx_overall_status` (`overall_status`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        ");

        $conn->query("
            CREATE TABLE IF NOT EXISTS `identity_verification_events` (
                `id` INT(11) NOT NULL AUTO_INCREMENT,
                `user_id` INT(11) NOT NULL,
                `verification_session_id` VARCHAR(128) NOT NULL,
                `action` VARCHAR(80) NOT NULL,
                `result` VARCHAR(30) NOT NULL DEFAULT 'pending',
                `details` TEXT NULL,
                `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (`id`),
                KEY `idx_user_id` (`user_id`),
                KEY `idx_session_id` (`verification_session_id`),
                KEY `idx_action` (`action`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        ");

        foreach (['identity_verification_status', 'identity_verified_at'] as $column) {
            $check = $conn->query("SHOW COLUMNS FROM users LIKE '$column'");
            if ($check && $check->num_rows === 0) {
                $columnType = $column === 'identity_verification_status' ? "VARCHAR(30) NULL DEFAULT 'pending'" : "DATETIME NULL";
                $conn->query("ALTER TABLE users ADD COLUMN `$column` $columnType");
            }
        }
    } catch (Exception $e) {
        error_log('Identity verification schema check failed: ' . $e->getMessage());
    }
}

ensureUploadedFilesTable($conn);
ensureIdentityVerificationTables($conn);

// Each device keeps its own cookie, and separate portals do not overwrite one another.
if (session_status() === PHP_SESSION_NONE) {
    if (session_name() === 'PHPSESSID') {
        session_name('SMART_BARANGAY_RESIDENT');
    }
    session_set_cookie_params([
        'lifetime' => 60 * 60 * 24 * 30,
        'path' => '/',
        'secure' => false,
        'httponly' => true,
        'samesite' => 'Lax'
    ]);
    session_start();
}
?>