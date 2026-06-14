<?php
session_start();
require_once '../../includes/config.php';
require_once '../../includes/db.php';
require_once '../../includes/functions.php';

// Check if user is logged in
if (!isset($_SESSION['user_id'])) {
    include_once '../../includes/header.php';
    ?>
    <div style="max-width: 600px; margin: 100px auto; background: white; border-radius: 20px; padding: 40px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.1);">
        <i class="fas fa-lock" style="font-size: 60px; color: #ef4444; margin-bottom: 20px;"></i>
        <h1>Pro Tool</h1>
        <p>This tool requires a <strong>Pro plan</strong>.</p>
        <p>Please <a href="/user/login.php">login</a> or <a href="/user/register.php">register</a> to access this tool.</p>
        <a href="/user/upgrade.php" style="display: inline-block; margin-top: 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">View Plans</a>
    </div>
    <?php
    

<!-- Tool Content Section (Editable from Admin) -->
<?php
$tool_slug = '0pro';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php';
    exit;
}

// Check if user has Pro plan
$stmt = db()->prepare("SELECT p.slug FROM users u JOIN plans p ON u.plan_id = p.id WHERE u.id = ?");
$stmt->execute([$_SESSION['user_id']]);
$user_plan = $stmt->fetch();

if ($user_plan['slug'] !== 'pro') {
    include_once '../../includes/header.php';
    ?>
    <div style="max-width: 600px; margin: 100px auto; background: white; border-radius: 20px; padding: 40px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.1);">
        <i class="fas fa-crown" style="font-size: 60px; color: #8b5cf6; margin-bottom: 20px;"></i>
        <h1>Pro Tool</h1>
        <p>This tool requires a <strong>Pro plan</strong>.</p>
        <p>Your current plan: <strong><?php echo ucfirst($user_plan['slug']); ?></strong></p>
        <a href="/user/upgrade.php" style="display: inline-block; margin-top: 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">Upgrade to Pro</a>
    </div>
    <?php
    include_once '../../includes/footer.php';
    exit;
}

include_once '../../includes/header.php';
?>

<div style="max-width: 800px; margin: 80px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 20px 60px rgba(0,0,0,0.1);">
    <h1>Advanced PDF Editor</h1>
    <p>Edit PDF text, images, and pages - Pro Feature</p>
    
    <!-- Pro tool message -->
    <div style="margin-bottom: 20px; padding: 10px; background: #ede9fe; border-radius: 10px; text-align: center;">
        <i class="fas fa-crown"></i> <strong>Pro Plan Active</strong> - Welcome <?php echo $_SESSION['user_name']; ?>! You have unlimited access.
    </div>
    
    <div class="upload-area" style="border: 2px dashed #ddd; border-radius: 15px; padding: 40px; text-align: center; margin: 20px 0; cursor: pointer;">
        <i class="fas fa-cloud-upload-alt" style="font-size: 50px; color: #667eea;"></i>
        <p>Click to upload PDF file</p>
        <small>Maximum file size: 50MB (Pro benefit)</small>
        <input type="file" name="file" style="margin-top: 10px;">
    </div>
    
    <div class="editor-tools" style="margin: 20px 0; padding: 20px; background: #f8f9fa; border-radius: 12px;">
        <h3>Editing Tools</h3>
        <button style="margin: 5px; padding: 8px 15px; background: #667eea; color: white; border: none; border-radius: 5px;">Add Text</button>
        <button style="margin: 5px; padding: 8px 15px; background: #667eea; color: white; border: none; border-radius: 5px;">Add Image</button>
        <button style="margin: 5px; padding: 8px 15px; background: #667eea; color: white; border: none; border-radius: 5px;">Highlight</button>
        <button style="margin: 5px; padding: 8px 15px; background: #667eea; color: white; border: none; border-radius: 5px;">Sign PDF</button>
    </div>
    
    <button style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; padding: 12px 30px; border-radius: 10px; cursor: pointer; width: 100%;">Save Changes</button>
</div>

<?php include_once '../../includes/footer.php'; ?>