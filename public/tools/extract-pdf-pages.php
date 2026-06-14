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
    <script src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js"></script>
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

        .upload-icon {
            font-size: 56px;
            color: #dc2626;
            margin-bottom: 16px;
        }

        .upload-area h3 {
            font-size: 1.3rem;
            margin-bottom: 8px;
            color: #1f2937;
        }

        .upload-area p {
            color: #6b7280;
            margin-bottom: 20px;
        }

        .btn {
            padding: 12px 28px;
            border: none;
            border-radius: 50px;
            font-size: 0.95rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .btn-primary {
            background: #dc2626;
            color: white;
        }

        .btn-primary:hover {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .btn-success {
            background: #10b981;
            color: white;
        }

        .btn-success:hover {
            background: #059669;
            transform: translateY(-2px);
        }

        .btn-outline {
            background: #fef2f2;
            color: #dc2626;
            border: 1px solid #fecaca;
        }

        .btn-outline:hover {
            background: #fee2e2;
            transform: translateY(-2px);
        }

        .btn-secondary {
            background: #fef2f2;
            color: #dc2626;
            border: 1px solid #fecaca;
        }

        .btn-secondary:hover {
            background: #fee2e2;
            transform: translateY(-2px);
        }

        .hidden {
            display: none !important;
        }

        .main-layout {
            display: none;
            grid-template-columns: 380px 1fr;
            gap: 0;
        }

        .sidebar {
            background: #fef2f2;
            border-right: 1px solid #fecaca;
            padding: 1.5rem;
        }

        .file-info {
            background: white;
            border-radius: 1rem;
            padding: 1rem;
            margin-bottom: 1.5rem;
            border: 1px solid #fecaca;
        }

        .file-header {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .file-icon {
            width: 48px;
            height: 48px;
            background: #dc2626;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 1.5rem;
        }

        .file-details {
            flex: 1;
        }

        .file-name {
            font-weight: 600;
            color: #1f2937;
            margin-bottom: 4px;
            font-size: 0.9rem;
            word-break: break-all;
        }

        .file-stats {
            display: flex;
            gap: 12px;
            color: #6b7280;
            font-size: 0.7rem;
        }

        .file-stat {
            display: flex;
            align-items: center;
            gap: 4px;
        }

        .section-title {
            font-size: 1.1rem;
            font-weight: 700;
            color: #dc2626;
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 3px solid #dc2626;
            padding-left: 10px;
        }

        .pages-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
            gap: 12px;
            max-height: 400px;
            overflow-y: auto;
            padding: 5px;
            margin-bottom: 1.5rem;
        }

        .page-card {
            background: white;
            border-radius: 0.75rem;
            border: 1px solid #fecaca;
            overflow: hidden;
            cursor: pointer;
            transition: all 0.2s;
            position: relative;
        }

        .page-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .page-card.selected {
            border: 2px solid #dc2626;
            background: #fee2e2;
        }

        .page-preview {
            height: 120px;
            background: #fef2f2;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
        }

        .page-preview img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
        }

        .page-number {
            padding: 6px;
            text-align: center;
            font-size: 0.7rem;
            font-weight: 600;
            color: #1f2937;
            background: white;
            border-top: 1px solid #fecaca;
        }

        .page-card.selected .page-number {
            background: #fee2e2;
            color: #dc2626;
        }

        .selection-info {
            background: white;
            border-radius: 0.75rem;
            padding: 12px;
            margin-bottom: 1rem;
            border: 1px solid #fecaca;
        }

        .selection-info p {
            font-size: 0.85rem;
            color: #1f2937;
        }

        .range-input {
            display: flex;
            gap: 8px;
            margin-top: 10px;
        }

        .range-input input {
            flex: 1;
            padding: 8px;
            border: 1px solid #fecaca;
            border-radius: 8px;
            font-size: 0.85rem;
        }

        .action-buttons {
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

        .btn-full {
            width: 100%;
            justify-content: center;
        }

        .preview-area {
            padding: 1.5rem;
            display: flex;
            flex-direction: column;
        }

        .preview-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1rem;
            flex-wrap: wrap;
            gap: 10px;
        }

        .preview-title {
            font-size: 1.2rem;
            font-weight: 700;
            color: #dc2626;
        }

        .preview-controls {
            display: flex;
            gap: 10px;
            align-items: center;
        }

        .form-control {
            padding: 8px 12px;
            border: 1px solid #fecaca;
            border-radius: 50px;
            background: white;
            font-size: 0.85rem;
            cursor: pointer;
        }

        .preview-container {
            background: #f8fafc;
            border-radius: 1rem;
            border: 1px solid #fecaca;
            overflow: auto;
            min-height: 500px;
            display: flex;
            justify-content: center;
            align-items: center;
        }

        #previewCanvas {
            max-width: 100%;
            height: auto;
            display: block;
        }

        .footer-actions {
            display: flex;
            gap: 12px;
            margin-top: 1.5rem;
            padding-top: 1rem;
            border-top: 1px solid #fecaca;
        }

        .flex-1 {
            flex: 1;
        }

        .spinner {
            width: 40px;
            height: 40px;
            border: 3px solid #fecaca;
            border-top: 3px solid #dc2626;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto;
        }

        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }

        .toast-container {
            position: fixed;
            bottom: 30px;
            right: 30px;
            z-index: 1000;
        }

        .toast {
            background: #1f2937;
            color: white;
            padding: 12px 20px;
            border-radius: 50px;
            margin-top: 10px;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideIn 0.3s ease;
            box-shadow: 0 10px 20px rgba(0,0,0,0.2);
        }

        .toast.success { border-left: 4px solid #10b981; }
        .toast.error { border-left: 4px solid #ef4444; }

        @keyframes slideIn {
            from { opacity: 0; transform: translateX(100px); }
            to { opacity: 1; transform: translateX(0); }
        }

        .result-section {
            display: none;
            text-align: center;
            margin-top: 1rem;
            padding: 2rem;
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

        @media (max-width: 900px) {
            .main-layout {
                grid-template-columns: 1fr;
            }
            .sidebar {
                border-right: none;
                border-bottom: 1px solid #fecaca;
            }
            .header h1 {
                font-size: 1.4rem;
            }
            .pages-grid {
                grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
            }
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-cut"></i> Extract Pages from PDF</h1>
        <p>Select and extract specific pages from your PDF document</p>
        
    </div>

    <div class="main-content">
        <div id="uploadSection">
            <div class="upload-area" id="dropArea">
                <div class="upload-icon"><i class="fas fa-file-pdf"></i></div>
                <h3>Choose a PDF file</h3>
                <p>Drag and drop or click to browse</p>
                <input type="file" id="pdfInput" accept=".pdf" hidden>
                <button class="btn btn-primary" id="browseBtn">
                    <i class="fas fa-folder-open"></i> Browse Files
                </button>
            </div>
        </div>

        <div id="mainLayout" class="main-layout">
            <div class="sidebar">
                <div class="file-info" id="fileInfo">
                    <div class="file-header">
                        <div class="file-icon"><i class="fas fa-file-pdf"></i></div>
                        <div class="file-details">
                            <div class="file-name" id="fileName">document.pdf</div>
                            <div class="file-stats">
                                <div class="file-stat"><i class="fas fa-layer-group"></i> <span id="pageCount">0 pages</span></div>
                                <div class="file-stat"><i class="fas fa-weight-hanging"></i> <span id="fileSize">0 MB</span></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="section-title"><i class="fas fa-images"></i> Select Pages</div>
                
                <div class="selection-info">
                    <p><i class="fas fa-info-circle"></i> Click on pages to select/deselect</p>
                    <div class="range-input">
                        <input type="text" id="rangeInput" placeholder="e.g., 1-5, 8, 10-12">
                        <button class="btn btn-secondary" id="applyRangeBtn" style="padding: 8px 16px;">Apply Range</button>
                    </div>
                </div>

                <div id="pagesGrid" class="pages-grid"></div>

                <div class="action-buttons">
                    <button class="btn btn-outline btn-full" id="selectAllBtn">
                        <i class="fas fa-check-square"></i> Select All Pages
                    </button>
                    <button class="btn btn-outline btn-full" id="deselectAllBtn">
                        <i class="fas fa-square"></i> Deselect All
                    </button>
                    <button class="btn btn-success btn-full" id="extractBtn">
                        <i class="fas fa-cut"></i> Extract Selected Pages
                    </button>
                </div>
            </div>

            <div class="preview-area">
                <div class="preview-header">
                    <div class="preview-title">Preview</div>
                    <div class="preview-controls">
                        <button class="btn btn-outline" id="prevPageBtn"><i class="fas fa-chevron-left"></i></button>
                        <span id="pageIndicator">1 / 1</span>
                        <button class="btn btn-outline" id="nextPageBtn"><i class="fas fa-chevron-right"></i></button>
                        <select id="zoomLevel" class="form-control">
                            <option value="0.5">50%</option>
                            <option value="0.75">75%</option>
                            <option value="1" selected>100%</option>
                            <option value="1.25">125%</option>
                            <option value="1.5">150%</option>
                        </select>
                    </div>
                </div>

                <div class="preview-container">
                    <canvas id="previewCanvas"></canvas>
                </div>
            </div>
        </div>

        <div id="resultSection" class="result-section">
            <div class="result-icon">
                <i class="fas fa-check-circle"></i>
            </div>
            <div class="result-title">Extraction Complete!</div>
            <div class="result-message" id="resultMessage">Pages extracted successfully</div>
            <div class="action-buttons" style="flex-direction: row; justify-content: center; margin-top: 20px;">
                <button id="downloadResultBtn" class="btn btn-success">
                    <i class="fas fa-download"></i> Download Extracted PDF
                </button>
                <button id="newDocumentResultBtn" class="btn btn-outline">
                    <i class="fas fa-plus"></i> Extract Another PDF
                </button>
            </div>
        </div>
    </div>
</div>

<div class="toast-container" id="toastContainer"></div>

   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/82.js');
echo $js_content;
?>
</script>
    </main> 
  <?php
// Get tool content from database
$tool_slug = 'extract-pdf-pages';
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