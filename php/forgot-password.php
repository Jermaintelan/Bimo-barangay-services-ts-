<?php
header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/send-request-email.php';

// Ensure password_resets table exists
try {
    $conn->query("
        CREATE TABLE IF NOT EXISTS `password_resets` (
            `id` INT(11) NOT NULL AUTO_INCREMENT,
            `email` VARCHAR(150) NOT NULL,
            `reset_code` VARCHAR(6) NOT NULL,
            `expires_at` DATETIME NOT NULL,
            `is_used` TINYINT(1) DEFAULT 0,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            KEY `idx_email` (`email`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");
} catch (Exception $e) {
    // Ignore setup error
}

$action = trim($_POST['action'] ?? '');

// STEP 1: REQUEST FORGOT PASSWORD CODE
if ($action === 'request_reset_code') {
    $email = trim($_POST['email'] ?? '');

    if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode([
            'success' => false,
            'message' => 'Please enter a valid email address.'
        ]);
        exit;
    }

    // Verify user exists in users table
    $stmt = $conn->prepare("SELECT id, first_name, last_name FROM users WHERE email = ? LIMIT 1");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $res = $stmt->get_result();

    if (!$res || $res->num_rows === 0) {
        echo json_encode([
            'success' => false,
            'message' => 'No registered resident account was found associated with the provided email address. Please check your spelling or register for a new account.'
        ]);
        exit;
    }

    $user = $res->fetch_assoc();
    $recipientName = trim(($user['first_name'] ?? '') . ' ' . ($user['last_name'] ?? ''));
    if (empty($recipientName)) $recipientName = 'Resident';

    // Generate 6-digit OTP code
    $otpCode = (string)mt_rand(100000, 999999);

    // Save to password_resets table (expires in 15 minutes)
    $saveStmt = $conn->prepare("
        INSERT INTO password_resets (email, reset_code, expires_at) 
        VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE))
    ");
    $saveStmt->bind_param("ss", $email, $otpCode);

    if ($saveStmt->execute()) {
        // Send email via PHPMailer
        $emailSent = sendPasswordResetOTPEmail($email, $recipientName, $otpCode);

        if ($emailSent) {
            echo json_encode([
                'success' => true,
                'message' => 'A 6-digit password reset verification code has been sent to your registered Gmail address (' . htmlspecialchars($email) . ').',
                'email' => $email
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Unable to send the verification code via email at this time. Please check your network connection and try again.'
            ]);
        }
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'A system error occurred while generating your reset code. Please try again.'
        ]);
    }
    exit;
}

// STEP 2: VERIFY CODE & RESET PASSWORD
if ($action === 'reset_password_with_code') {
    $email       = trim($_POST['email'] ?? '');
    $code        = trim($_POST['code'] ?? '');
    $newPassword = trim($_POST['new_password'] ?? '');
    $confirmPass = trim($_POST['confirm_password'] ?? '');

    if (empty($email) || empty($code) || empty($newPassword)) {
        echo json_encode([
            'success' => false,
            'message' => 'Please provide your email, verification code, and new password.'
        ]);
        exit;
    }

    if ($newPassword !== $confirmPass) {
        echo json_encode([
            'success' => false,
            'message' => 'New password and confirmation password do not match. Please re-enter your new password.'
        ]);
        exit;
    }

    if (strlen($newPassword) < 8) {
        echo json_encode([
            'success' => false,
            'message' => 'Your new password must be at least 8 characters long and contain uppercase, lowercase, and numeric characters.'
        ]);
        exit;
    }

    // Verify reset code
    $codeStmt = $conn->prepare("
        SELECT id FROM password_resets 
        WHERE email = ? AND reset_code = ? AND expires_at > NOW() AND is_used = 0
        ORDER BY id DESC LIMIT 1
    ");
    $codeStmt->bind_param("ss", $email, $code);
    $codeStmt->execute();
    $codeRes = $codeStmt->get_result();

    if (!$codeRes || $codeRes->num_rows === 0) {
        // Check if code exists but is expired
        $checkExpired = $conn->prepare("SELECT id FROM password_resets WHERE email = ? AND reset_code = ? LIMIT 1");
        $checkExpired->bind_param("ss", $email, $code);
        $checkExpired->execute();
        $expiredRes = $checkExpired->get_result();

        if ($expiredRes && $expiredRes->num_rows > 0) {
            echo json_encode([
                'success' => false,
                'message' => 'The verification code has expired for security purposes. Please request a new verification code.'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Verification code does not match. Please double-check the 6-digit code sent to your email and try again.'
            ]);
        }
        exit;
    }

    $resetRow = $codeRes->fetch_assoc();

    // Mark code as used
    $conn->query("UPDATE password_resets SET is_used = 1 WHERE id = " . $resetRow['id']);

    // Hash new password and update user account
    $hashedPass = password_hash($newPassword, PASSWORD_BCRYPT);
    $updateStmt = $conn->prepare("UPDATE users SET password = ? WHERE email = ?");
    $updateStmt->bind_param("ss", $hashedPass, $email);

    if ($updateStmt->execute()) {
        echo json_encode([
            'success' => true,
            'message' => 'Your account password has been successfully updated! You may now log in using your new password.'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Failed to update account password. Please try again later.'
        ]);
    }
    exit;
}

echo json_encode(['success' => false, 'message' => 'Invalid password reset request.']);
$conn->close();
exit;
?>

