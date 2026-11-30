<?php

header('Content-Type: application/json');

error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/send-phpmailer.php';



// CHECK REQUEST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {

    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method'
    ]);

    exit;
}



// GET EMAIL
$email = trim($_POST['email'] ?? '');



// VALIDATE EMAIL
if (empty($email)) {

    echo json_encode([
        'success' => false,
        'message' => 'Email is required'
    ]);

    exit;
}


if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {

    echo json_encode([
        'success' => false,
        'message' => 'Invalid email format'
    ]);

    exit;
}



// CHECK IF EMAIL ALREADY EXISTS
$checkStmt = $conn->prepare(
    "SELECT id FROM users WHERE email = ? LIMIT 1"
);

if (!$checkStmt) {

    error_log('Prepare error: ' . $conn->error);

    echo json_encode([
        'success' => false,
        'message' => 'Database error'
    ]);

    exit;
}


$checkStmt->bind_param("s", $email);

$checkStmt->execute();

$result = $checkStmt->get_result();


if ($result->num_rows > 0) {

    $checkStmt->close();

    echo json_encode([
        'success' => false,
        'message' => 'Email already registered'
    ]);

    exit;
}

$checkStmt->close();


// DELETE OLD VERIFICATION CODES
$deleteOld = $conn->prepare(
    "DELETE FROM email_verifications WHERE email = ?"
);

if ($deleteOld) {

    $deleteOld->bind_param("s", $email);

    $deleteOld->execute();

    $deleteOld->close();
}


// GENERATE 6-DIGIT VERIFICATION CODE
$verificationCode = str_pad(
    random_int(0, 999999),
    6,
    '0',
    STR_PAD_LEFT
);


// EXPIRATION
$expiresAt = date(
    'Y-m-d H:i:s',
    strtotime('+10 minutes')
);



// SAVE CODE TO DATABASE
$stmt = $conn->prepare(
    "INSERT INTO email_verifications
    (email, verification_code, expires_at, is_verified)
    VALUES (?, ?, ?, 0)"
);


if (!$stmt) {

    error_log(
        'Prepare error: ' . $conn->error
    );

    echo json_encode([
        'success' => false,
        'message' => 'Database error'
    ]);

    exit;
}


$stmt->bind_param(
    "sss",
    $email,
    $verificationCode,
    $expiresAt
);


if (!$stmt->execute()) {

    error_log(
        'Database insert error: ' . $stmt->error
    );

    $stmt->close();

    echo json_encode([
        'success' => false,
        'message' => 'Failed to create verification code'
    ]);

    exit;
}


$stmt->close();



// SEND EMAIL USING PHPMailer
$mailSent = sendVerificationEmail(
    $email,
    $verificationCode
);


// CHECK EMAIL RESULT
if ($mailSent) {

    echo json_encode([
        'success' => true,
        'message' =>
            'Verification code sent to your email. Please check your inbox.',
        'codeRequested' => true
    ]);

} else {

    // Remove code if email failed
    $deleteFailed = $conn->prepare(
        "DELETE FROM email_verifications WHERE email = ?"
    );

    if ($deleteFailed) {

        $deleteFailed->bind_param(
            "s",
            $email
        );

        $deleteFailed->execute();

        $deleteFailed->close();
    }


    echo json_encode([
        'success' => false,
        'message' =>
            'Unable to send verification email. Please try again.'
    ]);
}


$conn->close();

exit;

?>