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
   
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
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

        .editor-layout {
            display: flex;
            flex-wrap: wrap;
            gap: 2rem;
            margin-top: 1rem;
        }

        .files-section {
            flex: 2;
            min-width: 300px;
        }

        .settings-section {
            flex: 1.3;
            min-width: 280px;
            background: #fef2f2;
            border-radius: 1.5rem;
            padding: 1.8rem;
            height: fit-content;
            position: sticky;
            top: 1rem;
        }

        .section-title {
            font-weight: 700;
            font-size: 1.35rem;
            color: #dc2626;
            margin-bottom: 1.2rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #dc2626;
            padding-left: 12px;
        }

        .setting-group {
            margin-bottom: 1.2rem;
        }

        .setting-group label {
            font-weight: 600;
            display: block;
            margin-bottom: 0.5rem;
            color: #1f2937;
            font-size: 0.85rem;
        }

        select, textarea {
            width: 100%;
            padding: 0.7rem;
            border-radius: 12px;
            border: 1px solid #fecaca;
            background: white;
            font-size: 0.9rem;
            cursor: pointer;
        }

        textarea {
            font-family: monospace;
            font-size: 0.75rem;
            resize: vertical;
            min-height: 150px;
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
            margin-top: 1.5rem;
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
            text-align: center;
        }

        .progress-text {
            margin-top: 10px;
            font-weight: 600;
            color: #b91c1c;
            text-align: center;
            font-size: 0.85rem;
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
            z-index: 10000;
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
            padding: 0.6rem 1.2rem;
            border: 1px solid #fecaca;
            border-radius: 50px;
            font-size: 0.85rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .btn-secondary:hover {
            background: #fee2e2;
            transform: translateY(-2px);
        }

        .converted-section {
            margin-top: 1.5rem;
        }

        .converted-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.2rem;
            flex-wrap: wrap;
            gap: 10px;
        }

        .converted-title {
            font-weight: 700;
            font-size: 1.35rem;
            color: #dc2626;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #dc2626;
            padding-left: 12px;
        }

        .action-buttons {
            display: flex;
            gap: 10px;
        }

        .result-card {
            background: white;
            border-radius: 1rem;
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08);
            border: 1px solid #fecaca;
            padding: 1.5rem;
            margin-bottom: 1rem;
        }

        .result-info {
            margin-bottom: 1rem;
        }

        .result-info p {
            margin: 0.5rem 0;
            color: #334155;
        }

        .result-info strong {
            color: #dc2626;
        }

        .base64-output-area {
            background: #f8fafc;
            border: 1px solid #fecaca;
            border-radius: 12px;
            padding: 1rem;
            margin: 1rem 0;
        }

        .base64-output-area label {
            font-weight: 600;
            margin-bottom: 0.5rem;
            display: block;
            color: #1f2937;
        }

        .button-group {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            margin-top: 1rem;
        }

        .copy-btn, .download-btn {
            background: #dc2626;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 50px;
            font-size: 0.9rem;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .copy-btn:hover, .download-btn:hover {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .stats-bar {
            background: #fee2e2;
            padding: 10px 15px;
            border-radius: 10px;
            margin-bottom: 15px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
        }

        .stats-item {
            font-size: 0.85rem;
            color: #b91c1c;
            font-weight: 500;
        }

        .stats-item i {
            margin-right: 6px;
        }

        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 2000;
            display: none;
        }

        .loading-overlay.show {
            display: flex;
        }

        .loading-card {
            background: white;
            padding: 30px;
            border-radius: 20px;
            text-align: center;
            min-width: 250px;
        }

        .loading-spinner {
            width: 50px;
            height: 50px;
            border: 4px solid #fecaca;
            border-top-color: #dc2626;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        .file-info {
            background: #fef2f2;
            padding: 1rem;
            border-radius: 12px;
            margin-bottom: 1rem;
        }

        @media (max-width: 780px) {
            .editor-layout {
                flex-direction: column;
            }
            .main-content {
                padding: 1.2rem;
            }
            .header h1 {
                font-size: 1.4rem;
            }
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-file-pdf"></i> PDF to Base64 Converter</h1>
        <p>Convert PDF files to Base64 strings • Perfect for APIs, email, and data URIs</p>
        
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #dc2626;"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size: 24px; color: #dc2626;"></i></div>
                    <div class="icon-box"><i class="fas fa-code" style="font-size: 36px; color: #dc2626;"></i></div>
                </div>
                <h3>Drop PDF file here</h3>
                <p>Convert any PDF document to Base64 encoding</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Choose PDF File
                </button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-bolt"></i> Fast Encoding</div>
                    <div class="badge-item"><i class="fas fa-lock"></i> Secure (Local)</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> No Upload Required</div>
                </div>
                <input type="file" id="fileInput" accept=".pdf" style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="stats-bar">
                <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
                <span class="stats-item"><i class="fas fa-database"></i> <span id="fileSizeDisplay">-</span></span>
            </div>
            
            <div class="editor-layout">
                <div class="files-section">
                    <div class="section-title"><i class="fas fa-info-circle"></i> File Information</div>
                    <div class="file-info" id="fileInfo">
                        <p><strong><i class="fas fa-file"></i> File Name:</strong> <span id="infoFileName">-</span></p>
                        <p><strong><i class="fas fa-weight-hanging"></i> File Size:</strong> <span id="infoFileSize">-</span></p>
                        <p><strong><i class="fas fa-calendar"></i> Last Modified:</strong> <span id="infoModified">-</span></p>
                    </div>
                </div>

                <div class="settings-section">
                    <div class="section-title"><i class="fas fa-sliders-h"></i> Base64 Settings</div>
                    
                    <div class="setting-group">
                        <label><i class="fas fa-code"></i> Output Format</label>
                        <select id="outputFormatSelect">
                            <option value="raw">Raw Base64 (pure base64 string)</option>
                            <option value="data_url" selected>Data URL (data:application/pdf;base64,...)</option>
                        </select>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-align-left"></i> Line Wrapping</label>
                        <select id="lineWrapSelect">
                            <option value="0">No wrapping (single line)</option>
                            <option value="64">Wrap at 64 characters</option>
                            <option value="76">Wrap at 76 characters</option>
                            <option value="100">Wrap at 100 characters</option>
                        </select>
                    </div>

                    <button id="convertBtn" class="btn-convert">
                        <i class="fas fa-code"></i> Convert to Base64
                    </button>

                    <div id="progressArea" class="progress-wrapper hidden">
                        <div class="progress-text">
                            <i class="fas fa-spinner fa-pulse"></i> <span id="progressMsg">Encoding PDF to Base64...</span>
                        </div>
                    </div>
                </div>
            </div>

            <div id="convertedSection" class="hidden">
                <div class="converted-header">
                    <div class="converted-title">
                        <i class="fas fa-check-circle"></i> Base64 Conversion Result
                    </div>
                    <div class="action-buttons">
                        <button id="convertAnotherBtn" class="btn-secondary">
                            <i class="fas fa-plus"></i> Convert Another
                        </button>
                    </div>
                </div>
                
                <div class="result-card">
                    <div class="result-info">
                        <p><strong><i class="fas fa-chart-line"></i> Base64 Length:</strong> <span id="base64Length">0</span> characters</p>
                        <p><strong><i class="fas fa-percent"></i> Size Increase:</strong> ~<span id="sizeIncrease">0</span>%</p>
                    </div>
                    
                    <div class="base64-output-area">
                        <label><i class="fas fa-terminal"></i> Base64 Output:</label>
                        <textarea id="base64Output" readonly rows="8" placeholder="Base64 will appear here..."></textarea>
                        <div class="button-group">
                            <button id="copyBase64Btn" class="copy-btn">
                                <i class="fas fa-copy"></i> Copy to Clipboard
                            </button>
                            <button id="downloadTxtBtn" class="download-btn">
                                <i class="fas fa-download"></i> Download as .txt
                            </button>
                            <button id="downloadBase64PdfBtn" class="download-btn">
                                <i class="fas fa-file-pdf"></i> Decode & Download PDF
                            </button>
                        </div>
                    </div>
                    
                    <div class="alert-info" style="background: #fef2f2; padding: 12px; border-radius: 8px; margin-top: 10px;">
                        <i class="fas fa-info-circle" style="color: #dc2626;"></i> 
                        <small>This Base64 string represents your entire PDF file. It can be used to embed the PDF in HTML, send via APIs, or store in databases.</small>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="loading-spinner"></div>
        <p id="loadingText">Processing PDF file...</p>
    </div>
</div>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/35.js');
echo $js_content;
?>
</script>
    </main> 
   
<!-- Below Tool Ads -->
<?php
$below_tool_ads = getSetting('below_tool_ads', '');
if (!empty($below_tool_ads)) {
    echo '<div class="below-tool-ads" style="text-align: center; margin: 30px 0;">' . $below_tool_ads . '</div>';
}
?>
<?php
// Get tool content from database
$tool_slug = 'pdf-to-base64';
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