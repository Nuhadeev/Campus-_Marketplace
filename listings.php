<?php
require_once 'config.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (isset($_GET['id'])) {
        $id = intval($_GET['id']);
        $stmt = $conn->prepare("SELECT l.*, u.full_name AS seller_name, u.phone AS seller_phone, u.email AS seller_email, c.name AS category_name, c.icon AS category_icon FROM listings l JOIN users u ON l.user_id = u.user_id JOIN categories c ON l.category_id = c.category_id WHERE l.listing_id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        echo json_encode($row ? ['status' => 'success', 'listing' => $row] : ['status' => 'error', 'message' => 'Item not found.']);
        exit;
    }

    $categories = $conn->query("SELECT * FROM categories ORDER BY category_id ASC")->fetch_all(MYSQLI_ASSOC);

    $query = "SELECT l.*, u.full_name AS seller_name, c.name AS category_name, c.icon AS category_icon FROM listings l JOIN users u ON l.user_id = u.user_id JOIN categories c ON l.category_id = c.category_id WHERE l.status = 'active' AND u.status = 'active'";
    $params = [];
    $types = "";

    $cat = $_GET['category'] ?? '';
    $search = trim($_GET['search'] ?? '');
    $sort = $_GET['sort'] ?? 'new';

    if ($cat !== '') {
        $query .= " AND l.category_id = ?";
        $params[] = intval($cat);
        $types .= "i";
    }

    if ($search !== '') {
        $query .= " AND (l.title LIKE ? OR l.description LIKE ?)";
        $term = "%" . $search . "%";
        $params[] = $term;
        $params[] = $term;
        $types .= "ss";
    }

    if ($sort === 'low') {
        $query .= " ORDER BY l.price ASC";
    } elseif ($sort === 'high') {
        $query .= " ORDER BY l.price DESC";
    } else {
        $query .= " ORDER BY l.listing_id DESC";
    }

    $stmt = $conn->prepare($query);
    if (!empty($params)) {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    $listings = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    echo json_encode(['status' => 'success', 'categories' => $categories, 'listings' => $listings]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
        exit;
    }

    $uid = intval($_SESSION['user_id']);
    $action = $_POST['action'] ?? 'save';

    if ($action === 'delete') {
        $id = intval($_POST['listing_id'] ?? 0);
        $stmt = $conn->prepare("DELETE FROM listings WHERE listing_id = ? AND user_id = ?");
        $stmt->bind_param("ii", $id, $uid);
        $stmt->execute();
        echo json_encode(['status' => 'success']);
        exit;
    }

    if ($action === 'sold') {
        $id = intval($_POST['listing_id'] ?? 0);
        $stmt = $conn->prepare("UPDATE listings SET status = 'sold' WHERE listing_id = ? AND user_id = ?");
        $stmt->bind_param("ii", $id, $uid);
        $stmt->execute();
        echo json_encode(['status' => 'success']);
        exit;
    }

    $title = trim($_POST['title'] ?? '');
    $category_id = intval($_POST['category'] ?? 0);
    $condition = $_POST['condition'] ?? 'used';
    $price = floatval($_POST['price'] ?? 0);
    $description = trim($_POST['description'] ?? '');
    $edit_id = intval($_POST['edit_id'] ?? 0);

    $image_name = '';
    if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
        $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
        $filename = uniqid('item_') . '.' . $ext;
        $target = '../assets/images/' . $filename;
        if (move_uploaded_file($_FILES['image']['tmp_name'], $target)) {
            $image_name = 'assets/images/' . $filename;
        }
    }

    if ($edit_id > 0) {
        if ($image_name !== '') {
            $stmt = $conn->prepare("UPDATE listings SET title = ?, category_id = ?, item_condition = ?, price = ?, description = ?, image = ? WHERE listing_id = ? AND user_id = ?");
            $stmt->bind_param("sisdssii", $title, $category_id, $condition, $price, $description, $image_name, $edit_id, $uid);
        } else {
            $stmt = $conn->prepare("UPDATE listings SET title = ?, category_id = ?, item_condition = ?, price = ?, description = ? WHERE listing_id = ? AND user_id = ?");
            $stmt->bind_param("sisdsii", $title, $category_id, $condition, $price, $description, $edit_id, $uid);
        }
        $stmt->execute();
        echo json_encode(['status' => 'success', 'listing_id' => $edit_id, 'message' => 'Listing updated!']);
    } else {
        $today = date('Y-m-d');
        $stmt = $conn->prepare("INSERT INTO listings (user_id, category_id, title, description, price, item_condition, image, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?)");
        $stmt->bind_param("iissdsss", $uid, $category_id, $title, $description, $price, $condition, $image_name, $today);
        if ($stmt->execute()) {
            echo json_encode(['status' => 'success', 'listing_id' => $conn->insert_id, 'message' => 'Listing published!']);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Failed to save listing.']);
        }
    }
}
?>
