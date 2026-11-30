<?php
header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode([
        'success' => false,
        'message' => 'User not logged in'
    ]);
    exit;
}

$userId = (int)$_SESSION['user_id'];

if (!$conn) {
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed'
    ]);
    exit;
}

// Auto-check and add profile_pic column to users table if missing
try {
    $colCheck = $conn->query("SHOW COLUMNS FROM users LIKE 'profile_pic'");
    if ($colCheck && $colCheck->num_rows === 0) {
        $conn->query("ALTER TABLE users ADD COLUMN profile_pic VARCHAR(255) NULL DEFAULT NULL AFTER email");
    }
} catch (Exception $e) {
    // Ignore schema error if column already exists
}

$stmt = $conn->prepare("SELECT * FROM users WHERE id = ? LIMIT 1");
if (!$stmt) {
    echo json_encode([
        'success' => false,
        'message' => 'Database query preparation failed: ' . $conn->error
    ]);
    exit;
}

$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

if ($result && $result->num_rows === 1) {
    $user = $result->fetch_assoc();
    
    // Remove sensitive password from response
    unset($user['password']);

    // Ensure profile picture has a valid accessible URL if present
    $profilePicUrl = null;
    if (!empty($user['profile_pic'])) {
        $profilePicUrl = $user['profile_pic'];
    } elseif (!empty($user['profile'])) {
        $profilePicUrl = $user['profile'];
    }

    echo json_encode([
        'success' => true,
        'user' => [
            'id' => $user['id'] ?? $userId,
            'firstName' => $user['first_name'] ?? '',
            'lastName' => $user['last_name'] ?? '',
            'middleName' => $user['middle_name'] ?? '',
            'suffix' => $user['suffix'] ?? '',
            'email' => $user['email'] ?? '',
            'mobilePhone' => $user['mobile_phone'] ?? '',
            'homePhone' => $user['home_phone'] ?? '',
            'birthdate' => $user['birthdate'] ?? '',
            'birthplace' => $user['birthplace'] ?? '',
            'gender' => $user['gender'] ?? '',
            'civilStatus' => $user['civil_status'] ?? '',
            'nationality' => $user['nationality'] ?? 'Filipino',
            'religion' => $user['religion'] ?? '',
            'street' => $user['street_address'] ?? ($user['street'] ?? ''),
            'barangay' => $user['barangay'] ?? 'Barangay San Rafael I',
            'city' => $user['city'] ?? 'San Jose del Monte',
            'province' => $user['province'] ?? 'Bulacan',
            'zipCode' => $user['zip_code'] ?? '3024',
            'idType' => $user['id_type'] ?? '',
            'idNumber' => $user['id_number'] ?? '',
            'validIdFront' => $user['valid_id_front'] ?? '',
            'employmentStatus' => $user['employment_status'] ?? '',
            'occupation' => $user['occupation'] ?? '',
            'sector' => $user['sector'] ?? '',
            'puroks' => $user['puroks'] ?? '',
            'profilePic' => $profilePicUrl
        ]
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'User profile not found'
    ]);
}

$stmt->close();
$conn->close();
exit;
?>

