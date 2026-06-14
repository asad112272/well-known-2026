<?php
session_start();
require_once "../../includes/config.php";
require_once "../../includes/db.php";
require_once "../../includes/functions.php";

// Get tool from database
$stmt = db()->prepare("SELECT * FROM tools WHERE slug = ?");
$stmt->execute([$tool_config['slug']]);
$tool = $stmt->fetch();

if (!$tool) {
    $stmt = db()->prepare("INSERT INTO tools (name, slug, description, icon, access_level, file_path, status) VALUES (?, ?, ?, ?, ?, ?, 'active')");
    $stmt->execute([$tool_config['name'], $tool_config['slug'], $tool_config['description'], $tool_config['icon'], $tool_config['access_level'], basename(__FILE__)]);
    $stmt = db()->prepare("SELECT * FROM tools WHERE slug = ?");
    $stmt->execute([$tool_config['slug']]);
    $tool = $stmt->fetch();
}

$user_id = isLoggedIn();
$remaining = checkUsageLimit($user_id);
$tool_content = getSetting('tool_content_' . $tool['slug'], '');

if (empty($tool_content)) {
    $tool_content = '
    <div class="tool-info-section">
        <h2>About ' . $tool['name'] . '</h2>
        <p>' . $tool['description'] . '</p>
        
        <h3>How to Use</h3>
        <ol>
            <li>Click the upload area to select your file</li>
            <li>Choose your preferred options</li>
            <li>Click the process button</li>
            <li>Download your converted file</li>
        </ol>
        
        <h3>Features</h3>
        <ul>
            <li>Fast and secure processing</li>
            <li>No registration required for free tools</li>
            <li>Automatic file deletion after 1 hour</li>
            <li>256-bit SSL encryption</li>
        </ul>
    </div>';
}
?>
<!DOCTYPE html>
<html>
<head>
    <title><?php echo $tool['name']; ?> - PDF Tools Suite</title>
    <meta name="description" content="<?php echo $tool['description']; ?>">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Inter', sans-serif; background: #f5f5f5; }
        
        /* Tool Hero Section */
        .tool-hero { background: linear-gradient(135deg, #667eea, #764ba2); padding: 100px 0 60px; color: white; text-align: center; }
        .tool-hero h1 { font-size: 48px; margin-bottom: 15px; }
        .tool-hero p { font-size: 18px; opacity: 0.9; max-width: 700px; margin: 0 auto; }
        .tool-hero i { font-size: 60px; margin-bottom: 20px; display: inline-block; }
        .usage-info { display: inline-block; padding: 8px 20px; background: rgba(255,255,255,0.2); border-radius: 30px; margin-top: 20px; font-size: 14px; }
        
        /* Tool Container */
        .tool-container { max-width: 800px; margin: -40px auto 50px; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 20px 60px rgba(0,0,0,0.1); }
        .upload-area { border: 2px dashed #ddd; border-radius: 15px; padding: 50px; text-align: center; cursor: pointer; transition: all 0.3s; margin-bottom: 25px; }
        .upload-area:hover { border-color: #667eea; background: #f8f9ff; }
        .upload-area i { font-size: 50px; color: #667eea; margin-bottom: 15px; display: block; }
        .btn { background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; padding: 14px 30px; border-radius: 10px; cursor: pointer; width: 100%; font-size: 16px; font-weight: 600; }
        .btn:hover { transform: translateY(-2px); }
        
        /* Tool Content Section */
        .tool-content-section { background: #f8f9fa; padding: 60px 0; }
        .tool-content-section .container { max-width: 900px; margin: 0 auto; padding: 0 20px; }
        .tool-content-section h2 { margin-bottom: 20px; color: #333; font-size: 28px; }
        .tool-content-section h3 { margin: 30px 0 15px; color: #555; font-size: 22px; }
        .tool-content-section p { margin-bottom: 15px; line-height: 1.8; color: #555; }
        .tool-content-section ul, .tool-content-section ol { margin: 15px 0 15px 30px; }
        .tool-content-section li { margin: 8px 0; line-height: 1.6; }
        
        /* Popular Tools */
        .popular-tools { padding: 60px 0; background: white; }
        .popular-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 25px; margin-top: 30px; }
        .popular-card { background: #f8f9fa; padding: 20px; border-radius: 12px; text-align: center; transition: all 0.3s; text-decoration: none; color: #333; display: block; }
        .popular-card:hover { transform: translateY(-5px); box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
        .popular-card i { font-size: 40px; margin-bottom: 12px; display: block; }
        
        /* Alerts */
        .alert { padding: 15px 20px; border-radius: 10px; margin-bottom: 20px; }
        .alert-error { background: #fee2e2; color: #991b1b; border-left: 4px solid #ef4444; }
        .alert-success { background: #d1fae5; color: #065f46; border-left: 4px solid #10b981; }
        
        @media (max-width: 768px) {
            .tool-hero h1 { font-size: 32px; }
            .tool-container { margin: -30px 20px 30px; padding: 25px; }
            .popular-grid { grid-template-columns: 1fr 1fr; }
        }
    </style>
</head>
<body>
    <?php include "../../includes/header.php"; ?>
    
    <!-- Tool Hero Section -->
    <section class="tool-hero">
        <div class="container">
            <i class="<?php echo $tool['icon']; ?>" style="color: white;"></i>
            <h1><?php echo $tool['name']; ?></h1>
            <p><?php echo $tool['description']; ?></p>
            <div class="usage-info">
                <i class="fas fa-chart-line"></i> Remaining uses: <strong><?php echo $remaining === PHP_INT_MAX ? 'Unlimited' : $remaining; ?></strong>
                <?php if (!$user_id): ?> | <a href="/user/login.php" style="color: white;">Login for more</a><?php endif; ?>
            </div>
        </div>
    </section>
    
    <!-- Tool Form Container -->
    <div class="tool-container">
        <?php if ($remaining <= 0 && $user_id): ?>
            <div class="alert alert-error">
                <i class="fas fa-exclamation-triangle"></i> You have reached your daily limit. <a href="/user/upgrade.php">Upgrade your plan</a> to continue.
            </div>
        <?php elseif (!$user_id): ?>
            <div class="alert alert-error">
                <i class="fas fa-sign-in-alt"></i> Please <a href="/user/login.php">login</a> or <a href="/user/register.php">register</a> to use this tool.
            </div>
        <?php else: ?>
            <form method="POST" enctype="multipart/form-data">
                <div class="upload-area" id="uploadArea">
                    <i class="fas fa-cloud-upload-alt"></i>
                    <p>Click or drag your file here</p>
                    <small>Maximum file size: <?php echo $tool_config['max_file_size'] ?? 10; ?>MB</small>
                    <input type="file" name="file" id="fileInput" style="display: none;" required>
                </div>
                <button type="submit" class="btn"><?php echo $tool['button_text'] ?? 'Process Now'; ?></button>
            </form>
        <?php endif; ?>
    </div>
    
    <!-- Tool Content Section (Editable from Admin) -->
    <section class="tool-content-section">
        <div class="container">
            <?php echo $tool_content; ?>
        </div>
    </section>
    
    <!-- Popular Tools Section -->
    <section class="popular-tools">
        <div class="container">
            <h2 style="text-align: center; margin-bottom: 30px;">You May Also Like</h2>
            <div class="popular-grid">
                <?php
                $popular = db()->query("SELECT * FROM tools WHERE status = 'active' AND slug != '{$tool['slug']}' ORDER BY usage_count DESC LIMIT 4")->fetchAll();
                foreach ($popular as $pt):
                ?>
                <a href="/public/tools/<?php echo $pt['file_path']; ?>" class="popular-card">
                    <i class="<?php echo $pt['icon']; ?>" style="color: <?php echo $pt['icon_color'] ?? '#667eea'; ?>;"></i>
                    <strong><?php echo $pt['name']; ?></strong>
                    <small><i class="fas fa-chart-line"></i> <?php echo number_format($pt['usage_count']); ?> uses</small>
                </a>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
    
    <?php include "../../includes/footer.php"; ?>
    
    <script>
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        
        if (uploadArea) {
            uploadArea.addEventListener('click', () => fileInput.click());
            
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = '#667eea';
                uploadArea.style.background = '#f8f9ff';
            });
            
            uploadArea.addEventListener('dragleave', () => {
                uploadArea.style.borderColor = '#ddd';
                uploadArea.style.background = 'transparent';
            });
            
            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = '#ddd';
                if (e.dataTransfer.files.length) {
                    fileInput.files = e.dataTransfer.files;
                    updatePreview(e.dataTransfer.files[0]);
                }
            });
        }
        
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                if (e.target.files.length) {
                    updatePreview(e.target.files[0]);
                }
            });
        }
        
        function updatePreview(file) {
            if (!uploadArea) return;
            const fileSize = (file.size / 1024 / 1024).toFixed(2);
            uploadArea.innerHTML = `
                <i class="fas fa-file-pdf" style="color: #10b981;"></i>
                <p><strong>${file.name}</strong></p>
                <small>${fileSize} MB - Ready to process</small>
            `;
        }
    </script>
</body>
</html>