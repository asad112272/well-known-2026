<?php
session_start();
require_once '../includes/config.php';
require_once '../includes/db.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Not logged in']);
    exit;
}

$id = (int)$_GET['id'];
$stmt = db()->prepare("SELECT * FROM tools WHERE id = ?");
$stmt->execute([$id]);
$tool = $stmt->fetch();

if ($tool) {
    echo json_encode($tool);
} else {
    echo json_encode(['error' => 'Tool not found']);
}
?>