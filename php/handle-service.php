<?php
header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

$action = trim($_POST['action'] ?? '');
$userId = isset($_SESSION['user_id']) ? (int)$_SESSION['user_id'] : 0;

// Ensure document_requests table exists
function ensureTablesExist($conn) {
    try {
        $conn->query("
            CREATE TABLE IF NOT EXISTS `document_requests` (
                `id` INT(11) NOT NULL AUTO_INCREMENT,
                `reference_no` VARCHAR(50) NOT NULL UNIQUE,
                `user_id` INT(11) NOT NULL,
                `doc_type` VARCHAR(100) NOT NULL,
                `doc_name` VARCHAR(150) NULL,
                `purpose` VARCHAR(255) NOT NULL,
                `copies` INT(11) DEFAULT 1,
                `notes` TEXT NULL,
                `attachment_path` VARCHAR(255) NULL,
                `id_first_name` VARCHAR(100) NULL,
                `id_middle_name` VARCHAR(100) NULL,
                `id_last_name` VARCHAR(100) NULL,
                `id_suffix` VARCHAR(50) NULL,
                `id_address` VARCHAR(255) NULL,
                `id_ocr_status` VARCHAR(30) NULL,
                `id_ocr_text` TEXT NULL,
                `fee_amount` DECIMAL(10,2) DEFAULT 0.00,
                `payment_status` ENUM('unpaid', 'paid', 'free', 'waived') DEFAULT 'unpaid',
                `status` ENUM('pending', 'processing', 'ready_for_pickup', 'picked_up', 'completed', 'rejected', 'cancelled') DEFAULT 'pending',
                `pickup_date` DATE NULL,
                `admin_remarks` TEXT NULL,
                `qr_token` VARCHAR(64) NULL UNIQUE,
                `picked_up_at` DATETIME NULL,
                `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                PRIMARY KEY (`id`),
                KEY `idx_user_id` (`user_id`),
                KEY `idx_ref_no` (`reference_no`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        ");
    } catch (Exception $e) {
        // Table may already exist
    }

    $statusCheck = $conn->query("SHOW COLUMNS FROM document_requests LIKE 'status'");
    if ($statusCheck && $statusCheck->num_rows > 0) {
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

    foreach (['id_first_name' => 'VARCHAR(100) NULL', 'id_middle_name' => 'VARCHAR(100) NULL', 'id_last_name' => 'VARCHAR(100) NULL', 'id_suffix' => 'VARCHAR(50) NULL', 'id_address' => 'VARCHAR(255) NULL', 'id_ocr_status' => 'VARCHAR(30) NULL', 'id_ocr_text' => 'TEXT NULL'] as $column => $definition) {
        $columnCheck = $conn->query("SHOW COLUMNS FROM document_requests LIKE '$column'");
        if ($columnCheck && $columnCheck->num_rows === 0) {
            $conn->query("ALTER TABLE document_requests ADD COLUMN `$column` $definition AFTER attachment_path");
        }
    }
}

ensureTablesExist($conn);

// ACTION: GET ACTIVE DOCUMENT SETTINGS FOR THE RESIDENT REQUEST FORM
if ($action === 'get_document_types') {
    if ($userId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Please login to continue.']);
        exit;
    }

    $res = $conn->query("SELECT code, name, fee_amount, is_free, processing_time, validity, description, requirements FROM document_types WHERE status = 'active' ORDER BY id ASC");
    $documentTypes = [];
    if ($res) {
        while ($row = $res->fetch_assoc()) {
            $documentTypes[] = [
                'code' => $row['code'],
                'name' => $row['name'],
                'fee_amount' => (float)$row['fee_amount'],
                'is_free' => (bool)$row['is_free'],
                'processing_time' => $row['processing_time'],
                'validity' => $row['validity'],
                'description' => $row['description'],
                'requirements' => $row['requirements']
            ];
        }
    }

    echo json_encode(['success' => true, 'document_types' => $documentTypes]);
    exit;
}

// ACTION: SUBMIT DOCUMENT REQUEST
if ($action === 'submit_request') {
    if ($userId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Please login to submit a document request.']);
        exit;
    }

    $verificationSessionId = trim($_POST['verification_session_id'] ?? '');
    $sessionStatusStmt = $conn->prepare("SELECT overall_status, id_verification_status, liveness_status, face_match_status, face_match_score, verification_method, request_context, expires_at, (expires_at >= NOW()) AS session_is_unexpired FROM identity_verification_sessions WHERE verification_session_id = ? AND user_id = ? LIMIT 1");
    $sessionIsVerified = false;
    if ($sessionStatusStmt && $verificationSessionId !== '') {
        $sessionStatusStmt->bind_param('si', $verificationSessionId, $userId);
        $sessionStatusStmt->execute();
        $sessionStatusRes = $sessionStatusStmt->get_result();
        if ($sessionStatusRes && $sessionStatusRes->num_rows > 0) {
            $verification = $sessionStatusRes->fetch_assoc();
            $sessionIsVerified = strtolower((string)($verification['overall_status'] ?? '')) === 'verified'
                && strtolower((string)($verification['id_verification_status'] ?? '')) === 'verified'
                && strtolower((string)($verification['liveness_status'] ?? '')) === 'verified'
                && strtolower((string)($verification['face_match_status'] ?? '')) === 'verified'
                && (int)($verification['face_match_score'] ?? 0) >= 80
                && strtolower((string)($verification['verification_method'] ?? '')) === 'server_ai'
                && strtolower((string)($verification['request_context'] ?? '')) === 'document_request'
                && (int)($verification['session_is_unexpired'] ?? 0) === 1;
        }
        $sessionStatusStmt->close();
    }

    if (!$sessionIsVerified) {
        echo json_encode([
            'success' => false,
            'message' => 'Server-side identity verification is required for this document request.'
        ]);
        exit;
    }

    $docType   = trim($_POST['doc_type'] ?? '');
    $docName   = trim($_POST['doc_name'] ?? '');
    $purpose   = trim($_POST['purpose'] ?? '');
    $copies    = isset($_POST['copies']) ? max(1, (int)$_POST['copies']) : 1;
    $notes     = trim($_POST['notes'] ?? '');
    $feeAmount = isset($_POST['fee_amount']) ? (float)$_POST['fee_amount'] : 0.00;

    $feeStmt = $conn->prepare("SELECT fee_amount FROM document_types WHERE code = ? AND status = 'active' LIMIT 1");
    if ($feeStmt) {
        $feeStmt->bind_param('s', $docType);
        $feeStmt->execute();
        $feeResult = $feeStmt->get_result();
        if ($feeResult && $feeResult->num_rows === 1) {
            $feeAmount = (float)$feeResult->fetch_assoc()['fee_amount'];
        }
        $feeStmt->close();
    }
    $idFirstName = null;
    $idMiddleName = null;
    $idLastName = null;
    $idSuffix = null;
    $idAddress = null;
    $idOcrStatus = null;
    $idOcrText = null;

    if (empty($docType)) {
        echo json_encode(['success' => false, 'message' => 'Please select a document type.']);
        exit;
    }

    if (empty($purpose)) {
        echo json_encode(['success' => false, 'message' => 'Please specify the purpose of your request.']);
        exit;
    }

    // Friendly fallback name if docName not sent
    if (empty($docName)) {
        $docName = ucwords(str_replace(['-', '_'], ' ', $docType));
    }

    // Supporting document is required for every document request.
    $attachmentPath = null;
    if (!isset($_FILES['attachment']) || $_FILES['attachment']['error'] !== UPLOAD_ERR_OK) {
        echo json_encode(['success' => false, 'message' => 'Please upload a supporting document or valid ID.']);
        exit;
    }

    if (isset($_FILES['attachment']) && $_FILES['attachment']['error'] === UPLOAD_ERR_OK) {
        $fileTmp  = $_FILES['attachment']['tmp_name'];
        $fileName = $_FILES['attachment']['name'];
        $fileSize = $_FILES['attachment']['size'];

        if ($fileSize > 10 * 1024 * 1024) {
            echo json_encode(['success' => false, 'message' => 'Supporting document must not exceed 10MB.']);
            exit;
        }

        $ext = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
        $allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'pdf'];
        if (!in_array($ext, $allowedExts, true)) {
            echo json_encode(['success' => false, 'message' => 'Please upload a JPG, JPEG, PNG, WEBP image, or PDF file.']);
            exit;
        }

        $uploadDir = __DIR__ . '/../uploads/requirements/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }
        $newFileName = 'req_' . $userId . '_' . time() . '.' . $ext;
        if (move_uploaded_file($fileTmp, $uploadDir . $newFileName)) {
            $attachmentPath = 'uploads/requirements/' . $newFileName;
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to save the uploaded supporting document.']);
            exit;
        }
    }

    if ($attachmentPath === null) {
        echo json_encode(['success' => false, 'message' => 'Please upload a supporting document or valid ID.']);
        exit;
    }

    // Generate unique Tracking Reference Number: REQ-YYYY-RANDOM
    $refNo = 'REQ-' . date('Y') . '-' . strtoupper(substr(uniqid(), -6));

    $paymentStatus = ($feeAmount <= 0) ? 'free' : 'unpaid';

    $stmt = $conn->prepare("
        INSERT INTO document_requests 
        (reference_no, user_id, doc_type, doc_name, purpose, copies, notes, attachment_path, id_first_name, id_middle_name, id_last_name, id_suffix, id_address, id_ocr_status, id_ocr_text, fee_amount, payment_status, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    ");

    if (!$stmt) {
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $conn->error]);
        exit;
    }

    $stmt->bind_param("sisssisssssssssds", $refNo, $userId, $docType, $docName, $purpose, $copies, $notes, $attachmentPath, $idFirstName, $idMiddleName, $idLastName, $idSuffix, $idAddress, $idOcrStatus, $idOcrText, $feeAmount, $paymentStatus);

    if ($stmt->execute()) {
        if ($attachmentPath) {
            $fileStmt = $conn->prepare("INSERT INTO uploaded_files (user_id, file_type, stored_path, original_name, mime_type) VALUES (?, 'requirement', ?, ?, ?) ON DUPLICATE KEY UPDATE stored_path = VALUES(stored_path), original_name = VALUES(original_name), mime_type = VALUES(mime_type), updated_at = CURRENT_TIMESTAMP");
            if ($fileStmt) {
                $originalName = $_FILES['attachment']['name'] ?? 'document';
                $mimeType = mime_content_type($_FILES['attachment']['tmp_name'] ?? __FILE__);
                $fileStmt->bind_param("isss", $userId, $attachmentPath, $originalName, $mimeType);
                $fileStmt->execute();
                $fileStmt->close();
            }
        }
        // Send initial confirmation email to user
        require_once __DIR__ . '/send-request-email.php';
        $userEmail = $_SESSION['user_email'] ?? '';
        $userName = $_SESSION['user_name'] ?? 'Resident';

        if (empty($userEmail)) {
            $uRes = $conn->query("SELECT email, first_name, last_name FROM users WHERE id = $userId LIMIT 1");
            if ($uRes && $uRow = $uRes->fetch_assoc()) {
                $userEmail = $uRow['email'];
                $userName = trim(($uRow['first_name'] ?? '') . ' ' . ($uRow['last_name'] ?? ''));
            }
        }

        if (!empty($userEmail)) {
            sendRequestAcceptedNotification(
                $userEmail, 
                $userName, 
                $docName, 
                $refNo, 
                'pending', 
                null, 
                'Your request has been received and logged into our system. You will be notified automatically via email as soon as the Barangay Staff reviews your request.'
            );
        }

        echo json_encode([
            'success' => true,
            'message' => 'Document request submitted successfully!',
            'request_id' => $refNo,
            'reference_no' => $refNo,
            'doc_name' => $docName,
            'status' => 'Pending'
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to save request: ' . $stmt->error]);
    }

    $stmt->close();
    $conn->close();
    exit;
}

// ACTION: TRACK DOCUMENT REQUEST
elseif ($action === 'track_request') {
    $refId = trim($_POST['request_id'] ?? ($_POST['reference_no'] ?? ''));

    if (empty($refId)) {
        echo json_encode(['success' => false, 'message' => 'Please enter a valid Request Tracking ID.']);
        exit;
    }

    $stmt = $conn->prepare("
        SELECT r.*, u.first_name, u.last_name, u.email, u.mobile_phone 
        FROM document_requests r
        LEFT JOIN users u ON r.user_id = u.id
        WHERE r.reference_no = ? OR r.id = ?
        LIMIT 1
    ");

    if (!$stmt) {
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $conn->error]);
        exit;
    }

    $stmt->bind_param("ss", $refId, $refId);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result && $result->num_rows === 1) {
        $row = $result->fetch_assoc();
        $docDisplayName = !empty($row['doc_name']) ? $row['doc_name'] : ucwords(str_replace(['-', '_'], ' ', $row['doc_type']));
        
        $applicantName = trim(($row['first_name'] ?? '') . ' ' . ($row['last_name'] ?? ''));
        if (empty($applicantName)) {
            $applicantName = 'Resident';
        }

        echo json_encode([
            'success' => true,
            'request' => [
                'id' => $row['reference_no'],
                'reference_no' => $row['reference_no'],
                'doc_type' => $docDisplayName,
                'status' => ucfirst(str_replace('_', ' ', $row['status'])),
                'raw_status' => $row['status'],
                'purpose' => $row['purpose'],
                'copies' => $row['copies'],
                'fee_amount' => number_format((float)$row['fee_amount'], 2),
                'payment_status' => ucfirst($row['payment_status']),
                'pickup_date' => !empty($row['pickup_date']) ? date('M d, Y', strtotime($row['pickup_date'])) : 'Pending Schedule',
                'pickup_qr_token' => ($row['status'] === 'ready_for_pickup') ? ($row['qr_token'] ?? '') : '',
                'admin_remarks' => !empty($row['admin_remarks']) ? $row['admin_remarks'] : 'Your request is currently being verified by the Barangay records personnel.',
                'created_at' => date('M d, Y h:i A', strtotime($row['created_at'])),
                'applicant_name' => $applicantName
            ]
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'No document request found for ID: "' . htmlspecialchars($refId) . '". Please double check your tracking code.'
        ]);
    }

    $stmt->close();
    $conn->close();
    exit;
}

// ACTION: GET USER'S RECENT REQUESTS
elseif ($action === 'get_my_requests') {
    if ($userId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        exit;
    }

    $stmt = $conn->prepare("SELECT * FROM document_requests WHERE user_id = ? ORDER BY id DESC LIMIT 20");
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $result = $stmt->get_result();

    $requests = [];
    while ($row = $result->fetch_assoc()) {
        $requests[] = [
            'reference_no' => $row['reference_no'],
            'doc_name' => !empty($row['doc_name']) ? $row['doc_name'] : ucwords(str_replace(['-', '_'], ' ', $row['doc_type'])),
            'purpose' => $row['purpose'],
            'status' => ucfirst(str_replace('_', ' ', $row['status'])),
            'raw_status' => $row['status'],
            'fee_amount' => number_format((float)$row['fee_amount'], 2),
            'payment_status' => ucfirst($row['payment_status']),
            'created_at' => date('M d, Y', strtotime($row['created_at']))
            , 'pickup_qr_token' => ($row['status'] === 'ready_for_pickup') ? ($row['qr_token'] ?? '') : ''
        ];
    }

    echo json_encode(['success' => true, 'requests' => $requests]);
    $stmt->close();
    $conn->close();
    exit;
}

echo json_encode(['success' => false, 'message' => 'Unknown action specified.']);
$conn->close();
exit;
?>
