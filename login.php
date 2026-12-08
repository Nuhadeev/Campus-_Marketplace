<?php
require_once 'config.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = strtolower(trim($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';

    $stmt = $conn->prepare("SELECT user_id, full_name, email, phone, password, role, status FROM users WHERE LOWER(email) = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();

    if (!$user || ($password !== $user['password'] && !password_verify($password, $user['password']))) {
        echo json_encode(['status' => 'error', 'message' => 'Invalid email or password.']);
        exit;
    }

    if ($user['status'] === 'blocked') {
        echo json_encode(['status' => 'error', 'message' => 'This account has been blocked by the administrator.']);
        exit;
    }

    $_SESSION['user_id'] = $user['user_id'];
    unset($user['password']);

    echo json_encode(['status' => 'success', 'user' => $user]);
}
?>
