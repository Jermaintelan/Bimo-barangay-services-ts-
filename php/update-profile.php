<?php
header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Unauthorized. Please login to update your profile.'
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method'
    ]);
    exit;
}

$userId = (int)$_SESSION['user_id'];

$currentPassword = $_POST['currentPassword'] ?? '';
$newPassword = $_POST['newPassword'] ?? '';
$confirmPassword = $_POST['confirmPassword'] ?? '';
$passwordHash = null;

if ($currentPassword !== '' || $newPassword !== '' || $confirmPassword !== '') {
    if ($currentPassword === '' || $newPassword === '' || $confirmPassword === '') {
        echo json_encode([
            'success' => false,
            'message' => 'Current password, new password, and confirmation are required to change your password.'
        ]);
        exit;
    }

    if (strlen($newPassword) < 8) {
        echo json_encode([
            'success' => false,
            'message' => 'New password must be at least 8 characters.'
        ]);
        exit;
    }

    if ($newPassword !== $confirmPassword) {
        echo json_encode([
            'success' => false,
            'message' => 'New password and confirmation do not match.'
        ]);
        exit;
    }

    $passwordStmt = $conn->prepare("SELECT password FROM users WHERE id = ? LIMIT 1");
    if (!$passwordStmt) {
        echo json_encode(['success' => false, 'message' => 'Unable to verify current password.']);
        exit;
    }
    $passwordStmt->bind_param("i", $userId);
    $passwordStmt->execute();
    $passwordResult = $passwordStmt->get_result();
    $passwordRow = $passwordResult ? $passwordResult->fetch_assoc() : null;
    $passwordStmt->close();

    if (!$passwordRow || !password_verify($currentPassword, $passwordRow['password'])) {
        echo json_encode(['success' => false, 'message' => 'Current password is incorrect.']);
        exit;
    }

    $passwordHash = password_hash($newPassword, PASSWORD_DEFAULT);
}

if (!$conn) {
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed'
    ]);
    exit;
}

// 1. Discover all existing columns in users table
$existingColumns = [];
try {
    $colRes = $conn->query("SHOW COLUMNS FROM users");
    if ($colRes) {
        while ($row = $colRes->fetch_assoc()) {
            $existingColumns[strtolower($row['Field'])] = true;
        }
    }
} catch (Exception $e) {
    error_log("Error inspecting columns: " . $e->getMessage());
}

// 2. Ensure profile photo column exists (profile or profile_pic)
$profileCol = 'profile_pic';
if (isset($existingColumns['profile'])) {
    $profileCol = 'profile';
} elseif (isset($existingColumns['profile_pic'])) {
    $profileCol = 'profile_pic';
} else {
    // Add profile_pic column if missing
    try {
        $conn->query("ALTER TABLE users ADD COLUMN profile_pic VARCHAR(255) NULL DEFAULT NULL");
        $existingColumns['profile_pic'] = true;
        $profileCol = 'profile_pic';
    } catch (Exception $e) {
        $profileCol = 'profile_pic';
    }
}

// 3. Define mapping of form fields to candidate database column names
$fieldMappings = [
    'first_name'     => trim($_POST['firstName'] ?? ''),
    'last_name'      => trim($_POST['lastName'] ?? ''),
    'middle_name'    => trim($_POST['middleName'] ?? ''),
    'suffix'         => trim($_POST['suffix'] ?? ''),
    'mobile_phone'   => trim($_POST['mobilePhone'] ?? ''),
    'home_phone'     => trim($_POST['homePhone'] ?? ''),
    'birthdate'      => trim($_POST['birthdate'] ?? ''),
    'birthplace'     => trim($_POST['birthplace'] ?? ''),
    'gender'         => trim($_POST['gender'] ?? ''),
    'civil_status'   => trim($_POST['civilStatus'] ?? ''),
    'nationality'    => trim($_POST['nationality'] ?? 'Filipino'),
    'religion'       => trim($_POST['religion'] ?? ''),
    'street_address' => trim($_POST['street'] ?? ''),
    'street'         => trim($_POST['street'] ?? ''),
    'barangay'       => trim($_POST['barangay'] ?? ''),
    'city'           => trim($_POST['city'] ?? ''),
    'province'       => trim($_POST['province'] ?? ''),
    'zip_code'       => trim($_POST['zipCode'] ?? ''),
    'id_type'        => trim($_POST['idType'] ?? ''),
    'id_number'      => trim($_POST['idNumber'] ?? ''),
    'employment_status' => trim($_POST['employmentStatus'] ?? ''),
    'occupation'     => trim($_POST['occupation'] ?? '')
];

$mobilePhoneDigits = preg_replace('/\D+/', '', $fieldMappings['mobile_phone']);
if (!preg_match('/^09\d{9}$/', $mobilePhoneDigits)) {
    echo json_encode(['success' => false, 'message' => 'Enter a valid mobile number in the format 09XX-XXX-YYYY.']);
    exit;
}
$fieldMappings['mobile_phone'] = substr($mobilePhoneDigits, 0, 4) . '-' . substr($mobilePhoneDigits, 4, 3) . '-' . substr($mobilePhoneDigits, 7, 4);

// Validation
$firstName = $fieldMappings['first_name'];
$lastName  = $fieldMappings['last_name'];
if (empty($firstName) || empty($lastName)) {
    echo json_encode([
        'success' => false,
        'message' => 'First name and last name are required.'
    ]);
    exit;
}

$employmentStatus = $fieldMappings['employment_status'];
if (!in_array($employmentStatus, ['', 'unemployed', 'student', 'employed'], true)) {
    echo json_encode(['success' => false, 'message' => 'Please select a valid employment status.']);
    exit;
}

if ($employmentStatus === 'employed' && $fieldMappings['occupation'] === '') {
    echo json_encode(['success' => false, 'message' => 'Occupation is required for employed residents.']);
    exit;
}

if ($employmentStatus !== 'employed') {
    $fieldMappings['occupation'] = '';
}

// 4. Handle Profile Picture Upload
$profilePicPath = null;
$uploadedFile = null;
if (isset($_FILES['profilePic']) && $_FILES['profilePic']['error'] === UPLOAD_ERR_OK) {
    $uploadedFile = $_FILES['profilePic'];
} elseif (isset($_FILES['profile_pic']) && $_FILES['profile_pic']['error'] === UPLOAD_ERR_OK) {
    $uploadedFile = $_FILES['profile_pic'];
} elseif (isset($_FILES['profile']) && $_FILES['profile']['error'] === UPLOAD_ERR_OK) {
    $uploadedFile = $_FILES['profile'];
}

if ($uploadedFile) {
    $fileTmpPath = $uploadedFile['tmp_name'];
    $fileName    = $uploadedFile['name'];
    $fileSize    = $uploadedFile['size'];

    // Validate size (max 5MB)
    if ($fileSize > 5 * 1024 * 1024) {
        echo json_encode([
            'success' => false,
            'message' => 'Profile picture must not exceed 5MB.'
        ]);
        exit;
    }

    // Validate file extension
    $fileExtension = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
    $allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

    if (!in_array($fileExtension, $allowedExtensions)) {
        echo json_encode([
            'success' => false,
            'message' => 'Only JPG, JPEG, PNG, WEBP, and GIF images are allowed.'
        ]);
        exit;
    }

    // Validate MIME type
    $allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mimeType = finfo_file($finfo, $fileTmpPath);
    finfo_close($finfo);

    if (!in_array($mimeType, $allowedMimes)) {
        echo json_encode([
            'success' => false,
            'message' => 'Invalid image format uploaded.'
        ]);
        exit;
    }

    // Upload Directory
    $uploadDir = __DIR__ . '/../uploads/profile_pics/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    $newFileName = 'avatar_' . $userId . '_' . time() . '.' . $fileExtension;
    $destPath = $uploadDir . $newFileName;

    if (move_uploaded_file($fileTmpPath, $destPath)) {
        $profilePicPath = 'uploads/profile_pics/' . $newFileName;
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Failed to save uploaded picture. Please check directory permissions.'
        ]);
        exit;
    }
}

// 5. Ensure missing columns are safely created in users table if needed
$columnsToAdd = [
    'middle_name'    => 'VARCHAR(100) NULL',
    'suffix'         => 'VARCHAR(20) NULL',
    'mobile_phone'   => 'VARCHAR(30) NULL',
    'home_phone'     => 'VARCHAR(30) NULL',
    'birthdate'      => 'VARCHAR(50) NULL',
    'birthplace'     => 'VARCHAR(150) NULL',
    'gender'         => 'VARCHAR(20) NULL',
    'civil_status'   => 'VARCHAR(30) NULL',
    'nationality'    => 'VARCHAR(50) NULL',
    'religion'       => 'VARCHAR(50) NULL',
    'street_address' => 'VARCHAR(255) NULL',
    'barangay'       => 'VARCHAR(100) NULL',
    'city'           => 'VARCHAR(100) NULL',
    'province'       => 'VARCHAR(100) NULL',
    'zip_code'       => 'VARCHAR(20) NULL',
    'id_type'        => 'VARCHAR(50) NULL',
    'id_number'      => 'VARCHAR(100) NULL',
    'employment_status' => 'VARCHAR(20) NULL',
    'occupation'     => 'VARCHAR(100) NULL'
];

foreach ($columnsToAdd as $colName => $colDef) {
    if (!isset($existingColumns[$colName])) {
        // Special case: check street vs street_address
        if ($colName === 'street_address' && isset($existingColumns['street'])) {
            continue;
        }
        try {
            $conn->query("ALTER TABLE users ADD COLUMN `$colName` $colDef");
            $existingColumns[$colName] = true;
        } catch (Exception $e) {
            // Ignore error
        }
    }
}

// 6. Build dynamic UPDATE SQL based on available columns
$setClauses = [];
$paramTypes = "";
$paramValues = [];

foreach ($fieldMappings as $col => $val) {
    // Handle street / street_address alias
    if ($col === 'street' && !isset($existingColumns['street']) && isset($existingColumns['street_address'])) {
        continue;
    }
    if ($col === 'street_address' && !isset($existingColumns['street_address']) && isset($existingColumns['street'])) {
        $col = 'street';
    }

    if (isset($existingColumns[$col])) {
        $setClauses[] = "`$col` = ?";
        $paramTypes .= "s";
        $paramValues[] = $val;
    }
}

// Add profile picture column to query if uploaded
if ($profilePicPath !== null) {
    $setClauses[] = "`$profileCol` = ?";
    $paramTypes .= "s";
    $paramValues[] = $profilePicPath;
}

if ($passwordHash !== null) {
    $setClauses[] = "`password` = ?";
    $paramTypes .= "s";
    $paramValues[] = $passwordHash;
}

if (empty($setClauses)) {
    echo json_encode([
        'success' => false,
        'message' => 'No valid columns to update.'
    ]);
    exit;
}

$updateSql = "UPDATE users SET " . implode(", ", $setClauses) . " WHERE id = ?";
$paramTypes .= "i";
$paramValues[] = $userId;

$stmt = $conn->prepare($updateSql);
if (!$stmt) {
    echo json_encode([
        'success' => false,
        'message' => 'Database prepare failed: ' . $conn->error
    ]);
    exit;
}

// Dynamic bind_param
$bindParams = array_merge([$paramTypes], $paramValues);
$refs = [];
foreach ($bindParams as $key => $value) {
    $refs[$key] = &$bindParams[$key];
}
call_user_func_array([$stmt, 'bind_param'], $refs);

if ($stmt->execute()) {
    $fullName = trim($firstName . ' ' . $lastName);
    $_SESSION['user_name'] = $fullName;

    if ($profilePicPath !== null) {
        $_SESSION['user_profile_pic'] = $profilePicPath;

        $fileStmt = $conn->prepare("INSERT INTO uploaded_files (user_id, file_type, stored_path, original_name, mime_type) VALUES (?, 'profile_pic', ?, ?, ?) ON DUPLICATE KEY UPDATE stored_path = VALUES(stored_path), original_name = VALUES(original_name), mime_type = VALUES(mime_type), updated_at = CURRENT_TIMESTAMP");
        if ($fileStmt) {
            $originalName = isset($_FILES['profilePic']) ? $_FILES['profilePic']['name'] : (isset($_FILES['profile_pic']) ? $_FILES['profile_pic']['name'] : ($_FILES['profile']['name'] ?? 'profile_pic'));
            $mimeType = isset($_FILES['profilePic']) ? mime_content_type($_FILES['profilePic']['tmp_name']) : (isset($_FILES['profile_pic']) ? mime_content_type($_FILES['profile_pic']['tmp_name']) : (isset($_FILES['profile']) ? mime_content_type($_FILES['profile']['tmp_name']) : 'image/jpeg'));
            $fileStmt->bind_param("isss", $userId, $profilePicPath, $originalName, $mimeType);
            $fileStmt->execute();
            $fileStmt->close();
        }
    } else {
        // Query active profile pic
        $checkPic = $conn->query("SELECT `$profileCol` FROM users WHERE id = $userId LIMIT 1");
        if ($checkPic && $row = $checkPic->fetch_assoc()) {
            $profilePicPath = $row[$profileCol] ?? null;
            if ($profilePicPath) {
                $_SESSION['user_profile_pic'] = $profilePicPath;
            }
        }
    }

    echo json_encode([
        'success' => true,
        'message' => 'Profile updated successfully!',
        'user' => [
            'userName'   => $fullName,
            'firstName'  => $firstName,
            'lastName'   => $lastName,
            'profilePic' => $profilePicPath
        ]
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Database update error: ' . $stmt->error
    ]);
}

$stmt->close();
$conn->close();
exit;
?>
