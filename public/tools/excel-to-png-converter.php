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
  
    <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
    <style>
        

        .converter-container {
            max-width: 90%;
            width: 100%;
            background: white;
            border-radius: 2rem;
            box-shadow: 0 20px 40px rgba(220, 38, 38, 0.15);
            overflow: hidden;
            margin:0 auto;
        }

       
        .format-badges {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            justify-content: center;
            margin-top: 10px;
        }

        .format-badge {
            background: rgba(255,255,255,0.2);
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.7rem;
            font-weight: 500;
        }

        .main-content {
            padding: 2rem;
        }

        .upload-area {
            background: #fef2f2;
            border: 3px dashed #f87171;
            border-radius: 2rem;
            padding: 3rem 2rem;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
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

        .controls-section {
            display: flex;
            gap: 1.5rem;
            margin-top: 1.5rem;
            flex-wrap: wrap;
        }

        .control-group {
            flex: 1;
            min-width: 200px;
        }

        .control-group label {
            font-weight: 600;
            display: block;
            margin-bottom: 0.5rem;
            color: #1f2937;
            font-size: 0.85rem;
        }

        .control-group label i {
            color: #dc2626;
            margin-right: 6px;
        }

        select, input {
            width: 100%;
            padding: 0.7rem;
            border-radius: 12px;
            border: 1px solid #fecaca;
            background: white;
            font-size: 0.9rem;
            cursor: pointer;
        }

        input[type="range"] {
            padding: 0;
            cursor: pointer;
        }

        .quality-section {
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1rem;
            margin-top: 1rem;
            border: 1px solid #fecaca;
        }

        .quality-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
        }

        .quality-value {
            color: #dc2626;
            font-weight: 600;
        }

        .scale-section {
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1rem;
            margin-top: 1rem;
            border: 1px solid #fecaca;
        }

        .preview-section {
            background: #fef2f2;
            border-radius: 1.5rem;
            padding: 1.5rem;
            margin-top: 1.5rem;
            border: 1px solid #fecaca;
        }

        .preview-title {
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

        .table-container {
            overflow-x: auto;
            max-height: 500px;
            overflow-y: auto;
            background: white;
            border-radius: 1rem;
            border: 1px solid #fecaca;
        }

        #excelTable {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.8rem;
        }

        #excelTable th {
            background: #dc2626;
            color: white;
            padding: 10px;
            text-align: center;
            font-weight: 600;
            position: sticky;
            top: 0;
            z-index: 10;
            border: 1px solid #b91c1c;
        }

        #excelTable td {
            padding: 8px;
            border: 1px solid #fecaca;
            text-align: center;
        }

        #excelTable tr:nth-child(even) {
            background: #fef2f2;
        }

        .action-section {
            display: flex;
            gap: 1rem;
            margin-top: 1.5rem;
            flex-wrap: wrap;
        }

        .btn {
            padding: 12px 24px;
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

        .btn-primary:hover:not(:disabled) {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .btn-primary:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        .btn-success {
            background: #10b981;
            color: white;
        }

        .btn-success:hover:not(:disabled) {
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
            min-width: 280px;
        }

        .loading-text {
            font-weight: 600;
            color: #dc2626;
            margin-top: 10px;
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
            box-shadow: 0 10px 20px rgba(0,0,0,0.2);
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

        .error-message {
            background: #fee2e2;
            color: #dc2626;
            padding: 12px;
            border-radius: 1rem;
            margin-top: 1rem;
            display: none;
            font-size: 0.85rem;
        }

        @media (max-width: 780px) {
            .main-content {
                padding: 1.2rem;
            }
            .header h1 {
                font-size: 1.4rem;
            }
            .controls-section {
                flex-direction: column;
            }
            .action-section {
                flex-direction: column;
            }
            .btn {
                justify-content: center;
            }
        }
    </style>

<div class="converter-container">
    <div class="headert">
        <h1><i class="fas fa-file-excel"></i> Excel to PNG Converter</h1>
        <p>Convert Excel spreadsheets to high-quality PNG images</p>
        <div class="format-badges">
            <span class="format-badge">Excel to PNG</span>
            <span class="format-badge">Lossless Quality</span>
            <span class="format-badge">Adjustable Scale</span>
            <span class="format-badge">Free Tool</span>
        </div>
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon"><i class="fas fa-file-excel"></i></div>
                <h3>Drop Excel file here</h3>
                <p>Supports .xlsx, .xls, .csv files</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Choose File
                </button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-bolt"></i> Fast</div>
                    <div class="badge-item"><i class="fas fa-lock"></i> Secure</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> 100% Free</div>
                </div>
                <input type="file" id="fileInput" accept=".xlsx,.xls,.csv" style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="controls-section">
                <div class="control-group">
                    <label><i class="fas fa-table"></i> Select Sheet</label>
                    <select id="sheetSelect">
                        <option value="">No sheet available</option>
                    </select>
                </div>
                <div class="control-group">
                    <label><i class="fas fa-arrows-alt"></i> Cell Range</label>
                    <input type="text" id="rangeInput" placeholder="e.g., A1:D10 (Leave empty for entire sheet)">
                </div>
            </div>

            <div class="quality-section">
                <div class="quality-header">
                    <span><i class="fas fa-chart-line"></i> Scale Factor</span>
                    <span class="quality-value" id="scaleValue">1x</span>
                </div>
                <input type="range" id="scaleSlider" min="0.5" max="3" step="0.1" value="1">
                <div style="display: flex; justify-content: space-between; margin-top: 5px;">
                    <span style="font-size: 0.7rem;">Smaller</span>
                    <span style="font-size: 0.7rem;">Normal</span>
                    <span style="font-size: 0.7rem;">Larger</span>
                </div>
                <p style="font-size: 0.7rem; color: #6b7280; margin-top: 8px;">
                    Higher scale = Better quality but larger image size
                </p>
            </div>

            <div class="preview-section">
                <div class="preview-title"><i class="fas fa-eye"></i> Data Preview</div>
                <div class="table-container" id="tableContainer">
                    <p style="text-align: center; color: #6b7280; padding: 40px;">No file selected. Upload an Excel file to see preview.</p>
                </div>
            </div>

            <div class="error-message" id="errorMessage"></div>

            <div class="action-section">
                <button class="btn btn-primary" id="convertBtn" disabled>
                    <i class="fas fa-image"></i> Convert to PNG
                </button>
                <button class="btn btn-success" id="downloadBtn" disabled>
                    <i class="fas fa-download"></i> Download PNG
                </button>
                <button class="btn btn-outline" id="resetBtn">
                    <i class="fas fa-redo"></i> Reset
                </button>
            </div>
        </div>
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="spinner"></div>
        <div id="loadingText" class="loading-text">Processing Excel file...</div>
    </div>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>

    <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/151.js');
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
$tool_slug = 'excel-to-png-converter';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php';
?>