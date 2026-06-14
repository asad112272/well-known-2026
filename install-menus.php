<?php
require_once 'includes/config.php';
require_once 'includes/db.php';

echo "<h2>Installing Default Menus</h2>";

// Create table if not exists
db()->exec("CREATE TABLE IF NOT EXISTS `menus` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `name` varchar(100) NOT NULL,
    `location` varchar(50) DEFAULT 'header',
    `url` varchar(255) DEFAULT NULL,
    `icon` varchar(50) DEFAULT NULL,
    `order` int(11) DEFAULT 0,
    `status` tinyint(1) DEFAULT 1,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$menus = [
    ['Home', 'header', '/', 'fas fa-home', 1],
    ['Tools', 'header', '/#tools', 'fas fa-tools', 2],
    ['Pricing', 'header', '/pricing.php', 'fas fa-tag', 3],
    ['Blog', 'header', '/blog.php', 'fas fa-blog', 4],
    ['Contact', 'header', '/contact', 'fas fa-envelope', 5],
    ['Privacy Policy', 'footer', '/privacy', '', 1],
    ['Terms of Service', 'footer', '/terms', '', 2],
    ['DMCA', 'footer', '/dmca', '', 3],
    ['Contact', 'footer', '/contact', '', 4],
];

foreach ($menus as $menu) {
    $stmt = db()->prepare("INSERT IGNORE INTO menus (name, location, url, icon, `order`) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$menu[0], $menu[1], $menu[2], $menu[3], $menu[4]]);
    echo "✅ Added: {$menu[0]} ({$menu[1]})<br>";
}

echo "<br><strong>Default menus installed! <a href='admin/menu.php'>Go to Menu Manager</a></strong>";
?>