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
        .app-container {
            display: grid;
            grid-template-columns: 40% 60%;
            gap: 20px;
        }

        @media (max-width: 900px) {
            .app-container {
                grid-template-columns: 1fr;
            }
            .main-content {
                padding: 1.2rem;
            }
            .header h1 {
                font-size: 1.4rem;
            }
        }

        /* Cards */
        .upload-card, .editor-card {
            background: white;
            border-radius: 1.5rem;
            border: 1px solid #fecaca;
            overflow: hidden;
        }

        .card-header {
            background: #fef2f2;
            padding: 1rem 1.5rem;
            border-bottom: 1px solid #fecaca;
        }

        .card-header h3 {
            font-size: 1.1rem;
            color: #dc2626;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .card-body {
            padding: 1.5rem;
        }
        .upload-area.dragover {
            background: #fee2e2;
            border-color: #dc2626;
            transform: scale(0.98);
        }

        .upload-icon {
            font-size: 48px;
            color: #dc2626;
            margin-bottom: 15px;
        }

        .upload-text h3 {
            color: #1f2937;
            margin-bottom: 8px;
        }

        .upload-text p {
            color: #6b7280;
            margin-bottom: 15px;
            font-size: 0.85rem;
        }

        .btn {
            padding: 10px 24px;
            border: none;
            border-radius: 50px;
            font-size: 0.9rem;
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

        .btn-secondary {
            background: #fef2f2;
            color: #dc2626;
            border: 1px solid #fecaca;
        }

        .btn-secondary:hover {
            background: #fee2e2;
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

        .btn-warning {
            background: #f59e0b;
            color: white;
        }

        .btn-warning:hover {
            background: #d97706;
            transform: translateY(-2px);
        }

        .btn-danger {
            background: #ef4444;
            color: white;
        }

        .btn-danger:hover {
            background: #dc2626;
            transform: translateY(-2px);
        }

        /* File Info */
        .file-info {
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1rem;
            margin-bottom: 1.5rem;
            display: none;
        }

        .file-info.active {
            display: block;
        }

        .file-name {
            font-weight: 600;
            color: #dc2626;
            word-break: break-all;
        }

        .file-size {
            color: #6b7280;
            font-size: 0.8rem;
            margin-top: 5px;
        }

        /* Stats Grid */
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
            margin-top: 1.5rem;
        }

        .stat-box {
            background: #fef2f2;
            padding: 12px;
            border-radius: 1rem;
            text-align: center;
            border-left: 3px solid #dc2626;
        }

        .stat-value {
            font-size: 1.5rem;
            font-weight: 700;
            color: #dc2626;
        }

        .stat-label {
            font-size: 0.7rem;
            color: #6b7280;
        }

        /* Image Preview Container */
        .image-preview-container {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-top: 1rem;
            max-height: 150px;
            overflow-y: auto;
            padding: 10px;
            background: #fef2f2;
            border-radius: 1rem;
        }

        .image-preview {
            position: relative;
            width: 80px;
            height: 80px;
            border-radius: 0.5rem;
            overflow: hidden;
            border: 2px solid #fecaca;
            cursor: pointer;
            transition: all 0.2s;
        }

        .image-preview:hover {
            border-color: #dc2626;
            transform: scale(1.05);
        }

        .image-preview.selected {
            border-color: #dc2626;
            border-width: 3px;
        }

        .image-preview img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }

        .image-preview-remove {
            position: absolute;
            top: 2px;
            right: 2px;
            background: rgba(220, 38, 38, 0.9);
            color: white;
            border: none;
            border-radius: 50%;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            font-size: 0.7rem;
        }

        /* Page Selector */
        .page-selector {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-top: 10px;
        }

        .page-btn {
            padding: 8px 14px;
            background: white;
            border: 1px solid #fecaca;
            border-radius: 50px;
            cursor: pointer;
            font-weight: 500;
            transition: all 0.2s;
        }

        .page-btn:hover {
            border-color: #dc2626;
            background: #fef2f2;
        }

        .page-btn.active {
            background: #dc2626;
            color: white;
            border-color: #dc2626;
        }

        /* Editor Area */
        .editor-area {
            background: #f8fafc;
            border-radius: 1rem;
            padding: 1rem;
            min-height: 400px;
            position: relative;
            overflow: auto;
            margin-bottom: 1rem;
        }

        .editor-placeholder {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 300px;
            color: #94a3b8;
            text-align: center;
        }

        .editor-placeholder i {
            font-size: 48px;
            margin-bottom: 15px;
            opacity: 0.5;
        }

        .pdf-canvas-container {
            position: relative;
            background: white;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            margin: 0 auto;
            display: inline-block;
        }

        .pdf-canvas {
            display: block;
            max-width: 100%;
            height: auto;
        }

        .image-overlay {
            position: absolute;
            border: 2px dashed #dc2626;
            background: rgba(220, 38, 38, 0.1);
            cursor: move;
            min-width: 50px;
            min-height: 50px;
        }

        .image-overlay.selected {
            border: 2px solid #dc2626;
            background: rgba(220, 38, 38, 0.2);
        }

        .image-overlay img {
            width: 100%;
            height: 100%;
            object-fit: contain;
            pointer-events: none;
        }

        .image-overlay-handle {
            position: absolute;
            width: 12px;
            height: 12px;
            background: #dc2626;
            border-radius: 50%;
            bottom: -6px;
            right: -6px;
            cursor: nwse-resize;
        }

        .image-overlay-remove {
            position: absolute;
            top: -10px;
            right: -10px;
            background: #ef4444;
            color: white;
            border: none;
            border-radius: 50%;
            width: 22px;
            height: 22px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            font-size: 0.7rem;
        }

        /* Controls */
        .control-group {
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1rem;
            margin-bottom: 1rem;
        }

        .control-title {
            font-weight: 600;
            margin-bottom: 12px;
            color: #dc2626;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .slider-container {
            margin-top: 10px;
        }

        .slider-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
        }

        .slider-label {
            font-weight: 500;
            color: #1f2937;
            font-size: 0.85rem;
        }

        .slider-value {
            background: #dc2626;
            color: white;
            padding: 2px 10px;
            border-radius: 20px;
            font-size: 0.7rem;
        }

        .slider {
            width: 100%;
            height: 6px;
            -webkit-appearance: none;
            background: #fecaca;
            border-radius: 3px;
            outline: none;
        }

        .slider::-webkit-slider-thumb {
            -webkit-appearance: none;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            background: #dc2626;
            cursor: pointer;
            border: 2px solid white;
            box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        }

        .position-inputs {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
            margin-bottom: 12px;
        }

        .position-input {
            display: flex;
            flex-direction: column;
            gap: 5px;
        }

        .position-input label {
            font-size: 0.75rem;
            font-weight: 500;
            color: #1f2937;
        }

        .position-input input {
            padding: 8px;
            border: 1px solid #fecaca;
            border-radius: 8px;
            font-size: 0.85rem;
        }

        .quick-position {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
        }

        .position-btn {
            padding: 8px;
            background: white;
            border: 1px solid #fecaca;
            border-radius: 8px;
            cursor: pointer;
            font-size: 0.7rem;
            transition: all 0.2s;
            text-align: center;
        }

        .position-btn:hover {
            border-color: #dc2626;
            background: #fef2f2;
        }

        .image-list {
            max-height: 150px;
            overflow-y: auto;
            background: #fef2f2;
            border-radius: 1rem;
            padding: 0.5rem;
        }

        .image-list-item {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 8px;
            border-bottom: 1px solid #fecaca;
            cursor: pointer;
        }

        .image-list-item:hover {
            background: #fee2e2;
        }

        .image-list-item.selected {
            background: #fee2e2;
            border-left: 3px solid #dc2626;
        }

        .image-list-item-preview {
            width: 40px;
            height: 40px;
            border-radius: 6px;
            overflow: hidden;
        }

        .image-list-item-preview img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }

        .image-list-item-info {
            flex: 1;
        }

        .image-list-item-name {
            font-size: 0.75rem;
            font-weight: 500;
            color: #1f2937;
        }

        .image-list-item-size {
            font-size: 0.65rem;
            color: #6b7280;
        }

        .image-list-item-actions {
            display: flex;
            gap: 5px;
        }

        .icon-btn {
            background: none;
            border: none;
            color: #6b7280;
            cursor: pointer;
            padding: 5px;
            border-radius: 4px;
        }

        .icon-btn:hover {
            background: #fecaca;
            color: #dc2626;
        }

        /* Progress */
        .progress-container {
            margin-top: 1rem;
            display: none;
        }

        .progress-bar {
            height: 6px;
            background: #fecaca;
            border-radius: 3px;
            overflow: hidden;
        }

        .progress-fill {
            height: 100%;
            background: #dc2626;
            width: 0%;
            transition: width 0.3s;
        }

        .progress-text {
            text-align: center;
            font-size: 0.75rem;
            color: #6b7280;
            margin-top: 5px;
        }

        .loading {
            display: none;
            text-align: center;
            padding: 20px;
        }

        .loading-spinner {
            border: 3px solid #fecaca;
            border-top: 3px solid #dc2626;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
        }

        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }

        .error-message {
            background: #fee2e2;
            color: #dc2626;
            padding: 12px;
            border-radius: 1rem;
            margin-top: 1rem;
            display: none;
            font-size: 0.85rem;
        }

        .action-buttons {
            display: flex;
            gap: 10px;
            margin-top: 1rem;
            flex-wrap: wrap;
        }

        .action-buttons .btn {
            flex: 1;
            justify-content: center;
        }

        .modal {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            z-index: 1000;
            justify-content: center;
            align-items: center;
        }

        .modal-content {
            background: white;
            padding: 25px;
            border-radius: 1.5rem;
            max-width: 400px;
            width: 90%;
            text-align: center;
        }

        .modal-title {
            font-size: 1.3rem;
            color: #dc2626;
            margin-bottom: 15px;
        }

        .modal-buttons {
            display: flex;
            gap: 10px;
            margin-top: 20px;
            justify-content: center;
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
    </style>
<div class="card">
    <div class="headert">
        <h1><i class="fas fa-file-pdf"></i> PDF Image Editor</h1>
        <p>Add images to your PDF • Drag, resize, and position images on any page</p>
    </div>

    <div class="main-content">
        <div class="app-container">
            <!-- Left Panel - Upload -->
            <div class="upload-card">
                <div class="card-header">
                    <h3><i class="fas fa-upload"></i> Upload Files</h3>
                </div>
                <div class="card-body">
                    <div class="upload-area" id="dropArea">
                        <div class="upload-icon"><i class="fas fa-file-pdf"></i></div>
                        <div class="upload-text">
                            <h3>Drop PDF Here</h3>
                            <p>or click to browse</p>
                            <button class="btn btn-primary" id="browseBtn"><i class="fas fa-folder-open"></i> Browse PDF</button>
                        </div>
                        <input type="file" id="fileInput" accept=".pdf" style="display: none;">
                    </div>

                    <div class="file-info" id="fileInfo">
                        <div class="file-name" id="fileName">No PDF selected</div>
                        <div class="file-size" id="fileSize">Upload a PDF to get started</div>
                    </div>

                    <div class="upload-area" id="imageDropArea" style="padding: 1.5rem;">
                        <div class="upload-icon"><i class="fas fa-images"></i></div>
                        <div class="upload-text">
                            <h3>Add Images</h3>
                            <p>JPG, PNG, GIF supported</p>
                            <button class="btn btn-secondary" id="browseImagesBtn"><i class="fas fa-folder-open"></i> Browse Images</button>
                        </div>
                        <input type="file" id="imageInput" accept="image/*" multiple style="display: none;">
                    </div>

                    <div class="image-preview-container" id="imagePreviewContainer"></div>

                    <div class="stats-grid">
                        <div class="stat-box">
                            <div class="stat-value" id="pageCount">0</div>
                            <div class="stat-label">Pages</div>
                        </div>
                        <div class="stat-box">
                            <div class="stat-value" id="imageCount">0</div>
                            <div class="stat-label">Images</div>
                        </div>
                        <div class="stat-box">
                            <div class="stat-value" id="currentPage">1</div>
                            <div class="stat-label">Current Page</div>
                        </div>
                        <div class="stat-box">
                            <div class="stat-value" id="pdfSize">0 KB</div>
                            <div class="stat-label">PDF Size</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Panel - Editor -->
            <div class="editor-card">
                <div class="card-header">
                    <h3><i class="fas fa-edit"></i> Editor</h3>
                </div>
                <div class="card-body">
                    <div class="control-group">
                        <div class="control-title"><i class="fas fa-file"></i> Select Page</div>
                        <div class="page-selector" id="pageSelector"></div>
                    </div>

                    <div class="editor-area" id="editorArea">
                        <div class="editor-placeholder" id="editorPlaceholder">
                            <i class="fas fa-file-pdf"></i>
                            <p>Upload a PDF to start editing</p>
                            <p style="font-size: 0.8rem;">Add images and position them on your PDF pages</p>
                        </div>
                        <div id="pdfViewer" style="display: none;">
                            <div id="pdfCanvasContainer" class="pdf-canvas-container">
                                <canvas id="pdfCanvas" class="pdf-canvas"></canvas>
                            </div>
                        </div>
                    </div>

                    <div class="control-group">
                        <div class="control-title"><i class="fas fa-sliders-h"></i> Image Controls</div>
                        
                        <div class="slider-container">
                            <div class="slider-header">
                                <span class="slider-label">Image Size</span>
                                <span class="slider-value" id="imageSizeValue">100%</span>
                            </div>
                            <input type="range" min="10" max="200" value="100" class="slider" id="imageSizeSlider">
                        </div>

                        <div class="position-inputs">
                            <div class="position-input">
                                <label>X Position (%)</label>
                                <input type="number" id="positionX" value="50" min="0" max="100">
                            </div>
                            <div class="position-input">
                                <label>Y Position (%)</label>
                                <input type="number" id="positionY" value="50" min="0" max="100">
                            </div>
                        </div>

                        <div class="quick-position">
                            <button class="position-btn" id="positionTopLeft">↖ Top L</button>
                            <button class="position-btn" id="positionTopCenter">↑ Top C</button>
                            <button class="position-btn" id="positionTopRight">↗ Top R</button>
                            <button class="position-btn" id="positionMiddleLeft">← Mid L</button>
                            <button class="position-btn" id="positionCenter">● Center</button>
                            <button class="position-btn" id="positionMiddleRight">→ Mid R</button>
                            <button class="position-btn" id="positionBottomLeft">↙ Bot L</button>
                            <button class="position-btn" id="positionBottomCenter">↓ Bot C</button>
                            <button class="position-btn" id="positionBottomRight">↘ Bot R</button>
                        </div>
                    </div>

                    <div class="control-group">
                        <div class="control-title"><i class="fas fa-list"></i> Images List</div>
                        <div class="image-list" id="imageList">
                            <div style="text-align: center; color: #6b7280; padding: 20px;">No images added</div>
                        </div>
                    </div>

                    <div class="progress-container" id="progressContainer">
                        <div class="progress-bar"><div class="progress-fill" id="progressFill"></div></div>
                        <div class="progress-text" id="progressText">Processing...</div>
                    </div>

                    <div class="loading" id="loadingIndicator">
                        <div class="loading-spinner"></div>
                        <p>Processing...</p>
                    </div>

                    <div class="error-message" id="errorMessage">
                        <i class="fas fa-exclamation-circle"></i> <span id="errorText">Error</span>
                    </div>

                    <div class="action-buttons">
                        <button class="btn btn-success" id="downloadBtn" disabled><i class="fas fa-download"></i> Download PDF</button>
                        <button class="btn btn-warning" id="clearImagesBtn"><i class="fas fa-trash-alt"></i> Clear Images</button>
                        <button class="btn btn-danger" id="resetBtn"><i class="fas fa-redo"></i> Reset</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<div class="modal" id="successModal">
    <div class="modal-content">
        <h3 class="modal-title"><i class="fas fa-check-circle" style="color: #10b981;"></i> Success!</h3>
        <p>PDF with images created successfully.</p>
        <div class="modal-buttons">
            <button class="btn btn-secondary" id="closeModalBtn">Close</button>
            <button class="btn btn-success" id="modalDownloadBtn">Download</button>
        </div>
    </div>
</div>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/67.js');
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
$tool_slug = 'add-image-to-pdf';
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