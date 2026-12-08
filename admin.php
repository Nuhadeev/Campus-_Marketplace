<?php
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
    exit;
}

$uid = intval($_SESSION['user_id']);
$roleCheck = $conn->query("SELECT role FROM users WHERE user_id = $uid")->fetch_assoc();
if (!$roleCheck || $roleCheck['role'] !== 'admin') {
    echo json_encode(['status' => 'error', 'message' => 'Admin access required']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $users = $conn->query("SELECT user_id, full_name, email, phone, role, status FROM users ORDER BY user_id ASC")->fetch_all(MYSQLI_ASSOC);
    $listings = $conn->query("SELECT l.*, u.full_name AS seller_name FROM listings l JOIN users u ON l.user_id = u.user_id ORDER BY l.listing_id DESC")->fetch_all(MYSQLI_ASSOC);
    $requests = $conn->query("SELECT r.*, u.full_name AS user_name FROM seller_requests r JOIN users u ON r.user_id = u.user_id ORDER BY (r.status = 'pending') DESC, r.request_id DESC")->fetch_all(MYSQLI_ASSOC);

    echo json_encode([
        'status' => 'success',
        'users' => $users,
        'listings' => $listings,
        'requests' => $requests
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    if ($action === 'decide_request') {
        $req_id = intval($_POST['request_id'] ?? 0);
        $decision = $_POST['decision'] === 'approved' ? 'approved' : 'rejected';
        $today = date('Y-m-d');

        $stmt = $conn->prepare("UPDATE seller_requests SET status = ?, reviewed_at = ? WHERE request_id = ?");
        $stmt->bind_param("ssi", $decision, $today, $req_id);
        $stmt->execute();

        if ($decision === 'approved') {
            $res = $conn->query("SELECT user_id FROM seller_requests WHERE request_id = $req_id")->fetch_assoc();
            if ($res) {
                $target_uid = intval($res['user_id']);
                $conn->query("UPDATE users SET role = 'seller' WHERE user_id = $target_uid");
            }
        }
        echo json_encode(['status' => 'success', 'message' => "Request $decision."]);
    } elseif ($action === 'toggle_block') {
        $target_uid = intval($_POST['user_id'] ?? 0);
        $res = $conn->query("SELECT full_name, status FROM users WHERE user_id = $target_uid")->fetch_assoc();
        if ($res) {
            $new_status = ($res['status'] === 'blocked') ? 'active' : 'blocked';
            $stmt = $conn->prepare("UPDATE users SET status = ? WHERE user_id = ?");
            $stmt->bind_param("si", $new_status, $target_uid);
            $stmt->execute();
            echo json_encode(['status' => 'success', 'message' => $res['full_name'] . " is now $new_status."]);
        }
    } elseif ($action === 'delete_listing') {
        $lid = intval($_POST['listing_id'] ?? 0);
        $stmt = $conn->prepare("DELETE FROM listings WHERE listing_id = ?");
        $stmt->bind_param("i", $lid);
        $stmt->execute();
        echo json_encode(['status' => 'success', 'message' => 'Listing deleted.']);
    }
}
?>
