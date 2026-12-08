<?php
session_start();

$host = 'localhost';
$db   = 'campus_market';
$user = 'root';
$pass = '';

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    header('Content-Type: application/json');
    die(json_encode(['status' => 'error', 'message' => 'Database connection failed']));
}

$conn->set_charset("utf8mb4");
?>
