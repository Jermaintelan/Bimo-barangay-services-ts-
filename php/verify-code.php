<?php

header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method'
    ]);
    exit;
}

$email = trim($_POST['email'] ?? '');
$code  = trim($_POST['code'] ?? '');



// VALIDATE INPUT
if ($email === '' || $code === '') {
    echo json_encode([
        'success' => false,
        'message' => 'Email and verification code are required'
    ]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid email address'
    ]);
    exit;
}

if (!preg_match('/^\d{6}$/', $code)) {
    echo json_encode([
        'success' => false,
        'message' => 'Verification code must be 6 digits'
    ]);
    exit;
}



// FIND VERIFICATION RECORD
$stmt = $conn->prepare("
    SELECT 
        id,
        email,
        verification_code,
        expires_at,
        is_verified
    FROM email_verifications
    WHERE email = ?
    ORDER BY id DESC
    LIMIT 1
");

if (!$stmt) {
    error_log('Prepare error: ' . $conn->error);

    echo json_encode([
        'success' => false,
        'message' => 'Database error'
    ]);
    exit;
}

$stmt->bind_param("s", $email);
$stmt->execute();

$result = $stmt->get_result();



// NO RECORD FOUND
if ($result->num_rows === 0) {

    $stmt->close();
    $conn->close();

    echo json_encode([
        'success' => false,
        'message' => 'No verification code found for this email'
    ]);

    exit;
}


$row = $result->fetch_assoc();

$stmt->close();



// DEBUG INFORMATION
error_log(
    'VERIFY ATTEMPT: ' .
    'Email=' . $email .
    ' | EnteredCode=' . $code .
    ' | DBCode=' . $row['verification_code'] .
    ' | Expires=' . $row['expires_at'] .
    ' | Verified=' . $row['is_verified']
);


// CHECK IF ALREADY VERIFIED
if ((int)$row['is_verified'] === 1) {

    $conn->close();

    echo json_encode([
        'success' => false,
        'message' => 'This verification code has already been used'
    ]);

    exit;
}



// CHECK CODE
if ((string)$row['verification_code'] !== (string)$code) {

    $conn->close();

    echo json_encode([
        'success' => false,
        'message' => 'Invalid verification code'
    ]);

    exit;
}



// CHECK EXPIRATION
if (strtotime($row['expires_at']) < time()) {

    $conn->close();

    echo json_encode([
        'success' => false,
        'message' => 'Verification code has expired'
    ]);

    exit;
}



// MARK AS VERIFIED
$updateStmt = $conn->prepare("
    UPDATE email_verifications
    SET is_verified = 1
    WHERE id = ?
");

if (!$updateStmt) {

    error_log(
        'Update prepare error: ' . $conn->error
    );

    $conn->close();

    echo json_encode([
        'success' => false,
        'message' => 'Unable to verify email'
    ]);

    exit;
}

$updateStmt->bind_param(
    "i",
    $row['id']
);

if (!$updateStmt->execute()) {

    error_log(
        'Update execute error: ' .
        $updateStmt->error
    );

    $updateStmt->close();
    $conn->close();

    echo json_encode([
        'success' => false,
        'message' => 'Unable to update verification status'
    ]);

    exit;
}

$updateStmt->close();
$conn->close();



// SUCCESS
echo json_encode([
    'success' => true,
    'message' => 'Email verified successfully'
]);

exit;
?>