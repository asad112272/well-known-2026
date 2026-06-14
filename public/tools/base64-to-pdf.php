<?php
session_start();

// Simple header include - no complex functions
include_once '../../includes/header.php';
?>
<!-- Below Tool Ads -->
<?php
$below_tool_ads = getSetting('below_tool_ads', '');
if (!empty($below_tool_ads)) {
    echo '<div class="below-tool-ads" style="text-align: center; margin: 30px 0;">' . $below_tool_ads . '</div>';
}
?>
<main class="main-content1" id="main-content">
    <style>
         .card {
            background: #fff;
            border-radius: 30px;
            box-shadow: 0 20px 40px rgba(220, 38, 38, 0.15);
            overflow: hidden;
            padding:20px 40px;
            max-width:94%;
            margin:0 auto;
            border:1px solid #ddd;
        }
        
        .headert {
            background: transparent;
            padding: 0;
            text-align: center;
            color: #333;
        }
        
        .headert h1 {
            font-size: 2rem;
            margin-bottom: 0;
        }
        
        .headert p {
            opacity: 0.95;
        }
         .upload-area {
    border-radius: 20px;
    padding: 48px;
    text-align: center;
    transition: all 0.3s;
    cursor: pointer;
    margin: 25px auto 30px auto;
    position: relative;
    overflow: hidden;
    min-height: 200px;
    
    /* Background image settings */
    background-image: url('images/tool-background.png');
    background-size: contain;
    background-position: center;
    background-repeat: no-repeat;
    background-color: #fef2f2;
    
    /* 3 Different Border Styles */
    box-shadow: 
        0 0 0 2px #E1E1E2,
        0 0 0 14px #fff,
        0 0 0 16px #ddd;
    
    /* Remove default border */
    border: 6px solid #fef2f2;
}

.upload-area:hover {
    transform: translateY(-5px);
    box-shadow: 
          0 0 0 2px #E1E1E2,
        0 0 0 14px #fff,
        0 0 0 16px #ddd;
        0 10px 30px rgba(220, 38, 38, 0.15);
    background-size: 85%;
}     
       
        
 
        .upload-icon-wrapper {
            margin-bottom: 1.8rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 18px;
            flex-wrap: wrap;
        }
        .icon-box {
            background: transparent;
            
        }
        .btn-upload {
            background: #dc2626;
            border: none;
            padding: 0.9rem 2.2rem;
            border-radius: 60px;
            font-size: 1.05rem;
            font-weight: 600;
            color: white;
            cursor: pointer;
        }
        .btn-upload:hover {
            background: #333;
            transform: translateY(-3px);
        }
        .textarea-container {
            margin-top: 2rem;
        }
        textarea {
            width: 100%;
            height: 240px;
            padding: 1.2rem;
            border: 2px solid #e9d5ff;
            border-radius: 1rem;
            font-family: monospace;
            font-size: 0.95rem;
            background: #fafafa;
            resize: vertical;
        }
        .options {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
            margin-top: 1.5rem;
        }
        .btn-convert {
            background: #dc2626;
            width: 100%;
            padding: 1.1rem;
            border: none;
            border-radius: 50px;
            font-size: 1.15rem;
            font-weight: bold;
            color: white;
            margin-top: 1.8rem;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }
        .btn-convert:disabled {
            background: #c4b5fd;
            cursor: not-allowed;
        }
        .result-area {
            margin-top: 2rem;
            padding: 2rem;
            background: #f3e8ff;
            border-radius: 1.5rem;
            text-align: center;
            display: none;
        }
        .progress-wrapper {
            margin-top: 1.5rem;
            background: #ede9fe;
            border-radius: 1rem;
            padding: 1rem;
            display: none;
        }
        .progress-fill {
            height: 12px;
            background: #7c3aed;
            width: 0%;
            border-radius: 40px;
            transition: width 0.4s ease;
        }
        .toast-message {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: #1f2937;
            color: white;
            padding: 12px 24px;
            border-radius: 60px;
            z-index: 1000;
        }
        .hidden { display: none; }
    </style>
<div class="card">
    <div class="headert">
        <h1>
            Base64 to PDF Converter
        </h1>
        <p>Convert Base64 string or .txt file containing Base64 into professional PDF</p>
    </div>

    <div class="main-content">
        <!-- Upload Area -->
        <div id="uploadArea" class="upload-area">
            <div class="upload-icon-wrapper">
                <div class="icon-box"><i class="fas fa-file-code" style="font-size:38px;color:#7c3aed;"></i></div>
                <div class="icon-box"><i class="fas fa-arrow-right" style="font-size:26px;color:#7c3aed;"></i></div>
                <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:38px;color:#dc2626;"></i></div>
            </div>
            <h3>Drop Base64 .txt file here</h3>
            <p>or click below to upload</p>
            <button id="selectFilesBtn" class="btn-upload">
                <i class="fas fa-folder-open"></i> Choose .txt File
            </button>
            <input type="file" id="fileInput" accept=".txt,.TXT" style="display:none;">
        </div>

        <!-- Textarea -->
        <div class="textarea-container">
            <label style="font-weight:600;color:#4c1d95;display:block;margin-bottom:8px;">
                <i class="fas fa-keyboard"></i> Or Paste Base64 String:
            </label>
            <textarea id="base64Input" placeholder="Paste your Base64 encoded PDF string here..."></textarea>
        </div>

        <!-- Convert Button -->
        <button id="convertBtn" class="btn-convert">
            
            Convert Base64 to PDF
        </button>

        <!-- Progress -->
        <div id="progressArea" class="progress-wrapper hidden">
            <div style="background:#ddd6fe;border-radius:40px;height:12px;overflow:hidden;">
                <div id="progressFill" class="progress-fill"></div>
            </div>
            <div id="progressMsg" style="margin-top:10px;font-weight:600;color:#6d28d9;">Converting Base64 to PDF...</div>
        </div>

        <!-- Result Area -->
        <div id="resultArea" class="result-area">
            <p style="color:#333;font-size:1.1rem;font-weight:600;margin-bottom:15px;">
                <i class="fas fa-check-circle"></i> Conversion Successful!
            </p>
            <button id="downloadBtn" style="background:#dc2626;color:white;padding:0.9rem 2.5rem;border:none;border-radius:50px;cursor:pointer;font-weight:600;font-size:1.05rem;">
                <i class="fas fa-download"></i> Download PDF
            </button>
        </div>
    </div>
</div>

    </main> 
   
 


<script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/3.js');
echo $js_content;
?>
</script>

<?php
// Get tool content from database
$tool_slug = 'base64-to-pdf';
$tool_content = '';

try {
    $stmt = db()->prepare("SELECT setting_value FROM settings WHERE setting_key = ?");
    $stmt->execute(['tool_content_' . $tool_slug]);
    $row = $stmt->fetch();
    if ($row && !empty($row['setting_value'])) {
        $tool_content = $row['setting_value'];
    }
} catch (Exception $e) {
    $tool_content = '';
}

if (empty($tool_content)) {
    $tool_content = '<!-- Your default HTML content here -->';
}
?>

<div class="tool-content-section">
    <?php echo $tool_content; ?>
</div>
<!-- ========== END OF ADDED SECTION ========== -->

<!-- Below Tool Ads -->
<?php
$below_tool_ads = getSetting('below_tool_ads', '');
if (!empty($below_tool_ads)) {
    echo '<div class="below-tool-ads" style="text-align: center; margin: 30px 0;">' . $below_tool_ads . '</div>';
}
?>

<?php
include_once '../../includes/footer.php';
?>