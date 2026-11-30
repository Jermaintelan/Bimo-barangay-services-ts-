<?php
header('Content-Type: application/json; charset=utf-8');
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once __DIR__ . '/config.php';

function respondIdentityAi($statusCode, $payload) {
    http_response_code($statusCode);
    echo json_encode($payload);
    exit;
}

function getIdentityAiServiceConfig() {
    static $config = null;
    if ($config !== null) {
        return $config;
    }

    $config = [
        'url' => trim((string)getenv('IDENTITY_AI_URL')),
        'api_key' => trim((string)getenv('IDENTITY_AI_API_KEY'))
    ];
    if ($config['url'] !== '' && $config['api_key'] !== '') {
        return $config;
    }

    $configPath = 'C:/xampp/private/identity-ai.json';
    if (getenv('IDENTITY_AI_CONFIG_FILE') !== false && trim((string)getenv('IDENTITY_AI_CONFIG_FILE')) !== '') {
        $configPath = trim((string)getenv('IDENTITY_AI_CONFIG_FILE'));
    }
    if (!is_file($configPath) || !is_readable($configPath)) {
        return $config;
    }

    $fileContents = file_get_contents($configPath);
    $fileConfig = $fileContents === false ? null : json_decode($fileContents, true);
    if (!is_array($fileConfig)) {
        error_log('The local identity AI configuration file is not valid JSON.');
        return $config;
    }
    if ($config['url'] === '' && is_string($fileConfig['identity_ai_url'] ?? null)) {
        $config['url'] = trim($fileConfig['identity_ai_url']);
    }
    if ($config['api_key'] === '' && is_string($fileConfig['identity_ai_api_key'] ?? null)) {
        $config['api_key'] = trim($fileConfig['identity_ai_api_key']);
    }
    return $config;
}

function logIdentityAiEvent($conn, $userId, $sessionId, $action, $result, $details = '') {
    $stmt = $conn->prepare('INSERT INTO identity_verification_events (user_id, verification_session_id, action, result, details, created_at) VALUES (?, ?, ?, ?, ?, NOW())');
    if (!$stmt) {
        error_log('Unable to create identity verification event: ' . $conn->error);
        return;
    }
    $stmt->bind_param('issss', $userId, $sessionId, $action, $result, $details);
    if (!$stmt->execute()) {
        error_log('Unable to save identity verification event: ' . $stmt->error);
    }
    $stmt->close();
}

function validateIdentityImageUpload($file) {
    if (!is_array($file) || ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        return ['ok' => false, 'message' => 'Upload all five live camera frames and the required ID image.'];
    }
    $size = (int)($file['size'] ?? 0);
    $path = (string)($file['tmp_name'] ?? '');
    if ($size <= 0 || $size > 5 * 1024 * 1024 || !is_uploaded_file($path)) {
        return ['ok' => false, 'message' => 'Each verification image must be between 1 byte and 5 MB.'];
    }

    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mimeType = $finfo ? finfo_file($finfo, $path) : '';
    if ($finfo) {
        finfo_close($finfo);
    }
    if (!in_array($mimeType, ['image/jpeg', 'image/png', 'image/webp'], true) || @getimagesize($path) === false) {
        return ['ok' => false, 'message' => 'Verification images must be valid JPEG, PNG, or WebP files.'];
    }

    return ['ok' => true, 'path' => $path, 'mime' => $mimeType, 'name' => basename((string)$file['name'])];
}

function getIdentityLiveUploads() {
    $uploads = [];
    $files = $_FILES['live_frames'] ?? null;
    if (!is_array($files) || !isset($files['tmp_name']) || !is_array($files['tmp_name'])) {
        return ['ok' => false, 'message' => 'Capture five live frames and try again.'];
    }
    if (count($files['tmp_name']) !== 5) {
        return ['ok' => false, 'message' => 'Exactly five live camera frames are required.'];
    }

    for ($index = 0; $index < 5; $index++) {
        $upload = [
            'error' => $files['error'][$index] ?? UPLOAD_ERR_NO_FILE,
            'size' => $files['size'][$index] ?? 0,
            'tmp_name' => $files['tmp_name'][$index] ?? '',
            'name' => $files['name'][$index] ?? 'live-frame.jpg'
        ];
        $validated = validateIdentityImageUpload($upload);
        if (!$validated['ok']) {
            return $validated;
        }
        $uploads[] = $validated;
    }

    return ['ok' => true, 'files' => $uploads];
}

function callIdentityAiService($idPath, $idMime, $idName, $liveUploads) {
    $serviceConfig = getIdentityAiServiceConfig();
    $serviceUrl = $serviceConfig['url'];
    $serviceKey = $serviceConfig['api_key'];
    if ($serviceUrl === '' || $serviceKey === '') {
        return ['ok' => false, 'http_status' => 503, 'message' => 'Server-side identity verification is not configured. Please contact the barangay office.'];
    }

    $parts = parse_url($serviceUrl);
    if (!$parts || empty($parts['host']) || !in_array($parts['scheme'] ?? '', ['http', 'https'], true)
        || (($parts['scheme'] ?? '') === 'http' && !in_array(strtolower($parts['host']), ['localhost', '127.0.0.1', '::1'], true))) {
        return ['ok' => false, 'http_status' => 503, 'message' => 'The identity verification service address is not safely configured.'];
    }

    $postFields = [
        'id_image' => curl_file_create($idPath, $idMime, $idName)
    ];
    foreach ($liveUploads as $index => $upload) {
        $postFields['live_frame_' . ($index + 1)] = curl_file_create($upload['path'], $upload['mime'], $upload['name']);
    }

    $curl = curl_init($serviceUrl);
    if ($curl === false) {
        return ['ok' => false, 'http_status' => 503, 'message' => 'The identity verification service could not be contacted.'];
    }
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $postFields,
        CURLOPT_HTTPHEADER => ['X-Identity-AI-Key: ' . $serviceKey],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 60
    ]);
    $responseBody = curl_exec($curl);
    $curlError = curl_error($curl);
    $httpStatus = (int)curl_getinfo($curl, CURLINFO_HTTP_CODE);
    curl_close($curl);

    if ($responseBody === false) {
        error_log('Identity AI service request failed: ' . $curlError);
        return ['ok' => false, 'http_status' => 503, 'message' => 'The identity verification service is unavailable. Please try again later.'];
    }
    $result = json_decode($responseBody, true);
    if ($httpStatus < 200 || $httpStatus >= 300 || !is_array($result)) {
        $detail = is_array($result) && is_string($result['detail'] ?? null)
            ? trim(substr($result['detail'], 0, 200))
            : '';
        if ($httpStatus >= 400 && $httpStatus < 500 && $detail !== '') {
            return ['ok' => false, 'http_status' => $httpStatus, 'message' => $detail];
        }
        error_log('Identity AI service returned HTTP ' . $httpStatus . ' with an invalid or unavailable response.');
        return ['ok' => false, 'http_status' => 503, 'message' => 'The identity verification service could not complete the check. Please try again later.'];
    }

    return ['ok' => true, 'result' => $result];
}

function recordRequestVerification($conn, $userId, $sessionId, $result) {
    $matchStatus = ($result['face_match_status'] ?? '') === 'verified' ? 'verified' : 'failed';
    $livenessStatus = ($result['liveness_status'] ?? '') === 'verified' ? 'verified' : 'failed';
    $score = filter_var($result['face_match_score'] ?? null, FILTER_VALIDATE_INT);
    $score = ($score !== false && $score >= 0 && $score <= 100) ? $score : null;
    $overallStatus = !empty($result['success']) && $matchStatus === 'verified' && $livenessStatus === 'verified' && $score !== null && $score >= 80
        ? 'verified'
        : 'failed';
    $reason = trim((string)($result['reason'] ?? 'Server-side face verification completed.'));

    if (!$conn->begin_transaction()) {
        return ['ok' => false];
    }
    $sessionUpdate = $conn->prepare('UPDATE identity_verification_sessions SET id_verification_status = ?, liveness_status = ?, face_match_status = ?, face_match_score = ?, verification_method = "server_ai", overall_status = ?, verification_reason = ?, status = ?, expires_at = DATE_ADD(NOW(), INTERVAL 30 MINUTE) WHERE verification_session_id = ? AND user_id = ? AND request_context = "document_request"');
    if (!$sessionUpdate) {
        $conn->rollback();
        return ['ok' => false];
    }
    $idStatus = 'verified';
    $sessionUpdate->bind_param('sssissssi', $idStatus, $livenessStatus, $matchStatus, $score, $overallStatus, $reason, $overallStatus, $sessionId, $userId);
    $saved = $sessionUpdate->execute();
    $updatedRows = $sessionUpdate->affected_rows;
    $sessionUpdate->close();
    if (!$saved || $updatedRows !== 1) {
        $conn->rollback();
        return ['ok' => false];
    }

    $insertStmt = $conn->prepare('INSERT INTO identity_verifications (user_id, verification_session_id, id_verification_status, liveness_status, face_match_status, overall_status, verification_reason, created_at, updated_at, verified_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), CASE WHEN ? = "verified" THEN NOW() ELSE NULL END) ON DUPLICATE KEY UPDATE id_verification_status = VALUES(id_verification_status), liveness_status = VALUES(liveness_status), face_match_status = VALUES(face_match_status), overall_status = VALUES(overall_status), verification_reason = VALUES(verification_reason), updated_at = NOW(), verified_at = CASE WHEN VALUES(overall_status) = "verified" THEN NOW() ELSE NULL END');
    if (!$insertStmt) {
        $conn->rollback();
        return ['ok' => false];
    }
    $insertStmt->bind_param('isssssss', $userId, $sessionId, $idStatus, $livenessStatus, $matchStatus, $overallStatus, $reason, $overallStatus);
    $inserted = $insertStmt->execute();
    $insertStmt->close();
    if (!$inserted) {
        $conn->rollback();
        return ['ok' => false];
    }

    $userUpdate = $conn->prepare('UPDATE users SET identity_verification_status = ?, identity_verified_at = CASE WHEN ? = "verified" THEN NOW() ELSE NULL END WHERE id = ?');
    if (!$userUpdate) {
        $conn->rollback();
        return ['ok' => false];
    }
    $userUpdate->bind_param('ssi', $overallStatus, $overallStatus, $userId);
    $userUpdated = $userUpdate->execute();
    $userUpdate->close();
    if (!$userUpdated || !$conn->commit()) {
        $conn->rollback();
        return ['ok' => false];
    }
    return ['ok' => $inserted, 'status' => $overallStatus, 'score' => $score, 'liveness_score' => (int)($result['liveness_score'] ?? 0), 'reason' => $reason];
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respondIdentityAi(405, ['success' => false, 'message' => 'Invalid request method.']);
}

$action = trim((string)($_POST['action'] ?? ''));
$noticeAcknowledged = ($_POST['identity_notice_acknowledged'] ?? '') === '1';
if ($action === 'registration_verify' && !$noticeAcknowledged) {
    respondIdentityAi(400, ['success' => false, 'message' => 'Read and acknowledge the Identity Verification Notice before continuing.']);
}

$liveUploads = getIdentityLiveUploads();
if (!$liveUploads['ok']) {
    respondIdentityAi(400, ['success' => false, 'message' => $liveUploads['message']]);
}

if ($action === 'registration_verify') {
    $idUpload = validateIdentityImageUpload($_FILES['id_document'] ?? null);
    if (!$idUpload['ok']) {
        respondIdentityAi(400, ['success' => false, 'message' => $idUpload['message']]);
    }

    $serviceCall = callIdentityAiService($idUpload['path'], $idUpload['mime'], $idUpload['name'], $liveUploads['files']);
    if (!$serviceCall['ok']) {
        respondIdentityAi($serviceCall['http_status'], ['success' => false, 'message' => $serviceCall['message']]);
    }
    $result = $serviceCall['result'];
    $score = filter_var($result['face_match_score'] ?? null, FILTER_VALIDATE_INT);
    if (empty($result['success']) || ($result['face_match_status'] ?? '') !== 'verified'
        || ($result['liveness_status'] ?? '') !== 'verified' || $score === false || $score < 80 || $score > 100) {
        respondIdentityAi(200, [
            'success' => false,
            'face_match_score' => $score === false ? null : $score,
            'liveness_score' => (int)($result['liveness_score'] ?? 0),
            'message' => (string)($result['reason'] ?? 'The server could not verify the live face. Please try again.')
        ]);
    }

    $_SESSION['registration_ai_verification'] = [
        'token' => bin2hex(random_bytes(32)),
        'id_sha256' => hash_file('sha256', $idUpload['path']),
        'face_match_score' => $score,
        'liveness_score' => (int)($result['liveness_score'] ?? 0),
        'expires_at' => time() + 3600
    ];

    respondIdentityAi(200, [
        'success' => true,
        'verification_token' => $_SESSION['registration_ai_verification']['token'],
        'face_match_score' => $score,
        'liveness_score' => (int)($result['liveness_score'] ?? 0),
        'message' => 'Server-side face match and presentation-attack checks passed.'
    ]);
}

if ($action === 'request_verify') {
    $userId = (int)($_SESSION['user_id'] ?? 0);
    if ($userId <= 0) {
        respondIdentityAi(403, ['success' => false, 'message' => 'Please log in to verify your identity.']);
    }

    $sessionId = trim((string)($_POST['verification_session_id'] ?? ''));
    if ($sessionId === '') {
        respondIdentityAi(400, ['success' => false, 'message' => 'The verification session is missing. Start again.']);
    }
    $sessionStmt = $conn->prepare('SELECT verification_session_id FROM identity_verification_sessions WHERE verification_session_id = ? AND user_id = ? AND request_context = "document_request" AND expires_at >= NOW() LIMIT 1');
    if (!$sessionStmt) {
        respondIdentityAi(500, ['success' => false, 'message' => 'The verification session could not be checked.']);
    }
    $sessionStmt->bind_param('si', $sessionId, $userId);
    $sessionStmt->execute();
    $validSession = $sessionStmt->get_result()->num_rows === 1;
    $sessionStmt->close();
    if (!$validSession) {
        respondIdentityAi(403, ['success' => false, 'message' => 'This verification session is invalid or expired. Start a new one.']);
    }

    $idStmt = $conn->prepare('SELECT valid_id_front FROM users WHERE id = ? LIMIT 1');
    if (!$idStmt) {
        respondIdentityAi(500, ['success' => false, 'message' => 'Your registered ID could not be checked.']);
    }
    $idStmt->bind_param('i', $userId);
    $idStmt->execute();
    $userRow = $idStmt->get_result()->fetch_assoc();
    $idStmt->close();
    $projectRoot = realpath(__DIR__ . '/..');
    $idPath = !empty($userRow['valid_id_front'])
        ? realpath(__DIR__ . '/../' . ltrim((string)$userRow['valid_id_front'], '/\\'))
        : false;
    if (!$projectRoot || !$idPath || !str_starts_with($idPath, $projectRoot . DIRECTORY_SEPARATOR) || !is_file($idPath)) {
        respondIdentityAi(400, ['success' => false, 'message' => 'The front ID saved during registration is unavailable. Contact the barangay office to update it.']);
    }

    $idMime = mime_content_type($idPath);
    if (!in_array($idMime, ['image/jpeg', 'image/png', 'image/webp'], true) || filesize($idPath) > 5 * 1024 * 1024) {
        respondIdentityAi(400, ['success' => false, 'message' => 'The saved front ID is not a supported image. Contact the barangay office to update it.']);
    }
    $serviceCall = callIdentityAiService($idPath, $idMime, basename($idPath), $liveUploads['files']);
    if (!$serviceCall['ok']) {
        respondIdentityAi($serviceCall['http_status'], ['success' => false, 'message' => $serviceCall['message']]);
    }

    $record = recordRequestVerification($conn, $userId, $sessionId, $serviceCall['result']);
    if (!$record['ok']) {
        respondIdentityAi(500, ['success' => false, 'message' => 'The server verification result could not be saved. Please retry.']);
    }
    logIdentityAiEvent(
        $conn,
        $userId,
        $sessionId,
        'server_face_verification',
        $record['status'],
        'Server-generated face and presentation-attack results recorded.'
    );

    respondIdentityAi(200, [
        'success' => $record['status'] === 'verified',
        'status' => $record['status'],
        'face_match_score' => $record['score'],
        'liveness_score' => $record['liveness_score'],
        'message' => $record['status'] === 'verified'
            ? 'Identity verified by the server. This document request is ready to submit.'
            : $record['reason']
    ]);
}

respondIdentityAi(400, ['success' => false, 'message' => 'Unsupported identity verification action.']);
