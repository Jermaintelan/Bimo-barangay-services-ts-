<?php
header('Content-Type: application/json; charset=utf-8');
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once __DIR__ . '/config.php';

function logIdentityEvent($conn, $userId, $sessionId, $action, $result, $details = '') {
    $stmt = $conn->prepare('INSERT INTO identity_verification_events (user_id, verification_session_id, action, result, details, created_at) VALUES (?, ?, ?, ?, ?, NOW())');
    if (!$stmt) {
        return;
    }

    $stmt->bind_param('issss', $userId, $sessionId, $action, $result, $details);
    $stmt->execute();
    $stmt->close();
}

function normalizeVerificationStatus($value) {
    $value = strtolower(trim((string)$value));
    $allowed = ['pending', 'processing', 'verified', 'failed', 'needs_review', 'expired', 'cancelled'];
    return in_array($value, $allowed, true) ? $value : 'pending';
}

function assessDocumentQuality($filePath) {
    $mimeType = mime_content_type($filePath);
    $note = 'ID file accepted for validation.';
    $isValid = true;

    if (str_starts_with($mimeType, 'image/')) {
        $imageInfo = @getimagesize($filePath);
        if ($imageInfo === false) {
            $isValid = false;
            $note = 'The uploaded document could not be read as a valid image file.';
            return ['ok' => false, 'note' => $note];
        }

        $width = (int)($imageInfo[0] ?? 0);
        $height = (int)($imageInfo[1] ?? 0);
        if ($width < 800 || $height < 600) {
            $isValid = false;
            $note = 'The document image is too small or too low in resolution to validate reliably.';
        }

        if (function_exists('imagecreatefromstring')) {
            $image = @imagecreatefromstring(file_get_contents($filePath));
            if ($image === false) {
                $isValid = false;
                $note = 'The file content does not match a valid image signature.';
                return ['ok' => false, 'note' => $note];
            }

            $brightness = 0;
            $pixelCount = 0;
            $widthI = imagesx($image);
            $heightI = imagesy($image);
            for ($y = 0; $y < $heightI; $y++) {
                for ($x = 0; $x < $widthI; $x++) {
                    $rgb = imagecolorat($image, $x, $y);
                    $color = imagecolorsforindex($image, $rgb);
                    $brightness += (($color['red'] + $color['green'] + $color['blue']) / 3);
                    $pixelCount++;
                }
            }
            $brightness /= max(1, $pixelCount);
            if ($brightness < 25 || $brightness > 235) {
                $isValid = false;
                $note = 'The document lighting is not suitable for reliable validation.';
            }
        }
    }

    if ($mimeType === 'application/pdf') {
        $fileSize = filesize($filePath);
        if ($fileSize <= 0 || $fileSize > 5 * 1024 * 1024) {
            $isValid = false;
            $note = 'The PDF is either empty or exceeds the maximum allowed size.';
        }
    }

    return ['ok' => $isValid, 'note' => $note];
}

function requireLoggedInUser() {
    if (empty($_SESSION['user_id'])) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'You must be logged in to continue identity verification.']);
        exit;
    }
    return (int)$_SESSION['user_id'];
}

$userId = requireLoggedInUser();
$action = trim($_POST['action'] ?? $_GET['action'] ?? '');

if ($action === 'create_session') {
    $requestContext = trim((string)($_POST['request_context'] ?? 'general'));
    if (!in_array($requestContext, ['general', 'document_request'], true)) {
        echo json_encode(['success' => false, 'message' => 'Invalid verification context.']);
        exit;
    }

    if ($requestContext === 'document_request') {
        $registeredIdStmt = $conn->prepare('SELECT valid_id_front FROM users WHERE id = ? LIMIT 1');
        if (!$registeredIdStmt) {
            echo json_encode(['success' => false, 'message' => 'Your registered ID could not be checked.']);
            exit;
        }
        $registeredIdStmt->bind_param('i', $userId);
        $registeredIdStmt->execute();
        $registeredId = $registeredIdStmt->get_result()->fetch_assoc();
        $registeredIdStmt->close();
        if (empty($registeredId['valid_id_front'])) {
            echo json_encode(['success' => false, 'message' => 'A front ID saved during registration is required for face verification.']);
            exit;
        }
    }

    $sessionId = 'iv_' . bin2hex(random_bytes(12));

    $stmt = $conn->prepare('INSERT INTO identity_verification_sessions (user_id, verification_session_id, status, camera_orientation, request_context, created_at, expires_at) VALUES (?, ?, ?, ?, ?, NOW(), DATE_ADD(NOW(), INTERVAL 30 MINUTE))');
    if (!$stmt) {
        echo json_encode(['success' => false, 'message' => 'Unable to create a secure verification session.']);
        exit;
    }

    $status = 'pending';
    $orientation = 'normal';
    $stmt->bind_param('issss', $userId, $sessionId, $status, $orientation, $requestContext);
    if (!$stmt->execute()) {
        echo json_encode(['success' => false, 'message' => 'Verification session creation failed.']);
        exit;
    }

    logIdentityEvent($conn, $userId, $sessionId, 'verification_started', 'success', 'Resident started the identity verification flow.');
    $_SESSION['identity_verification_session_id'] = $sessionId;

    echo json_encode([
        'success' => true,
        'verification_session_id' => $sessionId,
        'message' => 'Verification session started successfully.'
    ]);
    exit;
}

$sessionId = trim($_POST['verification_session_id'] ?? $_SESSION['identity_verification_session_id'] ?? '');
if ($sessionId === '') {
    echo json_encode(['success' => false, 'message' => 'Verification session is missing. Please start again.']);
    exit;
}

$sessionStmt = $conn->prepare('SELECT *, (expires_at >= NOW()) AS session_is_unexpired FROM identity_verification_sessions WHERE verification_session_id = ? AND user_id = ? LIMIT 1');
if (!$sessionStmt) {
    echo json_encode(['success' => false, 'message' => 'Verification session could not be loaded.']);
    exit;
}
$sessionStmt->bind_param('si', $sessionId, $userId);
$sessionStmt->execute();
$sessionResult = $sessionStmt->get_result();
if ($sessionResult->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'This verification session does not belong to your account.']);
    exit;
}
$sessionRow = $sessionResult->fetch_assoc();
$sessionStmt->close();

if ($sessionRow['status'] === 'expired' || (int)$sessionRow['session_is_unexpired'] !== 1) {
    echo json_encode(['success' => false, 'message' => 'This verification session has expired. Please start a new one.']);
    exit;
}

if ($action === 'upload_id') {
    if (!isset($_FILES['id_document']) || $_FILES['id_document']['error'] !== UPLOAD_ERR_OK) {
        echo json_encode(['success' => false, 'message' => 'Please upload a valid ID file.']);
        exit;
    }

    $file = $_FILES['id_document'];
    $fileTmp = $file['tmp_name'];
    $fileName = $file['name'];
    $fileSize = (int)$file['size'];

    if ($fileSize <= 0 || $fileSize > 5 * 1024 * 1024) {
        echo json_encode(['success' => false, 'message' => 'ID file must be between 1KB and 5MB.']);
        exit;
    }

    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mimeType = finfo_file($finfo, $fileTmp);
    finfo_close($finfo);
    $allowedMime = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!in_array($mimeType, $allowedMime, true)) {
        echo json_encode(['success' => false, 'message' => 'Unsupported file type. Please upload a JPG, PNG, or PDF copy of your ID.']);
        exit;
    }

    $safeExt = 'jpg';
    if ($mimeType === 'image/png') {
        $safeExt = 'png';
    }
    if ($mimeType === 'application/pdf') {
        $safeExt = 'pdf';
    }

    $uploadDir = __DIR__ . '/../uploads/verification';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    $storedName = 'id_' . $userId . '_' . uniqid('', true) . '.' . $safeExt;
    $storedPath = $uploadDir . '/' . $storedName;
    if (!move_uploaded_file($fileTmp, $storedPath)) {
        echo json_encode(['success' => false, 'message' => 'The ID file could not be saved securely.']);
        exit;
    }

    $quality = assessDocumentQuality($storedPath);
    $status = $quality['ok'] ? 'processing' : 'needs_review';
    $reason = $quality['note'];

    $updateStmt = $conn->prepare('UPDATE identity_verification_sessions SET id_document_path = ?, id_verification_status = ?, id_verification_reason = ?, status = ?, expires_at = DATE_ADD(NOW(), INTERVAL 30 MINUTE) WHERE verification_session_id = ? AND user_id = ?');
    if ($updateStmt) {
        $storedPublicPath = 'uploads/verification/' . $storedName;
        $updateStmt->bind_param('sssssi', $storedPublicPath, $status, $reason, $status, $sessionId, $userId);
        $updateStmt->execute();
        $updateStmt->close();
    }

    logIdentityEvent($conn, $userId, $sessionId, 'id_uploaded', $quality['ok'] ? 'success' : 'needs_review', $reason);

    echo json_encode([
        'success' => $quality['ok'],
        'message' => $quality['ok'] ? 'Your ID has been accepted and is being reviewed.' : 'We could not clearly validate your ID. Please upload a clearer copy or request manual review.',
        'status' => $status,
        'reason' => $reason
    ]);
    exit;
}

if ($action === 'submit_result') {
    http_response_code(410);
    echo json_encode(['success' => false, 'message' => 'Client-submitted verification results are no longer accepted. Use server-side face verification.']);
    exit;
}

echo json_encode(['success' => false, 'message' => 'Unsupported verification action.']);
exit;
