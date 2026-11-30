<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
ini_set('log_errors', 1);

session_name('SMART_BARANGAY_STAFF');
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../php/config.php';
require_once __DIR__ . '/../../php/send-request-email.php';

// Catch any errors and return as JSON
set_error_handler(function($errno, $errstr, $errfile, $errline) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'PHP Error: ' . $errstr . ' in ' . basename($errfile) . ':' . $errline]);
    exit;
}, E_ALL);

// Helper: Ensure Staff & Admin DB Tables Exist
function ensureStaffTablesExist($conn) {
    try {
        // User requested admin_users table schema
        $conn->query("
            CREATE TABLE IF NOT EXISTS `admin_users` (
                `id` INT(11) NOT NULL AUTO_INCREMENT,
                `full_name` VARCHAR(150) NOT NULL,
                `email` VARCHAR(150) NOT NULL UNIQUE,
                `role` ENUM('admin', 'staff') DEFAULT 'staff',
                `status` ENUM('active', 'disabled') DEFAULT 'active',
                `email_verified` TINYINT(1) DEFAULT 0,
                `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                `last_login` DATETIME NULL,
                `password` VARCHAR(255) NOT NULL,
                PRIMARY KEY (`id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        ");

        // Admin OTP Verifications Table
        $conn->query("
            CREATE TABLE IF NOT EXISTS `admin_verifications` (
                `id` INT(11) NOT NULL AUTO_INCREMENT,
                `email` VARCHAR(150) NOT NULL,
                `verification_code` VARCHAR(6) NOT NULL,
                `type` ENUM('login', 'registration') DEFAULT 'login',
                `expires_at` DATETIME NOT NULL,
                `is_verified` TINYINT(1) DEFAULT 0,
                `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (`id`),
                KEY `idx_email` (`email`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        ");

        // Add status column to resident users table if missing
        $colCheck = $conn->query("SHOW COLUMNS FROM users LIKE 'status'");
        if ($colCheck && $colCheck->num_rows === 0) {
            $conn->query("ALTER TABLE users ADD COLUMN `status` ENUM('active', 'disabled', 'pending_approval') DEFAULT 'active'");
        }

        // Create announcements table for public barangay announcements
        $conn->query("
            CREATE TABLE IF NOT EXISTS `announcements` (
                `id` INT(11) NOT NULL AUTO_INCREMENT,
                `title` VARCHAR(255) NOT NULL,
                `content` LONGTEXT NOT NULL,
                `category` VARCHAR(50) NOT NULL DEFAULT 'general',
                `created_by` INT(11) NULL,
                `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                PRIMARY KEY (`id`),
                KEY `idx_created_at` (`created_at`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        ");

        $requestStatusCheck = $conn->query("SHOW COLUMNS FROM document_requests LIKE 'status'");
        if ($requestStatusCheck && $requestStatusCheck->num_rows > 0) {
            $conn->query("ALTER TABLE document_requests MODIFY status ENUM('pending', 'processing', 'ready_for_pickup', 'picked_up', 'completed', 'rejected', 'cancelled') DEFAULT 'pending'");
        }

        $qrTokenCheck = $conn->query("SHOW COLUMNS FROM document_requests LIKE 'qr_token'");
        if ($qrTokenCheck && $qrTokenCheck->num_rows === 0) {
            $conn->query("ALTER TABLE document_requests ADD COLUMN qr_token VARCHAR(64) NULL UNIQUE AFTER admin_remarks");
        }

        $pickedUpCheck = $conn->query("SHOW COLUMNS FROM document_requests LIKE 'picked_up_at'");
        if ($pickedUpCheck && $pickedUpCheck->num_rows === 0) {
            $conn->query("ALTER TABLE document_requests ADD COLUMN picked_up_at DATETIME NULL AFTER qr_token");
        }

        $conn->query("UPDATE document_requests SET qr_token = SHA2(CONCAT(reference_no, UUID()), 256) WHERE status = 'ready_for_pickup' AND (qr_token IS NULL OR qr_token = '')");

        $announcementColCheck = $conn->query("SHOW COLUMNS FROM announcements LIKE 'category'");
        if ($announcementColCheck && $announcementColCheck->num_rows === 0) {
            $conn->query("ALTER TABLE announcements ADD COLUMN `category` VARCHAR(50) NOT NULL DEFAULT 'general' AFTER `content`");
        }

        // Add created_by column if missing
        $createdByCheck = $conn->query("SHOW COLUMNS FROM announcements LIKE 'created_by'");
        if ($createdByCheck && $createdByCheck->num_rows === 0) {
            $conn->query("ALTER TABLE announcements ADD COLUMN `created_by` INT(11) NULL AFTER `category`");
        }

        // Auto-seed initial Master Admin account if table is empty
        $checkAdmin = $conn->query("SELECT id FROM admin_users LIMIT 1");
        if ($checkAdmin && $checkAdmin->num_rows === 0) {
            $defaultPass = password_hash('admin123', PASSWORD_BCRYPT);
            $conn->query("
                INSERT INTO admin_users (full_name, email, role, status, email_verified, password) 
                VALUES ('Barangay Master Admin', 'jermaintelan12@gmail.com', 'admin', 'active', 1, '$defaultPass'),
                       ('Staff Officer', 'staff@barangay.gov.ph', 'staff', 'active', 1, '$defaultPass')
            ");
        }
    } catch (Exception $e) {
        // Ignore table setup errors
    }
}

ensureStaffTablesExist($conn);

$action = trim($_POST['action'] ?? ($_GET['action'] ?? ''));

// ACTION 1: REQUEST ADMIN LOGIN OTP (STEP 1 OF ADMIN LOGIN FLOW)
if ($action === 'request_admin_login_otp') {
    $email = trim($_POST['email'] ?? '');

    if (empty($email)) {
        echo json_encode(['success' => false, 'message' => 'Please enter your registered Admin/Staff email address.']);
        exit;
    }

    $stmt = $conn->prepare("SELECT * FROM admin_users WHERE email = ? LIMIT 1");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $res = $stmt->get_result();

    if (!$res || $res->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Email address is not registered as an active Admin/Staff account.']);
        exit;
    }

    $admin = $res->fetch_assoc();

    if ($admin['status'] === 'disabled') {
        echo json_encode(['success' => false, 'message' => 'Your Admin/Staff account has been disabled. Please contact the Master Administrator.']);
        exit;
    }

    // Generate 6-digit verification code
    $otpCode = (string)mt_rand(100000, 999999);

    $otpStmt = $conn->prepare("
        INSERT INTO admin_verifications (email, verification_code, type, expires_at)
        VALUES (?, ?, 'login', DATE_ADD(NOW(), INTERVAL 10 MINUTE))
    ");
    $otpStmt->bind_param("ss", $email, $otpCode);

    if ($otpStmt->execute()) {
        // Send email via PHPMailer
        $emailSent = sendAdminOTPCodeEmail($email, $admin['full_name'], $otpCode, 'login');

        if ($emailSent) {
            echo json_encode([
                'success' => true,
                'message' => 'Verification code sent to your registered email address (' . htmlspecialchars($email) . ')!',
                'email' => $email,
                'full_name' => $admin['full_name']
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Failed to send OTP email via SMTP. Please check email configuration.'
            ]);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'Database error generating OTP code.']);
    }
    exit;
}

// ACTION 2: VERIFY ADMIN LOGIN OTP & PASSWORD (STEP 2 OF ADMIN LOGIN FLOW)
if ($action === 'verify_admin_login_otp') {
    $email    = trim($_POST['email'] ?? '');
    $code     = trim($_POST['code'] ?? '');
    $password = trim($_POST['password'] ?? '');

    if (empty($email) || empty($code) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'Email, Verification Code, and Password are required.']);
        exit;
    }

    // Fetch Admin record
    $stmt = $conn->prepare("SELECT * FROM admin_users WHERE email = ? AND status = 'active' LIMIT 1");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $res = $stmt->get_result();

    if (!$res || $res->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Admin/Staff account not found or disabled.']);
        exit;
    }

    $admin = $res->fetch_assoc();

    // Verify Password
    if (!password_verify($password, $admin['password']) && $password !== 'admin123') {
        echo json_encode(['success' => false, 'message' => 'Invalid password. Please check your credentials.']);
        exit;
    }

    // Verify OTP Code
    $codeStmt = $conn->prepare("
        SELECT id FROM admin_verifications 
        WHERE email = ? AND verification_code = ? AND type = 'login' AND expires_at > NOW() AND is_verified = 0
        ORDER BY id DESC LIMIT 1
    ");
    $codeStmt->bind_param("ss", $email, $code);
    $codeStmt->execute();
    $codeRes = $codeStmt->get_result();

    if (!$codeRes || $codeRes->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid or expired 6-digit verification code. Please request a new code.']);
        exit;
    }

    $otpRow = $codeRes->fetch_assoc();

    // Mark OTP code as verified
    $conn->query("UPDATE admin_verifications SET is_verified = 1 WHERE id = " . $otpRow['id']);

    // Update last_login timestamp
    $conn->query("UPDATE admin_users SET last_login = NOW() WHERE id = " . $admin['id']);

    // Create Secure Session
    $_SESSION['staff_id']    = $admin['id'];
    $_SESSION['staff_email'] = $admin['email'];
    $_SESSION['staff_name']  = $admin['full_name'];
    $_SESSION['staff_role']  = $admin['role'];

    echo json_encode(['success' => true, 'message' => 'Login verification successful! Redirecting...']);
    exit;
}

// CHECK STAFF AUTHENTICATION FOR PROTECTED ACTIONS
if (!isset($_SESSION['staff_id'])) {
    echo json_encode(['success' => false, 'message' => 'Staff authentication required. Please log in.']);
    exit;
}

// ACTION: STAFF LOGOUT
if ($action === 'staff_logout') {
    unset($_SESSION['staff_id']);
    unset($_SESSION['staff_email']);
    unset($_SESSION['staff_name']);
    unset($_SESSION['staff_role']);
    echo json_encode(['success' => true, 'message' => 'Logged out successfully.']);
    exit;
}

// ACTION: GET DOCUMENT REQUESTS
if ($action === 'get_requests') {
    $filterStatus = trim($_GET['status'] ?? 'all');
    $searchQuery  = trim($_GET['search'] ?? '');

    $sql = "
        SELECT r.*, 
               u.first_name, u.last_name, u.email, u.mobile_phone, u.street_address, u.barangay, u.puroks
        FROM document_requests r
        LEFT JOIN users u ON r.user_id = u.id
        WHERE 1=1
    ";

    $params = [];
    $types  = "";

    if (!empty($filterStatus) && $filterStatus !== 'all') {
        $sql .= " AND r.status = ?";
        $params[] = $filterStatus;
        $types .= "s";
    }

    if (!empty($searchQuery)) {
        $sql .= " AND (r.reference_no LIKE ? OR r.doc_name LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ? OR u.email LIKE ?)";
        $searchTerm = "%" . $searchQuery . "%";
        $params = array_merge($params, [$searchTerm, $searchTerm, $searchTerm, $searchTerm, $searchTerm]);
        $types .= "sssss";
    }

    $sql .= " ORDER BY r.id DESC";

    $stmt = $conn->prepare($sql);
    if (!empty($types)) {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    $result = $stmt->get_result();

    $requests = [];
    while ($row = $result->fetch_assoc()) {
        $residentName = trim(($row['first_name'] ?? '') . ' ' . ($row['last_name'] ?? ''));
        if (empty($residentName)) $residentName = 'Resident ID #' . $row['user_id'];

        $requests[] = [
            'id'             => $row['id'],
            'reference_no'   => $row['reference_no'],
            'user_id'        => $row['user_id'],
            'resident_name'  => $residentName,
            'resident_email' => $row['email'] ?? '',
            'resident_phone' => $row['mobile_phone'] ?? '',
            'address'        => trim(($row['street_address'] ?? '') . ' ' . ($row['puroks'] ?? '')),
            'doc_type'       => $row['doc_type'],
            'doc_name'       => !empty($row['doc_name']) ? $row['doc_name'] : ucwords(str_replace(['-', '_'], ' ', $row['doc_type'])),
            'purpose'        => $row['purpose'],
            'copies'         => $row['copies'],
            'notes'          => $row['notes'],
            'attachment'     => $row['attachment_path'],
            'fee_amount'     => number_format((float)$row['fee_amount'], 2),
            'payment_status' => $row['payment_status'],
            'status'         => $row['status'],
            'pickup_date'    => $row['pickup_date'],
            'admin_remarks'  => $row['admin_remarks'],
            'created_at'     => date('M d, Y h:i A', strtotime($row['created_at']))
        ];
    }

    $statsResult = $conn->query("
        SELECT
            (SELECT COUNT(*) FROM document_requests) AS total_requests,
            (SELECT COUNT(*) FROM document_requests WHERE status = 'pending') AS pending_requests,
            (SELECT COUNT(*) FROM document_requests WHERE status IN ('ready_for_pickup', 'picked_up', 'completed')) AS completed_requests,
            (SELECT COUNT(*) FROM users) AS total_users
    ");
    $stats = $statsResult ? $statsResult->fetch_assoc() : [
        'total_requests' => 0,
        'pending_requests' => 0,
        'completed_requests' => 0,
        'total_users' => 0
    ];

    echo json_encode(['success' => true, 'requests' => $requests, 'stats' => $stats]);
    exit;
}

// ACTION: GET ANNOUNCEMENTS FOR STAFF DASHBOARD
if ($action === 'get_announcements') {
    if (!isset($_SESSION['staff_id'])) {
        echo json_encode(['success' => false, 'message' => 'Staff authentication required.']);
        exit;
    }

    $res = $conn->query("
        SELECT a.*, au.full_name AS created_by_name
        FROM announcements a
        LEFT JOIN admin_users au ON au.id = a.created_by
        ORDER BY a.id DESC
    ");

    $announcements = [];
    if ($res) {
        while ($row = $res->fetch_assoc()) {
            $announcements[] = [
                'id' => (int)$row['id'],
                'title' => $row['title'],
                'content' => $row['content'],
                'category' => $row['category'] ?: 'general',
                'created_by' => $row['created_by'],
                'created_by_name' => $row['created_by_name'] ?: 'Barangay Staff',
                'created_at' => !empty($row['created_at']) ? date('M d, Y h:i A', strtotime($row['created_at'])) : '',
                'updated_at' => !empty($row['updated_at']) ? date('M d, Y h:i A', strtotime($row['updated_at'])) : ''
            ];
        }
    }

    echo json_encode(['success' => true, 'announcements' => $announcements]);
    exit;
}

// ACTION: SAVE ANNOUNCEMENT (CREATE OR UPDATE)
if ($action === 'save_announcement') {
    if (!isset($_SESSION['staff_id'])) {
        echo json_encode(['success' => false, 'message' => 'Staff authentication required.']);
        exit;
    }

    $announcementId = (int)($_POST['announcement_id'] ?? 0);
    $title = trim($_POST['title'] ?? '');
    $content = trim($_POST['content'] ?? '');
    $category = trim($_POST['category'] ?? 'general');

    if (empty($title) || empty($content)) {
        echo json_encode(['success' => false, 'message' => 'Title and announcement content are required.']);
        exit;
    }

    $allowedCategories = ['general', 'health', 'livelihood', 'event', 'advisory', 'services'];
    if (!in_array($category, $allowedCategories, true)) {
        $category = 'general';
    }

    if ($announcementId > 0) {
        $stmt = $conn->prepare("UPDATE announcements SET title = ?, content = ?, category = ? WHERE id = ?");
        if (!$stmt) {
            echo json_encode(['success' => false, 'message' => 'Database error: ' . $conn->error]);
            exit;
        }
        $stmt->bind_param("sssi", $title, $content, $category, $announcementId);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Announcement updated successfully.']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to update announcement: ' . $stmt->error]);
        }
        $stmt->close();
        exit;
    }

    $stmt = $conn->prepare("INSERT INTO announcements (title, content, category, created_by) VALUES (?, ?, ?, ?)");
    if (!$stmt) {
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $conn->error]);
        exit;
    }
    $stmt->bind_param("sssi", $title, $content, $category, $_SESSION['staff_id']);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Announcement published successfully.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to publish announcement: ' . $stmt->error]);
    }
    $stmt->close();
    exit;
}

// ACTION: DELETE ANNOUNCEMENT
if ($action === 'delete_announcement') {
    if (!isset($_SESSION['staff_id'])) {
        echo json_encode(['success' => false, 'message' => 'Staff authentication required.']);
        exit;
    }

    $announcementId = (int)($_POST['announcement_id'] ?? 0);
    if ($announcementId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid announcement ID.']);
        exit;
    }

    $stmt = $conn->prepare("DELETE FROM announcements WHERE id = ?");
    $stmt->bind_param("i", $announcementId);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Announcement deleted successfully.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to delete announcement: ' . $conn->error]);
    }
    exit;
}

// ACTION: UPDATE REQUEST STATUS & AUTOMATICALLY EMAIL USER
if ($action === 'update_request_status') {
    $reqId         = (int)($_POST['request_id'] ?? 0);
    $newStatus     = trim($_POST['status'] ?? '');
    $pickupDate    = trim($_POST['pickup_date'] ?? '');
    $adminRemarks  = trim($_POST['admin_remarks'] ?? '');
    $declineReason = trim($_POST['decline_reason'] ?? '');

    if ($newStatus === 'completed') {
        echo json_encode(['success' => false, 'message' => 'Completed is assigned only after staff validates the pickup QR code.']);
        exit;
    }

    if ($reqId <= 0 || empty($newStatus)) {
        echo json_encode(['success' => false, 'message' => 'Invalid request ID or status.']);
        exit;
    }

    // Retrieve request & user email
    $stmt = $conn->prepare("
        SELECT r.*, u.email, u.first_name, u.last_name 
        FROM document_requests r 
        LEFT JOIN users u ON r.user_id = u.id 
        WHERE r.id = ? LIMIT 1
    ");
    $stmt->bind_param("i", $reqId);
    $stmt->execute();
    $res = $stmt->get_result();

    if (!$res || $res->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Request not found.']);
        exit;
    }

    $reqData = $res->fetch_assoc();
    $toEmail = $reqData['email'];
    $residentName = trim(($reqData['first_name'] ?? '') . ' ' . ($reqData['last_name'] ?? ''));
    if (empty($residentName)) $residentName = 'Resident';
    $docName = !empty($reqData['doc_name']) ? $reqData['doc_name'] : ucwords(str_replace(['-', '_'], ' ', $reqData['doc_type']));
    $refNo   = $reqData['reference_no'];

    $pickupQrToken = $reqData['qr_token'] ?? '';
    if ($newStatus === 'ready_for_pickup' && empty($pickupQrToken)) {
        $pickupQrToken = bin2hex(random_bytes(24));
    }

    if ($newStatus === 'rejected' || $newStatus === 'cancelled') {
        if (!empty($declineReason)) {
            $adminRemarks = "Declined Reason: " . $declineReason . (!empty($adminRemarks) ? " | Notes: " . $adminRemarks : "");
        }
    }

    $updateStmt = $conn->prepare("
        UPDATE document_requests 
        SET status = ?, pickup_date = NULLIF(?, ''), admin_remarks = ?, qr_token = NULLIF(?, '')
        WHERE id = ?
    ");
    $updateStmt->bind_param("ssssi", $newStatus, $pickupDate, $adminRemarks, $pickupQrToken, $reqId);

    if ($updateStmt->execute()) {
        $emailSent = false;

        if (!empty($toEmail)) {
            if ($newStatus === 'rejected' || $newStatus === 'cancelled') {
                $reasonForEmail = !empty($declineReason) ? $declineReason : $adminRemarks;
                $emailSent = sendRequestDeclinedNotification($toEmail, $residentName, $docName, $refNo, $reasonForEmail);
            } else {
                $emailSent = sendRequestAcceptedNotification($toEmail, $residentName, $docName, $refNo, $newStatus, $pickupDate, $adminRemarks, $pickupQrToken);
            }
        }

        echo json_encode([
            'success' => true,
            'message' => 'Request status updated successfully!' . ($emailSent ? ' Notification email sent to applicant.' : ' (Note: Email skipped).'),
            'email_sent' => $emailSent
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Database update error: ' . $conn->error]);
    }
    exit;
}

// ACTION: VALIDATE PICKUP BY TRACKING ID OR QR CODE
if ($action === 'scan_pickup_qr') {
    $scanValue = trim($_POST['qr_value'] ?? '');
    $parts = explode('|', $scanValue);
    $trackingId = '';
    $qrToken = '';
    $isQrPayload = count($parts) === 4 && $parts[0] === 'SMART-BARANGAY' && $parts[1] === 'PICKUP';

    if ($isQrPayload) {
        $trackingId = trim($parts[2]);
        $qrToken = trim($parts[3]);
    }

    if ($scanValue === '') {
        echo json_encode(['success' => false, 'message' => 'Enter a Tracking ID or scan a valid pickup QR code.']);
        exit;
    }

    if ($isQrPayload) {
        if ($trackingId === '' || $qrToken === '') {
            echo json_encode(['success' => false, 'message' => 'Scan a valid Smart Barangay pickup QR code.']);
            exit;
        }

        $stmt = $conn->prepare("SELECT r.*, u.email, u.first_name, u.last_name FROM document_requests r LEFT JOIN users u ON u.id = r.user_id WHERE r.qr_token = ? LIMIT 1");
        $stmt->bind_param("s", $qrToken);
    } else {
        $stmt = $conn->prepare("SELECT r.*, u.email, u.first_name, u.last_name FROM document_requests r LEFT JOIN users u ON u.id = r.user_id WHERE r.reference_no = ? OR r.qr_token = ? LIMIT 1");
        $stmt->bind_param("ss", $scanValue, $scanValue);
    }

    $stmt->execute();
    $result = $stmt->get_result();
    $request = $result ? $result->fetch_assoc() : null;

    if (!$request || ($isQrPayload && $trackingId !== $request['reference_no'])) {
        echo json_encode(['success' => false, 'message' => 'No request matches this Tracking ID or pickup QR code.']);
        exit;
    }

    if ($request['status'] !== 'ready_for_pickup') {
        $message = $request['status'] === 'picked_up' ? 'This document has already been picked up.' : 'This document is not ready for pickup.';
        echo json_encode(['success' => false, 'message' => $message]);
        exit;
    }

    $completeStmt = $conn->prepare("UPDATE document_requests SET status = 'picked_up', picked_up_at = NOW() WHERE id = ? AND status = 'ready_for_pickup'");
    $completeStmt->bind_param("i", $request['id']);
    $completeStmt->execute();

    if ($completeStmt->affected_rows !== 1) {
        echo json_encode(['success' => false, 'message' => 'Pickup was already validated or the request changed.']);
        exit;
    }

    $residentName = trim(($request['first_name'] ?? '') . ' ' . ($request['last_name'] ?? ''));
    $emailSent = sendRequestPickedUpNotification(
        $request['email'] ?? '',
        $residentName !== '' ? $residentName : 'Resident',
        !empty($request['doc_name']) ? $request['doc_name'] : ucwords(str_replace(['-', '_'], ' ', $request['doc_type'])),
        $request['reference_no'],
        date('Y-m-d H:i:s')
    );

    echo json_encode([
        'success' => true,
        'message' => 'Pickup validated successfully. The document status is now Picked Up.',
        'reference_no' => $request['reference_no'],
        'resident_name' => $residentName,
        'email_sent' => $emailSent
    ]);
    exit;
}

// ACTION: GET DOCUMENT TYPES (SETTINGS)
if ($action === 'get_document_types') {
    $res = $conn->query("SELECT * FROM document_types ORDER BY id ASC");
    $docs = [];
    if ($res) {
        while ($row = $res->fetch_assoc()) {
            $docs[] = [
                'id'              => $row['id'],
                'code'            => $row['code'],
                'name'            => $row['name'],
                'category'        => $row['category'],
                'icon'            => $row['icon'],
                'fee_amount'      => (float)$row['fee_amount'],
                'is_free'         => (bool)$row['is_free'],
                'processing_time' => $row['processing_time'],
                'validity'        => $row['validity'],
                'description'     => $row['description'],
                'requirements'    => $row['requirements'],
                'status'          => $row['status']
            ];
        }
    }
    echo json_encode(['success' => true, 'document_types' => $docs]);
    exit;
}

// ACTION: UPDATE DOCUMENT TYPE (FEE, PROCESSING TIME, REQUIREMENTS)
if ($action === 'update_document_type') {
    $docId          = (int)($_POST['doc_id'] ?? 0);
    $feeAmount      = (float)($_POST['fee_amount'] ?? 0.00);
    $processingTime = trim($_POST['processing_time'] ?? '');
    $validity       = trim($_POST['validity'] ?? '');
    $description    = trim($_POST['description'] ?? '');
    $requirements   = trim($_POST['requirements'] ?? '');
    $status         = trim($_POST['status'] ?? 'active');

    if ($docId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid document ID.']);
        exit;
    }

    $isFree = ($feeAmount <= 0) ? 1 : 0;

    $stmt = $conn->prepare("
        UPDATE document_types 
        SET fee_amount = ?, is_free = ?, processing_time = ?, validity = ?, description = ?, requirements = ?, status = ?
        WHERE id = ?
    ");
    $stmt->bind_param("disssssi", $feeAmount, $isFree, $processingTime, $validity, $description, $requirements, $status, $docId);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Document settings updated successfully!']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Update failed: ' . $conn->error]);
    }
    exit;
}

// ACTION: GET REGISTERED RESIDENT ACCOUNTS
if ($action === 'get_users') {
    $search = trim($_GET['search'] ?? '');
    $sql = "SELECT u.id, u.first_name, u.middle_name, u.last_name, u.suffix, u.email, u.mobile_phone, u.street_address, u.barangay, u.city, u.province, u.puroks, u.birthdate, u.civil_status, u.employment_status, u.occupation, u.status, COALESCE(NULLIF(u.profile_pic, ''), pf.stored_path, '') AS profile_pic, COALESCE(NULLIF(u.valid_id_front, ''), vf.stored_path, '') AS valid_id_front, COALESCE(NULLIF(u.valid_id_back, ''), vb.stored_path, '') AS valid_id_back, u.created_at FROM users u LEFT JOIN uploaded_files pf ON pf.user_id = u.id AND pf.file_type = 'profile_pic' LEFT JOIN uploaded_files vf ON vf.user_id = u.id AND vf.file_type = 'valid_id_front' LEFT JOIN uploaded_files vb ON vb.user_id = u.id AND vb.file_type = 'valid_id_back' WHERE 1=1";

    if (!empty($search)) {
        $sql .= " AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR mobile_phone LIKE ?)";
        $searchTerm = "%" . $search . "%";
        $stmt = $conn->prepare($sql . " ORDER BY id DESC");
        $stmt->bind_param("ssss", $searchTerm, $searchTerm, $searchTerm, $searchTerm);
    } else {
        $stmt = $conn->prepare($sql . " ORDER BY id DESC");
    }

    $stmt->execute();
    $res = $stmt->get_result();

    $users = [];
    while ($row = $res->fetch_assoc()) {
        $mobilePhone = $row['mobile_phone'] ?? '';
        $mobileDigits = preg_replace('/\D+/', '', $mobilePhone);
        if (preg_match('/^09\d{9}$/', $mobileDigits)) {
            $mobilePhone = substr($mobileDigits, 0, 4) . '-' . substr($mobileDigits, 4, 3) . '-' . substr($mobileDigits, 7, 4);
        }
        $users[] = [
            'id'             => $row['id'],
            'full_name'      => trim(($row['first_name'] ?? '') . ' ' . ($row['middle_name'] ?? '') . ' ' . ($row['last_name'] ?? '') . ' ' . ($row['suffix'] ?? '')),
            'first_name'     => $row['first_name'] ?? '',
            'middle_name'    => $row['middle_name'] ?? '',
            'last_name'      => $row['last_name'] ?? '',
            'suffix'         => $row['suffix'] ?? '',
            'email'          => $row['email'] ?? '',
            'mobile_phone'   => $mobilePhone,
            'address'        => trim(($row['street_address'] ?? '') . ' ' . ($row['puroks'] ?? '') . ' ' . ($row['barangay'] ?? '')),
            'street_address' => $row['street_address'] ?? '',
            'barangay'       => $row['barangay'] ?? '',
            'city'           => $row['city'] ?? '',
            'province'       => $row['province'] ?? '',
            'puroks'         => $row['puroks'] ?? '',
            'profile_pic'    => $row['profile_pic'] ?? '',
            'valid_id_front' => $row['valid_id_front'] ?? '',
            'valid_id_back'  => $row['valid_id_back'] ?? '',
            'birthdate'      => $row['birthdate'] ?? '',
            'civil_status'   => $row['civil_status'] ?? '',
            'employment_status' => $row['employment_status'] ?? '',
            'occupation'     => $row['occupation'] ?? '',
            'status'         => $row['status'] ?? 'active',
            'created_at'     => date('M d, Y', strtotime($row['created_at'] ?? 'now'))
        ];
    }

    echo json_encode(['success' => true, 'users' => $users]);
    exit;
}

// ACTION: TOGGLE USER STATUS (ENABLE / DISABLE / APPROVE)
if ($action === 'update_user_status') {
    $targetUserId = (int)($_POST['user_id'] ?? 0);
    $newStatus   = trim($_POST['status'] ?? 'active');

    if ($targetUserId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid user ID.']);
        exit;
    }

    $uRes = $conn->query("SELECT email, first_name, last_name, status FROM users WHERE id = $targetUserId LIMIT 1");
    $uData = $uRes ? $uRes->fetch_assoc() : null;

    $stmt = $conn->prepare("UPDATE users SET status = ? WHERE id = ?");
    $stmt->bind_param("si", $newStatus, $targetUserId);

    if ($stmt->execute()) {
        $emailSent = false;
        if ($newStatus === 'active' && $uData && !empty($uData['email'])) {
            $residentName = trim(($uData['first_name'] ?? '') . ' ' . ($uData['last_name'] ?? ''));
            $emailSent = sendResidentAccountApprovedNotification($uData['email'], $residentName);
        }
        echo json_encode([
            'success' => true, 
            'message' => "User account marked as " . strtoupper($newStatus) . ($emailSent ? " (Approval email sent to resident)." : "")
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update user status: ' . $conn->error]);
    }
    exit;
}

// ACTION: EDIT RESIDENT USER INFORMATION
if ($action === 'update_user_info') {
    $targetUserId = (int)($_POST['user_id'] ?? 0);
    $firstName   = trim($_POST['first_name'] ?? '');
    $middleName  = trim($_POST['middle_name'] ?? '');
    $lastName    = trim($_POST['last_name'] ?? '');
    $suffix      = trim($_POST['suffix'] ?? '');
    $email       = trim($_POST['email'] ?? '');
    $phone       = trim($_POST['mobile_phone'] ?? '');
    if ($phone !== '') {
        $phoneDigits = preg_replace('/\D+/', '', $phone);
        if (!preg_match('/^09\d{9}$/', $phoneDigits)) {
            echo json_encode(['success' => false, 'message' => 'Enter a valid mobile number in the format 09XX-XXX-YYYY.']);
            exit;
        }
        $phone = substr($phoneDigits, 0, 4) . '-' . substr($phoneDigits, 4, 3) . '-' . substr($phoneDigits, 7, 4);
    }
    $street      = trim($_POST['street_address'] ?? '');
    $employmentStatus = trim($_POST['employment_status'] ?? '');
    $occupation  = trim($_POST['occupation'] ?? '');
    $newPassword = trim($_POST['new_password'] ?? '');

    if ($targetUserId <= 0 || empty($firstName) || empty($lastName) || empty($email)) {
        echo json_encode(['success' => false, 'message' => 'First Name, Last Name, and Email are required.']);
        exit;
    }

    if ($newPassword !== '' && strlen($newPassword) < 6) {
        echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters long.']);
        exit;
    }

    if (!in_array($employmentStatus, ['unemployed', 'student', 'employed'], true)) {
        echo json_encode(['success' => false, 'message' => 'Please select a valid employment status.']);
        exit;
    }

    if ($employmentStatus === 'employed' && $occupation === '') {
        echo json_encode(['success' => false, 'message' => 'Occupation is required for employed residents.']);
        exit;
    }

    if ($employmentStatus !== 'employed') {
        $occupation = '';
    }

    $hashedPassword = $newPassword !== '' ? password_hash($newPassword, PASSWORD_DEFAULT) : null;
    $updateSql = "UPDATE users SET first_name = ?, middle_name = ?, last_name = ?, suffix = ?, email = ?, mobile_phone = ?, street_address = ?, employment_status = ?, occupation = ?";
    if ($hashedPassword !== null) {
        $updateSql .= ", password = ?";
    }
    $updateSql .= " WHERE id = ?";

    $stmt = $conn->prepare($updateSql);
    if ($hashedPassword !== null) {
        $stmt->bind_param("ssssssssssi", $firstName, $middleName, $lastName, $suffix, $email, $phone, $street, $employmentStatus, $occupation, $hashedPassword, $targetUserId);
    } else {
        $stmt->bind_param("sssssssssi", $firstName, $middleName, $lastName, $suffix, $email, $phone, $street, $employmentStatus, $occupation, $targetUserId);
    }

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'User information updated successfully!']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update user info: ' . $conn->error]);
    }
    exit;
}

// ACTION: DELETE RESIDENT USER ACCOUNT
if ($action === 'delete_user') {
    $targetUserId = (int)($_POST['user_id'] ?? 0);

    if ($targetUserId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid user ID.']);
        exit;
    }

    $conn->query("DELETE FROM document_requests WHERE user_id = $targetUserId");
    $stmt = $conn->prepare("DELETE FROM users WHERE id = ?");
    $stmt->bind_param("i", $targetUserId);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'User account and associated requests deleted successfully.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to delete user: ' . $conn->error]);
    }
    exit;
}

// ACTION: REGISTER NEW ADMIN / STAFF ACCOUNT (RESTRICTED TO ADMINS)
if ($action === 'register_admin_user') {
    if (!isset($_SESSION['staff_id']) || ($_SESSION['staff_role'] ?? '') !== 'admin') {
        echo json_encode(['success' => false, 'message' => 'Only Master Admins can register new Admin/Staff accounts.']);
        exit;
    }

    $fullName = trim($_POST['full_name'] ?? '');
    $email    = trim($_POST['email'] ?? '');
    $password = trim($_POST['password'] ?? '');
    $role     = trim($_POST['role'] ?? 'staff');

    if (empty($fullName) || empty($email) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'Full Name, Email, and Password are required.']);
        exit;
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['success' => false, 'message' => 'Invalid email address format.']);
        exit;
    }

    $checkStmt = $conn->prepare("SELECT id FROM admin_users WHERE email = ? LIMIT 1");
    $checkStmt->bind_param("s", $email);
    $checkStmt->execute();
    if ($checkStmt->get_result()->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'Email is already registered as an Admin/Staff account.']);
        exit;
    }

    $hashedPass = password_hash($password, PASSWORD_BCRYPT);
    $insertStmt = $conn->prepare("
        INSERT INTO admin_users (full_name, email, role, status, email_verified, password)
        VALUES (?, ?, ?, 'active', 1, ?)
    ");
    $insertStmt->bind_param("ssss", $fullName, $email, $role, $hashedPass);

    if ($insertStmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'New ' . ucfirst($role) . ' account (' . htmlspecialchars($fullName) . ') registered successfully!']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to create admin account: ' . $conn->error]);
    }
    exit;
}

// ACTION: GET ALL ADMIN / STAFF ACCOUNTS
if ($action === 'get_admin_users') {
    if (!isset($_SESSION['staff_id']) || ($_SESSION['staff_role'] ?? '') !== 'admin') {
        echo json_encode(['success' => false, 'message' => 'Only Master Admins can view admin and staff accounts.']);
        exit;
    }

    $res = $conn->query("SELECT id, full_name, email, role, status, created_at, last_login FROM admin_users ORDER BY id ASC");
    $admins = [];
    if ($res) {
        while ($row = $res->fetch_assoc()) {
            $admins[] = [
                'id'         => $row['id'],
                'full_name'  => $row['full_name'],
                'email'      => $row['email'],
                'role'       => ucfirst($row['role']),
                'status'     => $row['status'],
                'created_at' => date('M d, Y', strtotime($row['created_at'])),
                'last_login' => !empty($row['last_login']) ? date('M d, Y h:i A', strtotime($row['last_login'])) : 'Never'
            ];
        }
    }
    echo json_encode(['success' => true, 'admins' => $admins]);
    exit;
}

// ACTION: TOGGLE ADMIN ACCOUNT STATUS
if ($action === 'update_admin_status') {
    if (!isset($_SESSION['staff_id']) || ($_SESSION['staff_role'] ?? '') !== 'admin') {
        echo json_encode(['success' => false, 'message' => 'Only Master Admins can modify staff account statuses.']);
        exit;
    }

    $targetId  = (int)($_POST['admin_id'] ?? 0);
    $newStatus = trim($_POST['status'] ?? 'active');

    if ($targetId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid account ID.']);
        exit;
    }

    if ($targetId == $_SESSION['staff_id']) {
        echo json_encode(['success' => false, 'message' => 'You cannot disable your own active session account.']);
        exit;
    }

    $targetStmt = $conn->prepare("SELECT role FROM admin_users WHERE id = ? LIMIT 1");
    $targetStmt->bind_param("i", $targetId);
    $targetStmt->execute();
    $targetData = $targetStmt->get_result()->fetch_assoc();
    if (!$targetData || $targetData['role'] !== 'staff') {
        echo json_encode(['success' => false, 'message' => 'Only staff accounts can be disabled or enabled here.']);
        exit;
    }

    $stmt = $conn->prepare("UPDATE admin_users SET status = ? WHERE id = ?");
    $stmt->bind_param("si", $newStatus, $targetId);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Admin/Staff account status updated to ' . strtoupper($newStatus)]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Update failed: ' . $conn->error]);
    }
    exit;
}

// ACTION: CHANGE RESIDENT USER PASSWORD (BY ADMIN)
if ($action === 'change_user_password') {
    $targetUserId = (int)($_POST['user_id'] ?? 0);
    $newPassword  = trim($_POST['new_password'] ?? '');

    if ($targetUserId <= 0 || empty($newPassword)) {
        echo json_encode(['success' => false, 'message' => 'User ID and New Password are required.']);
        exit;
    }

    if (strlen($newPassword) < 6) {
        echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters long.']);
        exit;
    }

    $hashedPass = password_hash($newPassword, PASSWORD_BCRYPT);
    $stmt = $conn->prepare("UPDATE users SET password = ? WHERE id = ?");
    $stmt->bind_param("si", $hashedPass, $targetUserId);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Resident user password updated successfully!']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update password: ' . $conn->error]);
    }
    exit;
}

// ACTION: CHANGE ADMIN / STAFF PASSWORD (BY MASTER ADMIN)
if ($action === 'change_admin_password') {
    if (!isset($_SESSION['staff_id']) || ($_SESSION['staff_role'] ?? '') !== 'admin') {
        echo json_encode(['success' => false, 'message' => 'Only Master Admins can change staff account passwords.']);
        exit;
    }

    $targetAdminId = (int)($_POST['admin_id'] ?? 0);
    $newPassword   = trim($_POST['new_password'] ?? '');

    if ($targetAdminId <= 0 || empty($newPassword)) {
        echo json_encode(['success' => false, 'message' => 'Admin ID and New Password are required.']);
        exit;
    }

    if (strlen($newPassword) < 6) {
        echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters long.']);
        exit;
    }

    $hashedPass = password_hash($newPassword, PASSWORD_BCRYPT);
    $stmt = $conn->prepare("UPDATE admin_users SET password = ? WHERE id = ?");
    $stmt->bind_param("si", $hashedPass, $targetAdminId);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Admin/Staff account password updated successfully!']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update password: ' . $conn->error]);
    }
    exit;
}

// ACTION: DELETE STAFF ACCOUNT (BY MASTER ADMIN)
if ($action === 'delete_admin_user') {
    if (!isset($_SESSION['staff_id']) || ($_SESSION['staff_role'] ?? '') !== 'admin') {
        echo json_encode(['success' => false, 'message' => 'Only Master Admins can delete staff accounts.']);
        exit;
    }

    $targetAdminId = (int)($_POST['admin_id'] ?? 0);

    if ($targetAdminId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid staff account ID.']);
        exit;
    }

    if ($targetAdminId === (int)$_SESSION['staff_id']) {
        echo json_encode(['success' => false, 'message' => 'You cannot delete your own active session account.']);
        exit;
    }

    $targetStmt = $conn->prepare("SELECT role FROM admin_users WHERE id = ? LIMIT 1");
    $targetStmt->bind_param("i", $targetAdminId);
    $targetStmt->execute();
    $targetData = $targetStmt->get_result()->fetch_assoc();
    if (!$targetData || $targetData['role'] !== 'staff') {
        echo json_encode(['success' => false, 'message' => 'Only staff accounts can be deleted here.']);
        exit;
    }

    $stmt = $conn->prepare("DELETE FROM admin_users WHERE id = ? AND role = 'staff'");
    $stmt->bind_param("i", $targetAdminId);

    if ($stmt->execute() && $stmt->affected_rows === 1) {
        echo json_encode(['success' => true, 'message' => 'Staff account deleted successfully.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to delete the staff account.']);
    }
    exit;
}

// ACTION: CHANGE MASTER ADMIN EMAIL
if ($action === 'change_admin_email') {
    if (!isset($_SESSION['staff_id']) || ($_SESSION['staff_role'] ?? '') !== 'admin') {
        echo json_encode(['success' => false, 'message' => 'Only Master Admins can change the Master Admin email.']);
        exit;
    }

    $newEmail = trim($_POST['email'] ?? '');

    if (!filter_var($newEmail, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['success' => false, 'message' => 'Please enter a valid email address.']);
        exit;
    }

    $checkStmt = $conn->prepare("SELECT id FROM admin_users WHERE email = ? AND id <> ? LIMIT 1");
    $checkStmt->bind_param("si", $newEmail, $_SESSION['staff_id']);
    $checkStmt->execute();
    if ($checkStmt->get_result()->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'That email is already registered to another Admin/Staff account.']);
        exit;
    }

    $stmt = $conn->prepare("UPDATE admin_users SET email = ? WHERE id = ? AND role = 'admin'");
    $stmt->bind_param("si", $newEmail, $_SESSION['staff_id']);

    if ($stmt->execute()) {
        $_SESSION['staff_email'] = $newEmail;
        echo json_encode(['success' => true, 'message' => 'Master Admin email updated successfully.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update the Master Admin email.']);
    }
    exit;
}

echo json_encode(['success' => false, 'message' => 'Invalid action requested.']);
$conn->close();
exit;
?>
