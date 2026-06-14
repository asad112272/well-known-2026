<?php
// Security functions

// Prevent XSS attacks
function xss_clean($data) {
    if (is_array($data)) {
        return array_map('xss_clean', $data);
    }
    return htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
}

// Validate email
function validate_email($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

// Validate URL
function validate_url($url) {
    return filter_var($url, FILTER_VALIDATE_URL);
}

// Generate secure random string
function secure_random($length = 32) {
    return bin2hex(random_bytes($length));
}

// Rate limiting
function checkRateLimit($key, $limit = 10, $window = 60) {
    $filename = sys_get_temp_dir() . '/rate_limit_' . md5($key);
    $data = @file_get_contents($filename);
    
    if ($data) {
        $data = unserialize($data);
        if ($data['time'] > time() - $window) {
            if ($data['count'] >= $limit) {
                return false;
            }
            $data['count']++;
        } else {
            $data = ['count' => 1, 'time' => time()];
        }
    } else {
        $data = ['count' => 1, 'time' => time()];
    }
    
    file_put_contents($filename, serialize($data));
    return true;
}

// Sanitize filename
function sanitize_filename($filename) {
    $filename = preg_replace('/[^a-zA-Z0-9._-]/', '', $filename);
    return $filename;
}

// Validate file upload
function validate_file_upload($file, $allowed_types = ['application/pdf'], $max_size = 5242880) {
    if ($file['error'] !== UPLOAD_ERR_OK) {
        return ['valid' => false, 'message' => 'Upload failed with error code: ' . $file['error']];
    }
    
    if (!in_array($file['type'], $allowed_types)) {
        return ['valid' => false, 'message' => 'Invalid file type. Only PDF files are allowed.'];
    }
    
    if ($file['size'] > $max_size) {
        return ['valid' => false, 'message' => 'File too large. Maximum size is ' . ($max_size / 1048576) . 'MB.'];
    }
    
    return ['valid' => true, 'message' => 'File is valid.'];
}

// Generate JWT token (for API if needed)
function generateJWT($user_id, $secret) {
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
    $payload = json_encode(['user_id' => $user_id, 'exp' => time() + 3600]);
    
    $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
    $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
    
    $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $secret, true);
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    
    return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
}

// Verify JWT token
function verifyJWT($jwt, $secret) {
    $parts = explode('.', $jwt);
    if (count($parts) != 3) {
        return false;
    }
    
    $signature = hash_hmac('sha256', $parts[0] . "." . $parts[1], $secret, true);
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    
    if ($base64UrlSignature !== $parts[2]) {
        return false;
    }
    
    $payload = json_decode(base64_decode(str_replace(['-', '_'], ['+', '/'], $parts[1])), true);
    
    if ($payload['exp'] < time()) {
        return false;
    }
    
    return $payload;
}

// IP address functions
function getClientIP() {
    if (isset($_SERVER['HTTP_CLIENT_IP'])) {
        return $_SERVER['HTTP_CLIENT_IP'];
    } elseif (isset($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        return $_SERVER['HTTP_X_FORWARDED_FOR'];
    } else {
        return $_SERVER['REMOTE_ADDR'];
    }
}

// Check if IP is banned
function isIPBanned($ip) {
    $stmt = db()->prepare("SELECT COUNT(*) FROM banned_ips WHERE ip_address = ?");
    $stmt->execute([$ip]);
    return $stmt->fetchColumn() > 0;
}

// Ban IP address
function banIP($ip, $reason = null) {
    $stmt = db()->prepare("INSERT INTO banned_ips (ip_address, reason, banned_at) VALUES (?, ?, NOW())");
    return $stmt->execute([$ip, $reason]);
}

// Add this table to database.sql
/*
CREATE TABLE `banned_ips` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ip_address` varchar(45) NOT NULL,
  `reason` text,
  `banned_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ip_address` (`ip_address`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
*/
?>