<?php
require_once 'includes/config.php';
require_once 'includes/db.php';
require_once 'includes/functions.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$email = sanitize($data['email'] ?? '');

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Invalid email address']);
    exit;
}

// Check if already subscribed
$stmt = db()->prepare("SELECT COUNT(*) FROM newsletter WHERE email = ?");
$stmt->execute([$email]);
$exists = $stmt->fetchColumn();

if ($exists) {
    echo json_encode(['success' => false, 'message' => 'Email already subscribed']);
    exit;
}

// Add to newsletter
$stmt = db()->prepare("INSERT INTO newsletter (email) VALUES (?)");
if ($stmt->execute([$email])) {
    echo json_encode(['success' => true, 'message' => 'Subscribed successfully!']);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to subscribe']);
}