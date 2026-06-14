<?php
$slug = isset($_GET['slug']) ? $_GET['slug'] : '';
if (empty($slug)) { header('Location: /'); exit; }

require_once 'includes/config.php';
require_once 'includes/db.php';
require_once 'includes/functions.php';

$stmt = db()->prepare("SELECT * FROM pages WHERE slug = ? AND status = 'active'");
$stmt->execute([$slug]);
$page = $stmt->fetch();

if (!$page) { die('<h1>Page Not Found</h1><a href="/">Go Home</a>'); }

include 'includes/header.php';
?>
<div style="max-width: 1200px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 20px 60px rgba(0,0,0,0.1);">
    <h1><?php echo htmlspecialchars($page['title']); ?></h1>
    <div><?php echo $page['content']; ?></div>
</div>
<?php include 'includes/footer.php'; ?>