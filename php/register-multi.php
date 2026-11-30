<?php

header('Content-Type: application/json');

error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once 'config.php';

function findDuplicateFaceDescriptor($conn, $faceDescriptor) {
    $existingDescriptors = $conn->query("SELECT face_descriptor FROM users WHERE face_descriptor IS NOT NULL AND face_descriptor <> ''");
    if (!$existingDescriptors) {
        error_log('Face duplicate check failed: ' . $conn->error);
        return null;
    }

    foreach ($existingDescriptors as $descriptorRow) {
        $existingDescriptor = json_decode($descriptorRow['face_descriptor'], true);
        if (!is_array($existingDescriptor) || count($existingDescriptor) !== 128) {
            continue;
        }
        $squaredDistance = 0.0;
        foreach ($faceDescriptor as $index => $value) {
            $difference = (float)$value - (float)$existingDescriptor[$index];
            $squaredDistance += $difference * $difference;
        }
        if (sqrt($squaredDistance) <= 0.55) {
            return true;
        }
    }

    return false;
}

$duplicateMessage = 'This face or ID is already associated with a resident account, so we cannot create another account. Please contact Barangay staff to verify your identity and review your existing account. If the previous account needs to be removed, staff will assist you with that process before you register again.';


// REQUEST METHOD
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {

    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method'
    ]);

    exit;
}



// GET FORM DATA
$firstName   = trim($_POST['firstName'] ?? '');
$lastName    = trim($_POST['lastName'] ?? '');
$middleName  = trim($_POST['middleName'] ?? '');
$suffix      = trim($_POST['suffix'] ?? '');

$birthdate   = trim($_POST['birthdate'] ?? '');
$birthplace  = trim($_POST['birthplace'] ?? '');

$gender      = trim($_POST['gender'] ?? '');
$civilStatus = trim($_POST['civilStatus'] ?? '');

$nationality = trim($_POST['nationality'] ?? '');
$religion    = trim($_POST['religion'] ?? '');

$street      = trim($_POST['street'] ?? '');
$barangay    = trim($_POST['barangay'] ?? '');
$city        = trim($_POST['city'] ?? '');
$province    = trim($_POST['province'] ?? '');
$zipCode     = trim($_POST['zipCode'] ?? '');

$homePhone   = trim($_POST['homePhone'] ?? '');

$idType      = trim($_POST['idType'] ?? '');
$idNumber    = trim($_POST['idNumber'] ?? '');

$occupation  = trim($_POST['occupation'] ?? '');
$employmentStatus = trim($_POST['employmentStatus'] ?? '');
$email       = trim($_POST['email'] ?? '');
$password    = $_POST['password'] ?? '';
$mobilePhone = trim($_POST['mobilePhone'] ?? '');

$validIdFrontPath = '';
$validIdBackPath = '';
$faceMatchPassed = false;
$faceMatchScore = false;
$verificationToken = trim((string)($_POST['ai_verification_token'] ?? ''));
$registrationAiVerification = $_SESSION['registration_ai_verification'] ?? null;
$faceDescriptor = json_decode($_POST['face_descriptor'] ?? '', true);

if (!is_array($faceDescriptor) || count($faceDescriptor) !== 128) {
    echo json_encode(['success' => false, 'message' => 'Face verification data is missing. Please complete the face check again.']);
    exit;
}
$faceDescriptor = array_values($faceDescriptor);

foreach ($faceDescriptor as $value) {
    if (!is_numeric($value) || !is_finite((float)$value)) {
        echo json_encode(['success' => false, 'message' => 'Face verification data is invalid. Please complete the face check again.']);
        exit;
    }
}
$faceDescriptorJson = json_encode(array_values(array_map('floatval', $faceDescriptor)));

if (($_POST['action'] ?? '') === 'check_face_duplicate') {
    $faceDescriptorColumn = $conn->query("SHOW COLUMNS FROM users LIKE 'face_descriptor'");
    if (!$faceDescriptorColumn || ($faceDescriptorColumn->num_rows === 0 && !$conn->query('ALTER TABLE users ADD COLUMN face_descriptor LONGTEXT NULL'))) {
        error_log('Unable to prepare face duplicate check: ' . $conn->error);
        echo json_encode([
            'success' => false,
            'message' => 'We could not verify your face against existing resident accounts. Please try again later or contact Barangay staff for assistance.'
        ]);
        exit;
    }

    $hasDuplicateFace = findDuplicateFaceDescriptor($conn, $faceDescriptor);
    if ($hasDuplicateFace === null) {
        echo json_encode([
            'success' => false,
            'message' => 'We could not verify your face against existing resident accounts. Please try again later or contact Barangay staff for assistance.'
        ]);
        exit;
    }
    if ($hasDuplicateFace) {
        echo json_encode(['success' => false, 'message' => $duplicateMessage]);
        exit;
    }

    echo json_encode(['success' => true, 'message' => 'No matching resident account was found.']);
    exit;
}

$validateIdUpload = function ($file) {
    if (!isset($file) || $file['error'] !== UPLOAD_ERR_OK || $file['size'] <= 0 || $file['size'] > 5 * 1024 * 1024) {
        return false;
    }
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);
    return in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true);
};

$frontMime = '';
$backMime = '';

$uploadDir = __DIR__ . '/../uploads/requirements';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

if ($validateIdUpload($_FILES['idFrontImage'] ?? null)) {
    $frontTmp = $_FILES['idFrontImage']['tmp_name'];
    $frontMime = mime_content_type($frontTmp);
    $frontName = time() . '_front_' . preg_replace('/[^A-Za-z0-9._-]+/', '_', basename($_FILES['idFrontImage']['name']));
    $frontTarget = $uploadDir . '/' . $frontName;
    if (move_uploaded_file($frontTmp, $frontTarget)) {
        $validIdFrontPath = 'uploads/requirements/' . $frontName;
    }
}

if ($validateIdUpload($_FILES['idBackImage'] ?? null)) {
    $backTmp = $_FILES['idBackImage']['tmp_name'];
    $backMime = mime_content_type($backTmp);
    $backName = time() . '_back_' . preg_replace('/[^A-Za-z0-9._-]+/', '_', basename($_FILES['idBackImage']['name']));
    $backTarget = $uploadDir . '/' . $backName;
    if (move_uploaded_file($backTmp, $backTarget)) {
        $validIdBackPath = 'uploads/requirements/' . $backName;
    }
}

if ($validIdFrontPath === '' || $validIdBackPath === '') {
    echo json_encode([
        'success' => false,
        'message' => 'Both valid ID images must be uploaded successfully.'
    ]);
    exit;
}

$frontImageHash = isset($frontTarget) && is_file($frontTarget) ? hash_file('sha256', $frontTarget) : '';
$verificationIsValid = is_array($registrationAiVerification)
    && $verificationToken !== ''
    && hash_equals((string)($registrationAiVerification['token'] ?? ''), $verificationToken)
    && !empty($registrationAiVerification['expires_at'])
    && (int)$registrationAiVerification['expires_at'] >= time()
    && $frontImageHash !== ''
    && hash_equals((string)($registrationAiVerification['id_sha256'] ?? ''), $frontImageHash)
    && (int)($registrationAiVerification['face_match_score'] ?? 0) >= 80
    && (int)($registrationAiVerification['face_match_score'] ?? 0) <= 100
    && (int)($registrationAiVerification['liveness_score'] ?? 0) >= 50;
if (!$verificationIsValid || ($_POST['agreeTerms'] ?? '') !== 'on' || ($_POST['identity_notice_acknowledged'] ?? '') !== '1') {
    echo json_encode([
        'success' => false,
        'message' => 'Complete server-side face verification and accept the Terms and Conditions before creating the account.'
    ]);
    exit;
}

$formatPhone = static function ($phone) {
    $digits = preg_replace('/\D+/', '', $phone);
    if (!preg_match('/^09\d{9}$/', $digits)) {
        return false;
    }
    return substr($digits, 0, 4) . '-' . substr($digits, 4, 3) . '-' . substr($digits, 7, 4);
};

$homePhone = $formatPhone($homePhone);
$mobilePhone = $formatPhone($mobilePhone);
if ($homePhone === false || $mobilePhone === false) {
    echo json_encode(['success' => false, 'message' => 'Enter valid home and mobile phone numbers in the format 09XX-XXX-YYYY.']);
    exit;
}

// REQUIRED FIELDS
if (
    $firstName === '' ||
    $lastName === '' ||
    $birthdate === '' ||
    $gender === '' ||
    $civilStatus === '' ||
    $street === '' ||
    $barangay === '' ||
    $city === '' ||
    $province === '' ||
    $idType === '' ||
    $idNumber === '' ||
    !in_array($employmentStatus, ['unemployed', 'student', 'employed'], true) ||
    ($employmentStatus === 'employed' && $occupation === '') ||
    $email === '' ||
    $password === '' ||
    $mobilePhone === '' ||
    $validIdFrontPath === '' ||
    $validIdBackPath === ''
) {

    echo json_encode([
        'success' => false,
        'message' => 'Required fields are missing or ID images were not uploaded.'
    ]);

    exit;
}

if ($employmentStatus !== 'employed') {
    $occupation = '';
}



// EMAIL VALIDATION
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {

    echo json_encode([
        'success' => false,
        'message' => 'Invalid email address'
    ]);

    exit;
}



// PASSWORD VALIDATION
if (strlen($password) < 8) {

    echo json_encode([
        'success' => false,
        'message' => 'Password must be at least 8 characters'
    ]);

    exit;
}



// CHECK EMAIL VERIFICATION
$checkVerified = $conn->prepare("
    SELECT id
    FROM email_verifications
    WHERE email = ?
    AND is_verified = 1
    ORDER BY id DESC
    LIMIT 1
");


if (!$checkVerified) {

    error_log(
        'Verification prepare error: ' .
        $conn->error
    );

    echo json_encode([
        'success' => false,
        'message' => 'Database error while checking email verification'
    ]);

    exit;
}


$checkVerified->bind_param(
    "s",
    $email
);

$checkVerified->execute();

$verifiedResult =
    $checkVerified->get_result();


if ($verifiedResult->num_rows === 0) {

    $checkVerified->close();

    echo json_encode([
        'success' => false,
        'message' => 'Email has not been verified'
    ]);

    exit;
}

$checkVerified->close();



// CHECK EXISTING EMAIL
$checkEmail = $conn->prepare("
    SELECT id
    FROM users
    WHERE email = ?
    LIMIT 1
");


if (!$checkEmail) {

    error_log(
        'Email check prepare error: ' .
        $conn->error
    );

    echo json_encode([
        'success' => false,
        'message' => 'Database error while checking email'
    ]);

    exit;
}


$checkEmail->bind_param(
    "s",
    $email
);

$checkEmail->execute();

$emailResult =
    $checkEmail->get_result();


if ($emailResult->num_rows > 0) {

    $checkEmail->close();

    echo json_encode([
        'success' => false,
        'message' => 'Email already registered'
    ]);

    exit;
}

$checkEmail->close();


// HASH PASSWORD
$hashedPassword =
    password_hash(
        $password,
        PASSWORD_DEFAULT
    );



$alterSql = [];
foreach (['valid_id_front', 'valid_id_back', 'face_descriptor'] as $column) {
    $exists = $conn->query("SHOW COLUMNS FROM users LIKE '$column'");
    if ($exists && $exists->num_rows === 0) {
        $columnType = $column === 'face_descriptor' ? 'LONGTEXT' : 'VARCHAR(255)';
        $alterSql[] = "ALTER TABLE users ADD COLUMN `$column` $columnType NULL";
    }
}

foreach ($alterSql as $sqlAlter) {
    $conn->query($sqlAlter);
}

$employmentStatusColumn = $conn->query("SHOW COLUMNS FROM users LIKE 'employment_status'");
if ($employmentStatusColumn && $employmentStatusColumn->num_rows === 0) {
    $conn->query("ALTER TABLE users ADD COLUMN employment_status VARCHAR(20) NULL AFTER occupation");
}

$duplicateId = $conn->prepare('SELECT id FROM users WHERE id_number = ? LIMIT 1');
if ($duplicateId) {
    $duplicateId->bind_param('s', $idNumber);
    $duplicateId->execute();
    $duplicateIdResult = $duplicateId->get_result();
    $hasDuplicateId = $duplicateIdResult && $duplicateIdResult->num_rows > 0;
    $duplicateId->close();
    if ($hasDuplicateId) {
        echo json_encode(['success' => false, 'message' => $duplicateMessage]);
        exit;
    }
}

$hasDuplicateFace = findDuplicateFaceDescriptor($conn, $faceDescriptor);
if ($hasDuplicateFace === null) {
    echo json_encode([
        'success' => false,
        'message' => 'We could not verify your face against existing resident accounts. Please try again later or contact Barangay staff for assistance.'
    ]);
    exit;
}
if ($hasDuplicateFace) {
    echo json_encode(['success' => false, 'message' => $duplicateMessage]);
    exit;
}

// INSERT USER
$sql = "
INSERT INTO users (
    first_name,
    last_name,
    middle_name,
    suffix,
    birthdate,
    birthplace,
    gender,
    civil_status,
    nationality,
    religion,
    street_address,
    barangay,
    city,
    province,
    zip_code,
    home_phone,
    id_type,
    id_number,
    occupation,
    employment_status,
    valid_id_front,
    valid_id_back,
    face_descriptor,
    email,
    password,
    mobile_phone,
    status
)
VALUES (
    ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?, ?, ?,
    'active'
)
";


$stmt = $conn->prepare($sql);



// CHECK PREPARE ERROR
if (!$stmt) {

    // IMPORTANT:
    // This will tell us the REAL MySQL error.

    error_log(
        'REGISTRATION SQL ERROR: ' .
        $conn->error
    );

    echo json_encode([
        'success' => false,
        'message' => 'Database error while preparing registration.',
        'debug' => $conn->error
    ]);

    $conn->close();

    exit;
}



// BIND PARAMETERS
$stmt->bind_param(
    "ssssssssssssssssssssssssss",

    $firstName,
    $lastName,
    $middleName,
    $suffix,
    $birthdate,
    $birthplace,
    $gender,
    $civilStatus,
    $nationality,
    $religion,
    $street,
    $barangay,
    $city,
    $province,
    $zipCode,
    $homePhone,
    $idType,
    $idNumber,
    $occupation,
    $employmentStatus,
    $validIdFrontPath,
    $validIdBackPath,
    $faceDescriptorJson,
    $email,
    $hashedPassword,
    $mobilePhone
);



// EXECUTE
if (!$stmt->execute()) {

    error_log(
        'REGISTRATION EXECUTE ERROR: ' .
        $stmt->error
    );

    echo json_encode([
        'success' => false,
        'message' => 'Registration failed.',
        'debug' => $stmt->error
    ]);

    $stmt->close();
    $conn->close();

    exit;
}



// SUCCESS
$userId = $stmt->insert_id;
unset($_SESSION['registration_ai_verification']);

$fileInsert = $conn->prepare("INSERT INTO uploaded_files (user_id, file_type, stored_path, original_name, mime_type) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE stored_path = VALUES(stored_path), original_name = VALUES(original_name), mime_type = VALUES(mime_type), updated_at = CURRENT_TIMESTAMP");
if ($fileInsert) {
    $types = ['valid_id_front' => 'Front ID', 'valid_id_back' => 'Back ID'];
    foreach ($types as $type => $label) {
        $path = $type === 'valid_id_front' ? $validIdFrontPath : $validIdBackPath;
        $originalName = $type === 'valid_id_front' ? $_FILES['idFrontImage']['name'] : $_FILES['idBackImage']['name'];
        $mime = $type === 'valid_id_front' ? $frontMime : $backMime;
        $fileInsert->bind_param("issss", $userId, $type, $path, $originalName, $mime);
        $fileInsert->execute();
    }
    $fileInsert->close();
}

$stmt->close();
$conn->close();


echo json_encode([
    'success' => true,
    'message' => 'Registration successful',
    'user_id' => $userId
]);

exit;

?>