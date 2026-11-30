<?php
require __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');

try {
    $result = $conn->query(
        "SELECT id, title, content, created_at
         FROM announcements
         ORDER BY created_at DESC, id DESC
         LIMIT 3"
    );

    $announcements = [];

    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $announcements[] = [
                'id' => (int)($row['id'] ?? 0),
                'title' => $row['title'] ?? 'Barangay Announcement',
                'content' => $row['content'] ?? '',
                'created_at' => $row['created_at'] ?? null,
            ];
        }
    }

    echo json_encode([
        'success' => true,
        'announcements' => $announcements,
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Unable to load announcements.',
        'error' => $e->getMessage(),
    ]);
}
