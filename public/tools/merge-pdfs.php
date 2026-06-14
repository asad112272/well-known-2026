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
  
    <script src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/sortablejs@latest/Sortable.min.js"></script>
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

        .btn-red {
            background: #dc2626;
            color: white;
        }

        .btn-red:hover {
            background: #b91c1c;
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

        .files-list {
            background: white;
            border-radius: 1rem;
            padding: 1rem;
            margin-bottom: 1.5rem;
            border: 1px solid #fecaca;
        }

        .files-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1rem;
            padding-bottom: 0.5rem;
            border-bottom: 1px solid #fecaca;
        }

        .files-title {
            font-weight: 700;
            color: #dc2626;
        }

        .file-items {
            max-height: 400px;
            overflow-y: auto;
        }

        .file-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px;
            margin-bottom: 8px;
            background: #fef2f2;
            border-radius: 10px;
            cursor: grab;
            transition: all 0.2s;
            border: 1px solid #fecaca;
        }

        .file-item:hover {
            background: #fee2e2;
            transform: translateX(3px);
        }

        .file-item.dragging {
            opacity: 0.5;
        }

        .file-info {
            display: flex;
            align-items: center;
            gap: 12px;
            flex: 1;
            overflow: hidden;
        }

        .file-preview-icon {
            width: 40px;
            height: 40px;
            background: #dc2626;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
        }

        .file-details {
            flex: 1;
            overflow: hidden;
        }

        .file-name {
            font-weight: 600;
            font-size: 0.85rem;
            color: #1f2937;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .file-size {
            font-size: 0.7rem;
            color: #6b7280;
        }

        .file-pages {
            font-size: 0.7rem;
            color: #dc2626;
            background: #fee2e2;
            padding: 2px 8px;
            border-radius: 20px;
        }

        .remove-file {
            background: none;
            border: none;
            color: #dc2626;
            cursor: pointer;
            padding: 8px;
            border-radius: 50%;
            transition: all 0.2s;
        }

        .remove-file:hover {
            background: #fee2e2;
            color: #b91c1c;
        }

        .add-more-btn {
            background: #fef2f2;
            border: 2px dashed #dc2626;
            padding: 12px;
            border-radius: 1rem;
            text-align: center;
            color: #dc2626;
            font-weight: 600;
            cursor: pointer;
            margin-top: 1rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            transition: all 0.2s;
        }

        .add-more-btn:hover {
            background: #fee2e2;
        }

        .stats-info {
            background: white;
            border-radius: 1rem;
            padding: 1rem;
            margin-bottom: 1.5rem;
            border: 1px solid #fecaca;
        }

        .stat-item {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
            font-size: 0.85rem;
        }

        .stat-label {
            color: #6b7280;
        }

        .stat-value {
            font-weight: 600;
            color: #dc2626;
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
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-object-group"></i> Merge PDF Online</h1>
        <p>Combine multiple PDF files into one document • Drag to reorder • Add files incrementally</p>
       
    </div>

    <div class="main-content">
        <div id="uploadSection">
            <div class="upload-area" id="dropArea">
                <div class="upload-icon"><i class="fas fa-file-pdf"></i></div>
                <h3>Choose PDF files to merge</h3>
                <p>Drag and drop or click to browse (multiple files allowed)</p>
                <input type="file" id="pdfInput" accept=".pdf" multiple hidden>
                <button class="btn btn-primary" id="browseBtn">
                    <i class="fas fa-folder-open"></i> Browse Files
                </button>
            </div>
        </div>

        <div id="mainLayout" class="main-layout">
            <div class="sidebar">
                <div class="files-list">
                    <div class="files-header">
                        <div class="files-title"><i class="fas fa-list"></i> Files to Merge</div>
                        <span id="fileCount">0 files</span>
                    </div>
                    <div id="filesContainer" class="file-items"></div>
                    <div class="add-more-btn" id="addMoreBtn">
                        <i class="fas fa-plus-circle"></i> Add More PDF Files
                    </div>
                </div>

                <div class="stats-info">
                    <div class="stat-item">
                        <span class="stat-label">Total Files:</span>
                        <span class="stat-value" id="totalFiles">0</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Total Pages:</span>
                        <span class="stat-value" id="totalPages">0</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Total Size:</span>
                        <span class="stat-value" id="totalSize">0 MB</span>
                    </div>
                </div>

                <div class="action-buttons">
                    <button class="btn btn-success btn-full" id="mergeBtn">
                        <i class="fas fa-object-group"></i> Merge PDFs
                    </button>
                    <button class="btn btn-outline btn-full" id="clearAllBtn">
                        <i class="fas fa-trash-alt"></i> Clear All
                    </button>
                </div>
            </div>

            <div class="preview-area">
                <div class="preview-header">
                    <div class="preview-title">Preview (First Page)</div>
                    <div class="preview-controls">
                        <span id="currentFilePreview" style="font-size:0.8rem; color:#6b7280;"></span>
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
            <div class="result-title">PDFs Merged Successfully!</div>
            <div class="result-message" id="resultMessage">Your PDF files have been merged</div>
            <div class="action-buttons" style="flex-direction: row; justify-content: center; margin-top: 20px;">
                <button id="downloadResultBtn" class="btn btn-red">
                    <i class="fas fa-download"></i> Download Merged PDF
                </button>
                <button id="newDocumentResultBtn" class="btn btn-outline">
                    <i class="fas fa-plus"></i> Merge More PDFs
                </button>
            </div>
        </div>
    </div>
</div>

<div class="toast-container" id="toastContainer"></div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>

   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/88.js');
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
$tool_slug = 'merge-pdfs';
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