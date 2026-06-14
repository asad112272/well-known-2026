<?php
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/functions.php';

// Check if user is logged in
function isLoggedIn() {
    return isset($_SESSION['user_id']) ? $_SESSION['user_id'] : false;
}

// Require login
function requireLogin() {
    if (!isLoggedIn()) {
        $_SESSION['error'] = 'Please login to access this page.';
        header('Location: ' . SITE_URL . 'user/login.php');
        exit;
    }
}

// Require admin login
function requireAdmin() {
    if (!isLoggedIn()) {
        $_SESSION['error'] = 'Please login to access this page.';
        header('Location: ' . SITE_URL . 'admin/login.php');
        exit;
    }
    
    // Check if user is admin
    try {
        $stmt = db()->prepare("SELECT is_admin FROM users WHERE id = ?");
        $stmt->execute([$_SESSION['user_id']]);
        $user = $stmt->fetch();
        
        if (!$user || !$user['is_admin']) {
            $_SESSION['error'] = 'Access denied. Admin privileges required.';
            header('Location: ' . SITE_URL . 'user/login.php');
            exit;
        }
    } catch (Exception $e) {
        error_log("Admin check error: " . $e->getMessage());
        header('Location: ' . SITE_URL . 'admin/login.php');
        exit;
    }
}

// Login user
function loginUser($email, $password) {
    try {
        $stmt = db()->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        
        if (!$user) {
            return ['success' => false, 'message' => 'Email not found.'];
        }
        
        if ($user['status'] === 'banned') {
            return ['success' => false, 'message' => 'Your account has been banned.'];
        }
        
        if (!password_verify($password, $user['password'])) {
            return ['success' => false, 'message' => 'Incorrect password.'];
        }
        
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['user_name'] = $user['name'];
        $_SESSION['user_email'] = $user['email'];
        $_SESSION['user_plan'] = $user['plan_id'];
        $_SESSION['is_admin'] = (bool)$user['is_admin'];
        
        return ['success' => true, 'message' => 'Login successful!', 'is_admin' => (bool)$user['is_admin']];
        
    } catch (Exception $e) {
        error_log("Login error: " . $e->getMessage());
        return ['success' => false, 'message' => 'Database error. Please try again.'];
    }
}

// Register user
function registerUser($name, $email, $password, $confirm_password) {
    // Validate inputs
    if (empty($name) || empty($email) || empty($password)) {
        return ['success' => false, 'message' => 'All fields are required.'];
    }
    
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return ['success' => false, 'message' => 'Invalid email format.'];
    }
    
    if (strlen($password) < 6) {
        return ['success' => false, 'message' => 'Password must be at least 6 characters.'];
    }
    
    if ($password !== $confirm_password) {
        return ['success' => false, 'message' => 'Passwords do not match.'];
    }
    
    try {
        // Check if email exists
        $stmt = db()->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            return ['success' => false, 'message' => 'Email already registered.'];
        }
        
        // Create user
        $hashed_password = password_hash($password, PASSWORD_DEFAULT);
        $stmt = db()->prepare("INSERT INTO users (name, email, password, plan_id, is_admin, status) VALUES (?, ?, ?, 1, 0, 'active')");
        
        if ($stmt->execute([$name, $email, $hashed_password])) {
            $user_id = db()->lastInsertId();
            
            $_SESSION['user_id'] = $user_id;
            $_SESSION['user_name'] = $name;
            $_SESSION['user_email'] = $email;
            $_SESSION['user_plan'] = 1;
            $_SESSION['is_admin'] = 0;
            
            return ['success' => true, 'message' => 'Registration successful!'];
        }
        
        return ['success' => false, 'message' => 'Registration failed. Please try again.'];
        
    } catch (Exception $e) {
        error_log("Registration error: " . $e->getMessage());
        return ['success' => false, 'message' => 'Database error. Please try again.'];
    }
}

// Logout user
function logoutUser() {
    session_destroy();
    header('Location: ' . SITE_URL);
    exit;
}
?>