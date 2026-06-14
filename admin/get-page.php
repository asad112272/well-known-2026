<?php
session_start();
require_once '../includes/config.php';
require_once '../includes/db.php';

header('Content-Type: application/json');

// Simple check - don't redirect, just return error
if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Not logged in']);
    exit;
}

$id = (int)$_GET['id'];
$stmt = db()->prepare("SELECT * FROM pages WHERE id = ?");
$stmt->execute([$id]);
$page = $stmt->fetch();

if ($page) {
    echo json_encode($page);
} else {
    echo json_encode(['error' => 'Page not found']);
}
?>