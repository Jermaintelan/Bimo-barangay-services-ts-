<?php
header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $firstName = isset($_POST['firstName']) ? trim($_POST['firstName']) : '';
    $lastName = isset($_POST['lastName']) ? trim($_POST['lastName']) : '';
    $email = isset($_POST['email']) ? trim($_POST['email']) : '';
    $password = isset($_POST['password']) ? trim($_POST['password']) : '';

    // Validation
    if (empty($firstName)) {
        echo json_encode(['success' => false, 'message' => 'First name is required']);
        exit;
    }

    if (empty($lastName)) {
        echo json_encode(['success' => false, 'message' => 'Last name is required']);
        exit;
    }

    if (empty($email)) {
        echo json_encode(['success' => false, 'message' => 'Email is required']);
        exit;
    }

    if (empty($password)) {
        echo json_encode(['success' => false, 'message' => 'Password is required']);
        exit;
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['success' => false, 'message' => 'Invalid email format']);
        exit;
    }

    if (strlen($password) < 6) {
        echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters']);
        exit;
    }

    if (!$conn) {
        error_log('Database connection is null');
        echo json_encode(['success' => false, 'message' => 'Database connection error']);
        exit;
    }

    try {
        // Check if email already exists
        $checkEmail = "SELECT id FROM users WHERE email = ?";
        $checkStmt = $conn->prepare($checkEmail);
        
        if (!$checkStmt) {
            error_log('Prepare error (check email): ' . $conn->error);
            echo json_encode(['success' => false, 'message' => 'Database error']);
            exit;
        }

        $checkStmt->bind_param("s", $email);
        
        if (!$checkStmt->execute()) {
            error_log('Execute error (check email): ' . $checkStmt->error);
            echo json_encode(['success' => false, 'message' => 'Database query error']);
            exit;
        }

        $result = $checkStmt->get_result();
        
        if ($result->num_rows > 0) {
            $checkStmt->close();
            echo json_encode(['success' => false, 'message' => 'Email already registered']);
            exit;
        }

        $checkStmt->close();

        // Hash password
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

        // Insert new user
        $insertQuery = "INSERT INTO users (first_name, last_name, email, password, status) VALUES (?, ?, ?, ?, 'active')";
        $insertStmt = $conn->prepare($insertQuery);

        if (!$insertStmt) {
            error_log('Prepare error (insert): ' . $conn->error);
            echo json_encode(['success' => false, 'message' => 'Database error']);
            exit;
        }

        $insertStmt->bind_param("ssss", $firstName, $lastName, $email, $hashedPassword);

        if (!$insertStmt->execute()) {
            error_log('Execute error (insert): ' . $insertStmt->error);
            echo json_encode(['success' => false, 'message' => 'Failed to create account']);
            $insertStmt->close();
            exit;
        }

        error_log('User registered successfully: ' . $email);
        echo json_encode(['success' => true, 'message' => 'Registration successful! Please login.']);
        $insertStmt->close();

    } catch (Exception $e) {
        error_log('Exception: ' . $e->getMessage());
        echo json_encode(['success' => false, 'message' => 'An error occurred']);
    }

} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}

if (isset($conn)) {
    $conn->close();
}
exit;
?>