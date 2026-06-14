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

        .hidden {
            display: none !important;
        }

        .main-layout {
            display: none;
            grid-template-columns: 350px 1fr;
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

        .setting-card {
            background: white;
            border-radius: 1rem;
            padding: 1rem;
            margin-bottom: 1.5rem;
            border: 1px solid #fecaca;
        }

        .setting-group {
            margin-bottom: 1rem;
        }

        .setting-group label {
            font-weight: 600;
            display: block;
            margin-bottom: 8px;
            color: #1f2937;
            font-size: 0.85rem;
        }

        .setting-group label i {
            color: #dc2626;
            margin-right: 6px;
        }

        input[type="range"] {
            width: 100%;
            height: 6px;
            -webkit-appearance: none;
            background: #fecaca;
            border-radius: 3px;
            outline: none;
            cursor: pointer;
        }

        input[type="range"]::-webkit-slider-thumb {
            -webkit-appearance: none;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            background: #dc2626;
            cursor: pointer;
            border: 2px solid white;
            box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        }

        .range-value {
            display: inline-block;
            background: #dc2626;
            color: white;
            padding: 2px 8px;
            border-radius: 20px;
            font-size: 0.7rem;
            margin-left: 10px;
        }

        .slider-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 5px;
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
            .headert h1 {
                font-size: 1.4rem;
            }
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-file-pdf"></i> Enhance PDF Online</h1>
        <p>Improve PDF quality • Adjust brightness, contrast, sharpness & saturation</p>
       
    </div>

    <div class="main-content">
        <div id="uploadSection">
            <div class="upload-area" id="dropArea">
                <div class="upload-icon"><i class="fas fa-file-pdf"></i></div>
                <h3>Choose PDF files</h3>
                <p>Drag and drop or click to browse (multiple files allowed)</p>
                <input type="file" id="pdfInput" accept=".pdf" multiple hidden>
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

                <div class="setting-card">
                    <div class="section-title"><i class="fas fa-sliders-h"></i> Enhancement Settings</div>
                    
                    <div class="setting-group">
                        <div class="slider-header">
                            <label><i class="fas fa-sun"></i> Brightness</label>
                            <span class="range-value" id="brightnessVal">0%</span>
                        </div>
                        <input type="range" id="brightnessSlider" min="-100" max="100" value="0">
                    </div>

                    <div class="setting-group">
                        <div class="slider-header">
                            <label><i class="fas fa-adjust"></i> Contrast</label>
                            <span class="range-value" id="contrastVal">0%</span>
                        </div>
                        <input type="range" id="contrastSlider" min="-100" max="100" value="0">
                    </div>

                    <div class="setting-group">
                        <div class="slider-header">
                            <label><i class="fas fa-eye"></i> Sharpness</label>
                            <span class="range-value" id="sharpnessVal">0%</span>
                        </div>
                        <input type="range" id="sharpnessSlider" min="0" max="100" value="0">
                    </div>

                    <div class="setting-group">
                        <div class="slider-header">
                            <label><i class="fas fa-palette"></i> Saturation</label>
                            <span class="range-value" id="saturationVal">0%</span>
                        </div>
                        <input type="range" id="saturationSlider" min="-100" max="100" value="0">
                    </div>
                </div>

                <div class="action-buttons">
                    <button class="btn btn-success btn-full" id="applyEnhanceBtn">
                        <i class="fas fa-magic"></i> Apply Enhancement
                    </button>
                    <button class="btn btn-outline btn-full" id="resetEnhanceBtn">
                        <i class="fas fa-redo"></i> Reset Settings
                    </button>
                </div>

                <div class="add-more-btn" id="addMoreBtn">
                    <i class="fas fa-plus-circle"></i> Add More PDF Files
                </div>
            </div>

            <div class="preview-area">
                <div class="preview-header">
                    <div class="preview-title">Live Preview</div>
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
            <div class="result-title">Enhancement Complete!</div>
            <div class="result-message" id="resultMessage">Your PDF has been enhanced successfully</div>
            <div class="action-buttons" style="flex-direction: row; justify-content: center; margin-top: 20px;">
                <button id="downloadResultBtn" class="btn btn-success">
                    <i class="fas fa-download"></i> Download Enhanced PDF
                </button>
                <button id="newDocumentResultBtn" class="btn btn-outline">
                    <i class="fas fa-plus"></i> Process Another PDF
                </button>
            </div>
        </div>
    </div>
</div>

<div class="toast-container" id="toastContainer"></div>

   
   
   
   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/80.js');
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


<!-- Tool Content Section (Editable from Admin) -->
<?php
$tool_slug = 'enhance-pdf-online-free';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php';
?>