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
    margin: 25px;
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

        .upload-area.dragover {
            background: #fee2e2;
            border-color: #dc2626;
        }

        .upload-icon {
            font-size: 4rem;
            color: #dc2626;
            margin-bottom: 1rem;
        }

        .upload-area h3 {
            font-size: 1.5rem;
            color: #1f2937;
            margin-bottom: 0.5rem;
        }

        .upload-area p {
            color: #6b7280;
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

        .btn-secondary {
            background: #fef2f2;
            color: #dc2626;
            border: 1px solid #fecaca;
        }

        .btn-secondary:hover {
            background: #fee2e2;
        }

        .btn-success {
            background: #10b981;
            color: white;
        }

        .btn-success:hover {
            background: #059669;
        }

        .hidden {
            display: none !important;
        }

        .editor-panel {
            animation: slideUp 0.5s ease-out;
        }

        @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .stats-bar {
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1rem 1.5rem;
            margin-bottom: 1.5rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
        }

        .stat-item {
            font-size: 0.85rem;
            color: #b91c1c;
            font-weight: 500;
        }

        .stat-item i {
            margin-right: 6px;
        }

        .margin-controls {
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1.5rem;
            margin-bottom: 1.5rem;
        }

        .margin-title {
            font-weight: 700;
            font-size: 1rem;
            color: #dc2626;
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .margin-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 1.5rem;
            margin-bottom: 1.5rem;
        }

        .margin-input {
            text-align: center;
        }

        .margin-input label {
            display: block;
            font-size: 0.8rem;
            font-weight: 600;
            color: #b91c1c;
            margin-bottom: 0.5rem;
        }

        .margin-input input {
            width: 100%;
            padding: 8px 12px;
            border: 1px solid #fecaca;
            border-radius: 8px;
            text-align: center;
            font-size: 1rem;
        }

        .margin-input input:focus {
            outline: none;
            border-color: #dc2626;
        }

        .margin-unit {
            font-size: 0.7rem;
            color: #6b7280;
            margin-top: 4px;
        }

        .preset-buttons {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            justify-content: center;
            margin-top: 1rem;
        }

        .preset-btn {
            background: white;
            border: 1px solid #fecaca;
            padding: 6px 16px;
            border-radius: 20px;
            font-size: 0.8rem;
            cursor: pointer;
            transition: all 0.2s;
        }

        .preset-btn:hover {
            background: #fee2e2;
            border-color: #dc2626;
        }

        .action-row {
            display: flex;
            gap: 10px;
            justify-content: center;
            margin-top: 1rem;
            flex-wrap: wrap;
        }

        .info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 1rem;
            margin-bottom: 1.5rem;
        }

        .info-card {
            background: #fef2f2;
            border: 1px solid #fecaca;
            border-radius: 0.8rem;
            padding: 1rem;
            text-align: center;
        }

        .info-label {
            font-size: 0.7rem;
            color: #6b7280;
            text-transform: uppercase;
        }

        .info-value {
            font-size: 1.1rem;
            font-weight: 700;
            color: #dc2626;
            margin-top: 5px;
        }

        .preview-section {
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1.5rem;
            margin-bottom: 1.5rem;
        }

        .preview-container {
            background: #f8fafc;
            border-radius: 0.8rem;
            padding: 1rem;
            display: flex;
            justify-content: center;
            overflow: auto;
            max-height: 450px;
        }

        .preview-canvas {
            max-width: 100%;
            height: auto;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .margin-visual {
            display: flex;
            justify-content: center;
            margin-top: 1rem;
        }

        .margin-box {
            width: 200px;
            height: 150px;
            border: 2px solid #dc2626;
            position: relative;
            background: white;
        }

        .margin-box .content {
            background: #fee2e2;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.7rem;
            color: #dc2626;
        }

        .margin-label {
            position: absolute;
            font-size: 0.6rem;
            color: #dc2626;
            font-weight: bold;
        }

        .action-buttons {
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
            justify-content: center;
        }

        .progress-container {
            margin-top: 1rem;
            display: none;
        }

        .progress-bar {
            height: 8px;
            background: #fecaca;
            border-radius: 4px;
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
            font-size: 0.8rem;
            color: #6b7280;
            margin-top: 5px;
        }

        .toast-container {
            position: fixed;
            bottom: 20px;
            right: 20px;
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
        }

        .toast.success { background: #10b981; }
        .toast.error { background: #ef4444; }

        @keyframes slideIn {
            from { opacity: 0; transform: translateX(100px); }
            to { opacity: 1; transform: translateX(0); }
        }

       

        @media (max-width: 768px) {
            .margin-grid {
                grid-template-columns: repeat(2, 1fr);
            }
            .action-buttons { flex-direction: column; }
            .btn { width: 100%; justify-content: center; }
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-arrows-alt"></i> PDF Margin Adjuster</h1>
        <p>Add, remove, or adjust margins on all pages of your PDF</p>
       
    </div>

    <main>
        <div id="uploadSection" class="upload-area">
            <i class="fas fa-file-pdf upload-icon"></i>
            <h3>Upload PDF File</h3>
            <p>Drag and drop or click to browse</p>
            <input type="file" id="pdfInput" accept=".pdf" hidden>
            <button class="btn btn-primary" id="browseBtn" style="margin-top: 1rem;"><i class="fas fa-folder-open"></i> Browse PDF</button>
        </div>

        <div id="editorPanel" class="editor-panel hidden">
            <div class="stats-bar">
                <span class="stat-item"><i class="fas fa-file-pdf"></i> <span id="fileName"></span></span>
                <span class="stat-item"><i class="fas fa-copy"></i> <span id="pageCount"></span> pages</span>
                <span class="stat-item"><i class="fas fa-weight-hanging"></i> <span id="fileSize"></span></span>
            </div>

            <div class="margin-controls">
                <div class="margin-title"><i class="fas fa-arrows-alt"></i> Margin Settings (in points, 1 pt = 1/72 inch)</div>
                <div class="margin-grid">
                    <div class="margin-input">
                        <label><i class="fas fa-arrow-up"></i> Top Margin</label>
                        <input type="number" id="topMargin" value="36" step="1" min="-200" max="500">
                        <div class="margin-unit">points (≈ 0.5 inch)</div>
                    </div>
                    <div class="margin-input">
                        <label><i class="fas fa-arrow-down"></i> Bottom Margin</label>
                        <input type="number" id="bottomMargin" value="36" step="1" min="-200" max="500">
                        <div class="margin-unit">points</div>
                    </div>
                    <div class="margin-input">
                        <label><i class="fas fa-arrow-left"></i> Left Margin</label>
                        <input type="number" id="leftMargin" value="36" step="1" min="-200" max="500">
                        <div class="margin-unit">points</div>
                    </div>
                    <div class="margin-input">
                        <label><i class="fas fa-arrow-right"></i> Right Margin</label>
                        <input type="number" id="rightMargin" value="36" step="1" min="-200" max="500">
                        <div class="margin-unit">points</div>
                    </div>
                </div>
                <div class="preset-buttons">
                    <button class="preset-btn" data-top="36" data-bottom="36" data-left="36" data-right="36">Standard (0.5")</button>
                    <button class="preset-btn" data-top="72" data-bottom="72" data-left="72" data-right="72">Wide (1")</button>
                    <button class="preset-btn" data-top="18" data-bottom="18" data-left="18" data-right="18">Narrow (0.25")</button>
                    <button class="preset-btn" data-top="0" data-bottom="0" data-left="0" data-right="0">No Margins</button>
                    <button class="preset-btn" data-top="-36" data-bottom="-36" data-left="-36" data-right="-36">Crop 0.5"</button>
                </div>
                <div class="action-row">
                    <button id="applyPreviewBtn" class="btn btn-secondary"><i class="fas fa-eye"></i> Preview Changes</button>
                    <button id="resetMarginsBtn" class="btn btn-secondary"><i class="fas fa-undo"></i> Reset to Zero</button>
                </div>
                <div style="margin-top: 12px; font-size: 0.7rem; color: #6b7280; text-align: center;">
                    <i class="fas fa-info-circle"></i> Positive values = add white space | Negative values = crop content
                </div>
            </div>

            <div class="info-grid">
                <div class="info-card">
                    <div class="info-label">Original Size</div>
                    <div class="info-value" id="originalSize">-</div>
                </div>
                <div class="info-card">
                    <div class="info-label">New Size</div>
                    <div class="info-value" id="newSize">-</div>
                </div>
                <div class="info-card">
                    <div class="info-label">Size Change</div>
                    <div class="info-value" id="sizeChange">-</div>
                </div>
            </div>

            <div class="preview-section">
                <div class="margin-title"><i class="fas fa-eye"></i> Preview (First Page)</div>
                <div class="preview-container">
                    <canvas id="previewCanvas" class="preview-canvas"></canvas>
                </div>
                <div class="margin-visual">
                    <div style="text-align: center; font-size: 0.7rem; color: #6b7280;">
                        <i class="fas fa-info-circle"></i> Preview shows how margins will be applied
                    </div>
                </div>
            </div>

            <div class="action-buttons">
                <button id="applyBtn" class="btn btn-primary"><i class="fas fa-magic"></i> Apply Margins & Download</button>
                <button id="clearBtn" class="btn btn-secondary"><i class="fas fa-trash-alt"></i> Clear & New</button>
            </div>

            <div id="progressContainer" class="progress-container">
                <div class="progress-bar"><div id="progressFill" class="progress-fill"></div></div>
                <div class="progress-text" id="progressText">Processing...</div>
            </div>
        </div>
    </main>
   
</div>

<div class="toast-container" id="toastContainer"></div>
   
   
   
   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/92.js');
echo $js_content;
?>
</script>
    </main> 
   <?php 

<!-- Tool Content Section (Editable from Admin) -->
<?php
$tool_slug = 'pdf-margin-adjuster';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php'; ?>