<?php
session_start();

// Simple header include - no complex functions
include_once '../../includes/header.php';
?>
<!-- Below Tool Ads -->
<!-- Header Ads (shows at top) -->
<?php
$header_ads = getSetting('header_ads_code', '');
if (!empty($header_ads)) {
    echo '<div class="header-ads" style="text-align: center; background: #f8f9fa; padding: 10px; margin: 0 auto;">' . $header_ads . '</div>';
}
?>
<main class="main-content1" id="main-content">
   
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js"></script>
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

        .upload-area.drag-over {
            background: #fee2e2;
            border-color: #dc2626;
            transform: scale(0.98);
        }

        .upload-icon-wrapper {
            margin-bottom: 1.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 15px;
            flex-wrap: wrap;
        }
        .btn-upload {
            background: #dc2626;
            border: none;
            padding: 0.8rem 2rem;
            border-radius: 60px;
            font-size: 1rem;
            font-weight: 600;
            color: white;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            margin-top: 15px;
        }

        .btn-upload:hover {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .badges-container {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin-top: 25px;
            flex-wrap: wrap;
        }

        .badge-item {
            display: flex;
            align-items: center;
            gap: 8px;
            background: #fee2e2;
            padding: 6px 16px;
            border-radius: 30px;
            color: #dc2626;
            font-size: 0.8rem;
            font-weight: 600;
        }

        .file-info {
            background: #fef2f2;
            padding: 1rem;
            border-radius: 1rem;
            margin-bottom: 1rem;
            display: none;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 10px;
        }

        .file-info.show {
            display: flex;
        }

        .file-name-badge {
            background: #dc2626;
            color: white;
            padding: 6px 15px;
            border-radius: 30px;
            font-size: 0.85rem;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .file-size {
            color: #b91c1c;
            font-size: 0.8rem;
        }

        .remove-file {
            background: #fee2e2;
            border: none;
            padding: 6px 15px;
            border-radius: 30px;
            color: #dc2626;
            cursor: pointer;
            font-size: 0.8rem;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }

        .remove-file:hover {
            background: #dc2626;
            color: white;
        }

        .settings-panel {
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1.5rem;
            margin-top: 1rem;
        }

        .settings-row {
            display: flex;
            flex-wrap: wrap;
            gap: 1.5rem;
            align-items: flex-end;
        }

        .setting-group {
            flex: 1;
            min-width: 150px;
        }

        .setting-group label {
            font-weight: 600;
            display: block;
            margin-bottom: 0.5rem;
            color: #1f2937;
            font-size: 0.85rem;
        }

        .setting-group input, .setting-group select {
            width: 100%;
            padding: 0.7rem;
            border-radius: 12px;
            border: 1px solid #fecaca;
            background: white;
            font-size: 0.9rem;
        }

        .btn-convert {
            background: #dc2626;
            width: 100%;
            padding: 1rem;
            border: none;
            border-radius: 50px;
            font-size: 1.1rem;
            font-weight: bold;
            color: white;
            margin-top: 1rem;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }

        .btn-convert:hover:not(:disabled) {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .btn-convert:disabled {
            background: #fca5a5;
            cursor: not-allowed;
            transform: none;
        }

        .progress-wrapper {
            margin-top: 1.5rem;
            background: #fee2e2;
            border-radius: 1rem;
            padding: 1rem;
            display: none;
        }

        .progress-wrapper.show {
            display: block;
        }

        .progress-bar-bg {
            background: #fecaca;
            border-radius: 40px;
            height: 12px;
            overflow: hidden;
        }

        .progress-fill {
            height: 12px;
            background: #dc2626;
            width: 0%;
            border-radius: 40px;
            transition: width 0.4s ease;
        }

        .progress-text {
            margin-top: 10px;
            font-weight: 600;
            color: #b91c1c;
            text-align: center;
            font-size: 0.85rem;
        }

        .result-section {
            display: none;
            text-align: center;
            margin-top: 1rem;
            padding: 1rem;
            background: #fef2f2;
            border-radius: 1rem;
        }

        .result-section.show {
            display: block;
        }

        .result-icon {
            font-size: 48px;
            color: #dc2626;
            margin-bottom: 10px;
        }

        .result-title {
            font-size: 1.1rem;
            font-weight: 600;
            color: #b91c1c;
            margin-bottom: 5px;
        }

        .result-message {
            font-size: 0.85rem;
            color: #991b1b;
        }

        .btn-download {
            background: #dc2626;
            border: none;
            padding: 0.7rem 1.5rem;
            border-radius: 50px;
            font-size: 0.9rem;
            font-weight: 600;
            color: white;
            cursor: pointer;
            margin-top: 12px;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .btn-download:hover {
            background: #b91c1c;
            transform: translateY(-2px);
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
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 0.9rem;
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
            animation: slideIn 0.3s ease;
        }

        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateX(100px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }

        .hidden {
            display: none;
        }

        .btn-secondary {
            background: #fef2f2;
            color: #dc2626;
            width: 100%;
            padding: 1rem;
            border: 1px solid #fecaca;
            border-radius: 50px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            margin-top: 1rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            transition: all 0.2s;
        }

        .btn-secondary:hover {
            background: #fee2e2;
            transform: translateY(-2px);
        }

       

        @media (max-width: 640px) {
            body {
                padding: 1rem;
            }
            .settings-row {
                flex-direction: column;
            }
            .header h1 {
                font-size: 1.4rem;
            }
        }
    </style>
<div class="card">
    <div class="headert">
        <h1>Add Blank Page to PDF</h1>
        <p>Insert blank pages into your PDF document at any position with correct page size</p>
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #dc2626;"></i></div>
                    <div class="icon-box"><i class="fas fa-plus" style="font-size: 24px; color: #dc2626;"></i></div>
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #dc2626;"></i></div>
                </div>
                <h3>Drop PDF files here</h3>
                <p>Upload a PDF file to add blank pages</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Choose PDF File
                </button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-bolt"></i> Fast</div>
                    <div class="badge-item"><i class="fas fa-lock"></i> Secure</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> 100% Free</div>
                </div>
                <input type="file" id="fileInput" accept=".pdf" style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="file-info" id="fileInfo">
                <span class="file-name-badge"><i class="fas fa-file-pdf"></i> <span id="fileName"></span></span>
                <span class="file-size" id="fileSize"></span>
                <span class="file-size" id="pageCount"></span>
                <button id="resetBtn" class="remove-file"><i class="fas fa-times"></i> Remove</button>
            </div>

            <div class="settings-panel">
                <div class="settings-row">
                    <div class="setting-group">
                        <label><i class="fas fa-plus-circle"></i> Number of Blank Pages</label>
                        <input type="number" id="pageCountInput" min="1" max="100" value="1">
                    </div>
                    <div class="setting-group">
                        <label><i class="fas fa-location-dot"></i> Position</label>
                        <select id="positionSelect">
                            <option value="before">Before Page</option>
                            <option value="after">After Page</option>
                            <option value="start">At Beginning</option>
                            <option value="end">At End</option>
                        </select>
                    </div>
                    <div class="setting-group">
                        <label><i class="fas fa-hashtag"></i> Page Number</label>
                        <input type="number" id="pageNumberInput" min="1" value="1">
                    </div>
                </div>
                <div class="settings-row" style="margin-top: 1rem;">
                    <div class="setting-group">
                        <label><i class="fas fa-ruler-combined"></i> Blank Page Size</label>
                        <select id="pageSizeSelect">
                            <option value="A4">A4 (210 x 297 mm)</option>
                            <option value="Letter" selected>Letter (8.5 x 11 in)</option>
                            <option value="Legal">Legal (8.5 x 14 in)</option>
                        </select>
                    </div>
                    <div class="setting-group">
                        <label><i class="fas fa-undo-alt"></i> Orientation</label>
                        <select id="orientationSelect">
                            <option value="portrait">Portrait</option>
                            <option value="landscape">Landscape</option>
                        </select>
                    </div>
                </div>
            </div>

            <button id="convertBtn" class="btn-convert">
                <i class="fas fa-file-pdf"></i> Add Blank Pages
            </button>

            <div id="progressArea" class="progress-wrapper">
                <div class="progress-bar-bg">
                    <div id="progressFill" class="progress-fill"></div>
                </div>
                <div id="progressMsg" class="progress-text">Processing...</div>
            </div>

            <div id="resultSection" class="result-section">
                <div class="result-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="result-title">PDF Updated Successfully!</div>
                <div class="result-message" id="resultMessage">Blank pages added to your PDF</div>
                <button id="downloadBtn" class="btn-download">
                    <i class="fas fa-download"></i> Download PDF
                </button>
            </div>

            <div class="footer">
                <i class="fas fa-lock"></i> Your file is processed locally in your browser
            </div>
        </div>
    </div>
</div>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/65.js');
echo $js_content;
?>
</script>
    </main> 
  
<!-- Footer Ads (shows before footer) -->
<?php
$footer_ads = getSetting('footer_ads_code', '');
if (!empty($footer_ads)) {
    echo '<div class="footer-ads" style="text-align: center; background: #f8f9fa; padding: 10px; margin: 0 auto;">' . $footer_ads . '</div>';
}
?>
<?php
// Get tool content from database
$tool_slug = 'add-blank-page';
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

<!-- Footer Ads (shows before footer) -->
<?php
$footer_ads = getSetting('footer_ads_code', '');
if (!empty($footer_ads)) {
    echo '<div class="footer-ads" style="text-align: center; background: #f8f9fa; padding: 10px; margin: 0 auto;">' . $footer_ads . '</div>';
}
?>

<?php
include_once '../../includes/footer.php';
?>