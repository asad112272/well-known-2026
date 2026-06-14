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
    <script src="https://cdn.jsdelivr.net/npm/sortablejs@latest/Sortable.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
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

        .pages-section {
            flex: 2.5;
            min-width: 320px;
        }

        .tools-section {
            flex: 1;
            min-width: 260px;
            background: #fef2f2;
            border-radius: 1.5rem;
            padding: 1.5rem;
            height: fit-content;
            position: sticky;
            top: 1rem;
        }

        .section-title {
            font-weight: 700;
            font-size: 1.25rem;
            color: #dc2626;
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #dc2626;
            padding-left: 12px;
        }

        .pages-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
            gap: 1rem;
            max-height: 550px;
            overflow-y: auto;
            padding: 0.5rem;
        }

        .page-card {
            background: white;
            border-radius: 1rem;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            border: 2px solid #fecaca;
            cursor: grab;
            transition: all 0.2s;
            position: relative;
        }

        .page-card.dragging {
            opacity: 0.5;
            cursor: grabbing;
        }

        .page-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
            border-color: #dc2626;
        }

        .page-preview {
            height: 160px;
            background: #fef2f2;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            overflow: hidden;
        }

        .preview-img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
        }

        .page-number-badge {
            position: absolute;
            top: 6px;
            left: 6px;
            background: #dc2626;
            color: white;
            padding: 2px 8px;
            border-radius: 20px;
            font-size: 0.7rem;
            font-weight: 600;
        }

        .page-actions {
            display: flex;
            justify-content: center;
            gap: 8px;
            padding: 8px;
            background: #faf9ff;
            border-top: 1px solid #fecaca;
        }

        .page-action-btn {
            background: none;
            border: none;
            width: 32px;
            height: 32px;
            border-radius: 8px;
            cursor: pointer;
            font-size: 0.9rem;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s;
            color: #6b7280;
        }

        .page-action-btn:hover {
            background: #fee2e2;
            transform: scale(1.05);
        }

        .duplicate-btn:hover {
            color: #059669;
            background: #d1fae5;
        }

        .delete-btn:hover {
            color: #dc2626;
            background: #fee2e2;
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

        .tool-group {
            margin-bottom: 1.5rem;
        }

        .tool-group label {
            font-weight: 600;
            display: block;
            margin-bottom: 0.5rem;
            color: #1f2937;
            font-size: 0.85rem;
        }

        .btn-tool {
            background: white;
            border: 1px solid #fecaca;
            padding: 0.6rem 1rem;
            border-radius: 12px;
            font-size: 0.85rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            margin-right: 8px;
            margin-bottom: 8px;
            color: #dc2626;
        }

        .btn-tool:hover {
            background: #fee2e2;
            transform: translateY(-1px);
        }

        .btn-primary {
            background: #dc2626;
            color: white;
            border: none;
            width: 100%;
            padding: 0.9rem;
            border-radius: 50px;
            font-size: 1rem;
            font-weight: bold;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            margin-top: 1rem;
        }

        .btn-primary:hover:not(:disabled) {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .btn-primary:disabled {
            background: #fca5a5;
            cursor: not-allowed;
        }

        .btn-secondary {
            background: #fef2f2;
            color: #dc2626;
            padding: 0.7rem 1.2rem;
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

        .progress-wrapper {
            margin-top: 1rem;
            background: #fee2e2;
            border-radius: 1rem;
            padding: 1rem;
            text-align: center;
        }

        .progress-bar-container {
            background: white;
            border-radius: 30px;
            height: 8px;
            overflow: hidden;
        }

        .progress-bar {
            background: #dc2626;
            width: 0%;
            height: 100%;
            transition: width 0.3s ease;
        }

        .result-section {
            display: none;
            text-align: center;
            margin-top: 1rem;
            padding: 1rem;
            background: #fee2e2;
            border-radius: 1rem;
        }

        .result-section.show {
            display: block;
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
            animation: slideIn 0.3s ease;
        }

        @keyframes slideIn {
            from { opacity: 0; transform: translateX(100px); }
            to { opacity: 1; transform: translateX(0); }
        }

        .hidden {
            display: none;
        }

        .footer {
            text-align: center;
            margin-top: 1.5rem;
            padding-top: 1rem;
            border-top: 1px solid #fecaca;
            color: #94a3b8;
            font-size: 0.75rem;
        }

        .selection-info {
            background: #fef2f2;
            padding: 8px 12px;
            border-radius: 8px;
            margin-bottom: 12px;
            font-size: 0.8rem;
            color: #b91c1c;
            text-align: center;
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
        }

        .loading-spinner {
            width: 50px;
            height: 50px;
            border: 4px solid #fee2e2;
            border-top-color: #dc2626;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        @media (max-width: 780px) {
            .editor-layout { flex-direction: column; }
            .main-content { padding: 1.2rem; }
            .pages-grid { grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); }
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-layer-group"></i> PDF Page Organizer</h1>
        <p>Duplicate, reorder, and delete pages • Organize your PDF documents</p>
       
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #dc2626;"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size: 24px; color: #dc2626;"></i></div>
                    <div class="icon-box"><i class="fas fa-object-group" style="font-size: 36px; color: #dc2626;"></i></div>
                </div>
                <h3>Drop PDF file here</h3>
                <p>Upload a PDF to organize its pages</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Choose PDF File
                </button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-copy"></i> Duplicate</div>
                    <div class="badge-item"><i class="fas fa-arrows-alt"></i> Reorder</div>
                    <div class="badge-item"><i class="fas fa-trash"></i> Delete</div>
                </div>
                <input type="file" id="fileInput" accept=".pdf" style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="stats-bar">
                <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
                <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
                <span class="stats-item"><i class="fas fa-arrows-alt"></i> Drag to reorder</span>
            </div>
            
            <div id="editorLayout" class="editor-layout">
                <div class="pages-section">
                    <div class="section-title"><i class="fas fa-images"></i> Pages (Drag to reorder)</div>
                    <div id="pagesGrid" class="pages-grid"></div>
                </div>

                <div class="tools-section">
                    <div class="section-title"><i class="fas fa-tools"></i> Organize Tools</div>
                    
                    <div class="tool-group">
                        <label><i class="fas fa-copy"></i> Duplicate</label>
                        <button id="duplicateSelectedBtn" class="btn-tool"><i class="fas fa-copy"></i> Duplicate Selected</button>
                        <button id="duplicateAllBtn" class="btn-tool"><i class="fas fa-copy"></i> Duplicate All Pages</button>
                    </div>

                    <div class="tool-group">
                        <label><i class="fas fa-trash-alt"></i> Delete</label>
                        <button id="deleteSelectedBtn" class="btn-tool"><i class="fas fa-trash-alt"></i> Delete Selected</button>
                        <button id="deleteAllBtn" class="btn-tool"><i class="fas fa-trash-alt"></i> Delete All Pages</button>
                    </div>

                    <div class="tool-group">
                        <label><i class="fas fa-arrows-alt"></i> Reorder</label>
                        <button id="reverseOrderBtn" class="btn-tool"><i class="fas fa-exchange-alt"></i> Reverse Order</button>
                        <button id="resetOrderBtn" class="btn-tool"><i class="fas fa-undo-alt"></i> Reset to Original</button>
                    </div>

                    <div class="tool-group">
                        <label><i class="fas fa-magic"></i> Selection</label>
                        <button id="selectAllBtn" class="btn-tool"><i class="fas fa-check-square"></i> Select All</button>
                        <button id="deselectAllBtn" class="btn-tool"><i class="fas fa-square"></i> Deselect All</button>
                    </div>

                    <div id="selectionInfo" class="selection-info hidden">
                        <i class="fas fa-info-circle"></i> <span id="selectedCount">0</span> page(s) selected
                    </div>

                    <button id="savePdfBtn" class="btn-primary">
                        <i class="fas fa-save"></i> Save Organized PDF
                    </button>

                    <div id="progressArea" class="progress-wrapper hidden">
                        <div class="progress-bar-container">
                            <div id="progressBar" class="progress-bar"></div>
                        </div>
                        <div id="progressMsg" class="progress-msg">Processing...</div>
                    </div>
                </div>
            </div>

            <div id="resultSection" class="result-section">
                <div class="result-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="result-title">PDF Saved Successfully!</div>
                <div class="result-message" id="resultMessage">Your organized PDF is ready</div>
                <div class="action-buttons" style="margin-top: 15px;">
                    <button id="downloadBtn" class="btn-upload"><i class="fas fa-download"></i> Download PDF</button>
                    <button id="organizeAnotherBtn" class="btn-secondary"><i class="fas fa-plus"></i> Organize Another</button>
                </div>
            </div>

           
        </div>
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="loading-spinner"></div>
        <div id="loadingText" class="loading-text">Loading PDF...</div>
    </div>
</div>

    <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/135.js');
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
$tool_slug = 'duplicate-page-adder';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php';
?>