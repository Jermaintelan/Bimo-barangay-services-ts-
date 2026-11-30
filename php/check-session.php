<?php
header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once 'config.php';

if (isset($_SESSION['user_id']) && isset($_SESSION['user_name'])) {
    $userId = (int)$_SESSION['user_id'];
    $profilePic = $_SESSION['user_profile_pic'] ?? null;

    // If profilePic is not in session, query from database
    if ($profilePic === null && $conn) {
        try {
            $stmt = $conn->prepare("SELECT * FROM users WHERE id = ? LIMIT 1");
            if ($stmt) {
                $stmt->bind_param("i", $userId);
                $stmt->execute();
                $res = $stmt->get_result();
                if ($row = $res->fetch_assoc()) {
                    $profilePic = $row['profile_pic'] ?? ($row['profile'] ?? null);
                    $_SESSION['user_profile_pic'] = $profilePic;
                }
                $stmt->close();
            }
        } catch (Exception $e) {
            // fallback
        }
    }

    echo json_encode([
        'isLoggedIn' => true,
        'userName' => $_SESSION['user_name'],
        'userId' => $_SESSION['user_id'],
        'profilePic' => $profilePic
    ]);
} else {
    echo json_encode([
        'isLoggedIn' => false
    ]);
}
exit;
?>