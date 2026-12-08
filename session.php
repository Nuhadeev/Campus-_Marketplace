<?php
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['status' => 'guest', 'user' => null]);
    exit;
}

$uid = intval($_SESSION['user_id']);
$stmt = $conn->prepare("SELECT user_id, full_name, email, phone, role, status FROM users WHERE user_id = ?");
$stmt->bind_param("i", $uid);
$stmt->execute();
$user = $stmt->get_result()->fetch_assoc();

if (!$user || $user['status'] === 'blocked') {
    session_unset();
    session_destroy();
    echo json_encode(['status' => 'guest', 'user' => null]);
    exit;
}

echo json_encode(['status' => 'authenticated', 'user' => $user]);
?>
