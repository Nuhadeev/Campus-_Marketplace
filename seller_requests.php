<?php
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
    exit;
}

$uid = intval($_SESSION['user_id']);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $conn->prepare("SELECT * FROM seller_requests WHERE user_id = ? ORDER BY request_id DESC LIMIT 1");
    $stmt->bind_param("i", $uid);
    $stmt->execute();
    $req = $stmt->get_result()->fetch_assoc();
    echo json_encode(['status' => 'success', 'request' => $req]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $message = trim($_POST['message'] ?? '');
    if (strlen($message) < 10) {
        echo json_encode(['status' => 'error', 'message' => 'Message must be at least 10 characters.']);
        exit;
    }

    $today = date('Y-m-d');
    $stmt = $conn->prepare("INSERT INTO seller_requests (user_id, message, status, requested_at) VALUES (?, ?, 'pending', ?)");
    $stmt->bind_param("iss", $uid, $message, $today);

    if ($stmt->execute()) {
        echo json_encode(['status' => 'success', 'message' => 'Request sent. The administrator will review it.']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Failed to send request.']);
    }
}
?>
