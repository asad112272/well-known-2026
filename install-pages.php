<?php
require_once 'includes/config.php';
require_once 'includes/db.php';

echo "<h2>Installing Pages</h2>";

$pages = [
    ['About Us', 'about', '<h1>About PDF Tools Suite</h1><p>We provide the best PDF tools online...</p>'],
    ['Privacy Policy', 'privacy', '<h1>Privacy Policy</h1><p>Your privacy is important to us...</p>'],
    ['Terms of Service', 'terms', '<h1>Terms of Service</h1><p>Please read these terms carefully...</p>'],
    ['Contact Us', 'contact', '<h1>Contact Us</h1><p>Email: support@pdftools.com</p>'],
    ['DMCA', 'dmca', '<h1>DMCA Notice</h1><p>Digital Millennium Copyright Act...</p>'],
];

foreach ($pages as $page) {
    $stmt = db()->prepare("INSERT IGNORE INTO pages (title, slug, content, status) VALUES (?, ?, ?, 'active')");
    $stmt->execute([$page[0], $page[1], $page[2]]);
    echo "✅ Page created: {$page[0]}<br>";
}

echo "<br><strong>All pages installed! <a href='/admin/pages.php'>Go to Pages Manager</a></strong>";
?>