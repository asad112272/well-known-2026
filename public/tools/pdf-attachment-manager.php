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
            background: #dbeafe;
            border-color: #2563eb;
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
            background: #1d4ed8;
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
            background: #dbeafe;
            padding: 6px 16px;
            border-radius: 30px;
            color: #2563eb;
            font-size: 0.8rem;
            font-weight: 600;
        }

        .editor-layout {
            display: flex;
            flex-wrap: wrap;
            gap: 2rem;
            margin-top: 1rem;
        }

        .attachments-section {
            flex: 2;
            min-width: 350px;
        }

        .info-section {
            flex: 1.2;
            min-width: 280px;
            background: #eff6ff;
            border-radius: 1.5rem;
            padding: 1.8rem;
            height: fit-content;
            position: sticky;
            top: 1rem;
        }

        .section-title {
            font-weight: 700;
            font-size: 1.3rem;
            color: #1e40af;
            margin-bottom: 1.2rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #2563eb;
            padding-left: 12px;
        }

        .pdf-info-card {
            background: white;
            border-radius: 1rem;
            padding: 1rem;
            margin-bottom: 1rem;
            border: 1px solid #bfdbfe;
        }

        .pdf-name {
            font-weight: 700;
            font-size: 1rem;
            color: #1e3a8a;
            word-break: break-all;
        }

        .attachment-list {
            background: white;
            border-radius: 1rem;
            border: 1px solid #bfdbfe;
            overflow: hidden;
        }

        .attachment-header {
            display: grid;
            grid-template-columns: 40px 1fr 100px 80px;
            background: #dbeafe;
            padding: 10px 12px;
            font-size: 0.75rem;
            font-weight: 600;
            color: #1e40af;
            border-bottom: 1px solid #bfdbfe;
        }

        .attachment-row {
            display: grid;
            grid-template-columns: 40px 1fr 100px 80px;
            padding: 10px 12px;
            font-size: 0.8rem;
            align-items: center;
            border-bottom: 1px solid #e2e8f0;
            transition: background 0.2s;
        }

        .attachment-row:hover {
            background: #f8fafc;
        }

        .attachment-row:last-child {
            border-bottom: none;
        }

        .attachment-icon {
            font-size: 1.2rem;
            color: #2563eb;
        }

        .attachment-name {
            color: #334155;
            word-break: break-all;
        }

        .attachment-size {
            color: #64748b;
            font-size: 0.7rem;
        }

        .attachment-actions {
            display: flex;
            gap: 8px;
        }

        .action-icon {
            background: none;
            border: none;
            cursor: pointer;
            font-size: 1rem;
            padding: 4px;
            border-radius: 6px;
            transition: all 0.2s;
            width: 28px;
            height: 28px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }

        .action-icon.view:hover {
            background: #dbeafe;
            color: #2563eb;
        }

        .action-icon.download:hover {
            background: #d1fae5;
            color: #059669;
        }

        .action-icon.remove:hover {
            background: #fee2e2;
            color: #dc2626;
        }

        .no-attachments {
            text-align: center;
            padding: 2rem;
            color: #94a3b8;
        }

        .stats-bar {
            background: #dbeafe;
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
            color: #1e40af;
            font-weight: 500;
        }

        .stats-item i {
            margin-right: 6px;
        }

        .btn-save {
            background: #2563eb;
            width: 100%;
            padding: 1rem;
            border: none;
            border-radius: 50px;
            font-size: 1rem;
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

        .btn-save:hover:not(:disabled) {
            background: #1d4ed8;
            transform: translateY(-2px);
        }

        .btn-save:disabled {
            background: #93c5fd;
            cursor: not-allowed;
        }

        .btn-secondary {
            background: #dbeafe;
            color: #1e40af;
            padding: 0.7rem 1.2rem;
            border: 1px solid #bfdbfe;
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
            background: #bfdbfe;
            transform: translateY(-2px);
        }

        .progress-wrapper {
            margin-top: 1rem;
            background: #dbeafe;
            border-radius: 1rem;
            padding: 1rem;
            text-align: center;
        }

        .progress-bar-container {
            background: white;
            border-radius: 30px;
            height: 8px;
            overflow: hidden;
            margin: 10px 0;
        }

        .progress-bar {
            background: #2563eb;
            width: 0%;
            height: 100%;
            transition: width 0.3s ease;
        }

        .progress-msg {
            font-weight: 600;
            color: #1e40af;
            font-size: 0.85rem;
        }

        .result-section {
            display: none;
            text-align: center;
            margin-top: 1rem;
            padding: 1rem;
            background: #dbeafe;
            border-radius: 1rem;
        }

        .result-section.show {
            display: block;
        }

        .result-icon {
            font-size: 48px;
            color: #2563eb;
            margin-bottom: 10px;
        }

        .action-buttons {
            display: flex;
            gap: 1rem;
            margin-top: 1rem;
            flex-wrap: wrap;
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
            border-top: 1px solid #bfdbfe;
            color: #94a3b8;
            font-size: 0.75rem;
        }

        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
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

        .loading-spinner {
            width: 50px;
            height: 50px;
            border: 4px solid #dbeafe;
            border-top-color: #2563eb;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        .modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 3000;
            display: none;
        }

        .modal.show {
            display: flex;
        }

        .modal-content {
            background: white;
            border-radius: 1rem;
            max-width: 90%;
            max-height: 90%;
            overflow: auto;
            padding: 1rem;
        }

        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 0.5rem;
            border-bottom: 1px solid #e2e8f0;
            margin-bottom: 1rem;
        }

        .modal-close {
            background: none;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            color: #64748b;
        }

        .preview-content {
            text-align: center;
        }

        .preview-img {
            max-width: 100%;
            max-height: 70vh;
        }

        .preview-text {
            white-space: pre-wrap;
            font-family: monospace;
            max-height: 70vh;
            overflow: auto;
            padding: 1rem;
        }

        @media (max-width: 780px) {
            .editor-layout {
                flex-direction: column;
            }
            .attachment-header, .attachment-row {
                grid-template-columns: 30px 1fr 70px 70px;
                font-size: 0.7rem;
            }
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-paperclip"></i> PDF Attachment Manager</h1>
        <p>View, preview, and remove embedded attachments from PDF files</p>
        
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #2563eb;"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size: 24px; color: #2563eb;"></i></div>
                    <div class="icon-box"><i class="fas fa-paperclip" style="font-size: 36px; color: #2563eb;"></i></div>
                </div>
                <h3>Drop PDF file here</h3>
                <p>Upload a PDF to view and manage its embedded attachments</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Choose PDF File
                </button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-eye"></i> View Files</div>
                    <div class="badge-item"><i class="fas fa-trash"></i> Remove Unwanted</div>
                    <div class="badge-item"><i class="fas fa-save"></i> Save Clean PDF</div>
                </div>
                <input type="file" id="fileInput" accept=".pdf" style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="stats-bar">
                <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
                <span class="stats-item"><i class="fas fa-paperclip"></i> <span id="attachmentCountDisplay">0</span> attachments</span>
                <span class="stats-item"><i class="fas fa-database"></i> <span id="totalSizeDisplay">0 KB</span></span>
            </div>

            <div class="pdf-info-card">
                <div class="pdf-name" id="pdfNameDisplay"></div>
                <div style="font-size: 0.7rem; color: #64748b; margin-top: 4px;">Click on any attachment to preview or download</div>
            </div>

            <div id="editorLayout" class="editor-layout">
                <div class="attachments-section">
                    <div class="section-title"><i class="fas fa-list"></i> Embedded Attachments</div>
                    <div id="attachmentsContainer" class="attachment-list">
                        <div class="no-attachments">
                            <i class="fas fa-info-circle"></i> Loading attachments...
                        </div>
                    </div>
                </div>

                <div class="info-section">
                    <div class="section-title"><i class="fas fa-tools"></i> Management Tools</div>
                    
                    <button id="removeSelectedBtn" class="btn-secondary" style="width: 100%; margin-bottom: 10px; justify-content: center;">
                        <i class="fas fa-trash-alt"></i> Remove Selected Attachments
                    </button>
                    
                    <button id="removeAllBtn" class="btn-secondary" style="width: 100%; margin-bottom: 10px; justify-content: center;">
                        <i class="fas fa-trash-alt"></i> Remove All Attachments
                    </button>
                    
                    <button id="savePdfBtn" class="btn-save">
                        <i class="fas fa-save"></i> Save PDF Without Removed Attachments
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
                <div class="result-message" id="resultMessage">Your PDF has been saved without the removed attachments</div>
                <div class="action-buttons">
                    <button id="downloadBtn" class="btn-upload"><i class="fas fa-download"></i> Download Clean PDF</button>
                    <button id="manageAnotherBtn" class="btn-secondary"><i class="fas fa-plus"></i> Manage Another PDF</button>
                </div>
            </div>

            <div class="footer">
                <i class="fas fa-lock"></i> Your file is processed locally in your browser • Removed attachments are permanently deleted
            </div>
        </div>
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="loading-spinner"></div>
        <div id="loadingText" class="loading-text">Loading PDF attachments...</div>
    </div>
</div>

<div id="previewModal" class="modal">
    <div class="modal-content">
        <div class="modal-header">
            <h3 id="modalTitle">File Preview</h3>
            <button class="modal-close" onclick="closeModal()">&times;</button>
        </div>
        <div id="modalBody" class="preview-content"></div>
    </div>
</div>

    <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/132.js');
echo $js_content;
?>
</script>
   
    </main> 
   <?php 

<!-- Tool Content Section (Editable from Admin) -->
<?php
$tool_slug = 'pdf-attachment-manager';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php'; ?>