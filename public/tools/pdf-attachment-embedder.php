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
  
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js"></script>
    <style>
        
        .containert {
            max-width: 1200px;
            margin: 0 auto;
        }

       
.headert p {
            text-align:center;
            color:#fff;
        }
        .badges {
            display: flex;
            justify-content: center;
            gap: 12px;
            margin-top: 1rem;
            flex-wrap: wrap;
        }

        .badge {
            background: rgba(255,255,255,0.2);
            padding: 5px 12px;
            border-radius: 20px;
            font-size: 0.75rem;
        }

        .main-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1.5rem;
            margin:33px auto;
        }

        @media (max-width: 800px) {
            .main-grid {
                grid-template-columns: 1fr;
            }
        }

        .card {
            background: white;
            border-radius: 1.5rem;
            overflow: hidden;
            box-shadow: 0 20px 40px rgba(0,0,0,0.15);
        }

        .card-header {
            background: #f8fafc;
            padding: 1rem 1.5rem;
            border-bottom: 2px solid #e2e8f0;
            font-weight: 600;
            font-size: 1rem;
            display: flex;
            align-items: center;
            gap: 10px;
            color: #1e293b;
        }

        .card-body {
            padding: 1.5rem;
        }

        .drop-zone {
            border: 2px dashed #dc2626;
            border-radius: 1rem;
            padding: 2rem;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s;
            background: #f8fafc;
        }

        .drop-zone.drag-over {
            border-color: #2a5298;
            background: #eef2ff;
        }

        .drop-icon {
            font-size: 2.5rem;
            color: #2a5298;
            margin-bottom: 0.8rem;
        }

        .btn-primary {
            background: linear-gradient(135deg, #dc2626 0%, #dc2626 100%);
            border: none;
            padding: 0.6rem 1.2rem;
            border-radius: 50px;
            font-size: 0.85rem;
            font-weight: 600;
            color: white;
            cursor: pointer;
            transition: transform 0.2s;
        }

        .btn-primary:hover:not(:disabled) {
            transform: translateY(-2px);
        }

        .btn-primary:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }

        .btn-secondary {
            background: #f1f5f9;
            border: 1px solid #e2e8f0;
            padding: 0.5rem 1rem;
            border-radius: 50px;
            font-size: 0.8rem;
            font-weight: 500;
            color: #475569;
            cursor: pointer;
        }

        .btn-danger {
            background: #fee2e2;
            border-color: #fecaca;
            color: #dc2626;
        }

        .file-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 12px;
            background: #f8fafc;
            border-radius: 10px;
            margin-bottom: 6px;
            border: 1px solid #e2e8f0;
        }

        .file-info {
            display: flex;
            align-items: center;
            gap: 10px;
            flex: 1;
        }

        .file-name {
            font-weight: 500;
            font-size: 0.85rem;
        }

        .file-size {
            font-size: 0.7rem;
            color: #64748b;
        }

        .remove-file {
            background: none;
            border: none;
            color: #94a3b8;
            cursor: pointer;
            padding: 4px 8px;
            border-radius: 6px;
        }

        .remove-file:hover {
            background: #fee2e2;
            color: #dc2626;
        }

        .progress-container {
            background: white;
            border-radius: 1rem;
            padding: 1rem;
            margin-top: 1rem;
            display: none;
        }

        .progress-container.show {
            display: block;
        }

        .progress-bar {
            height: 8px;
            background: #e2e8f0;
            border-radius: 4px;
            overflow: hidden;
        }

        .progress-fill {
            height: 100%;
            background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
            width: 0%;
            transition: width 0.3s;
        }

        .result-section {
            display: none;
            text-align: center;
            margin-top: 1rem;
            padding: 1rem;
            background: #f0fdf4;
            border-radius: 1rem;
        }

        .result-section.show {
            display: block;
        }

        .toast {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: #1e293b;
            color: white;
            padding: 10px 20px;
            border-radius: 50px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            font-size: 0.85rem;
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

        .footer {
            text-align: center;
            margin-top: 2rem;
            color: rgba(255,255,255,0.7);
            font-size: 0.7rem;
        }

        .info-box {
            background: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 10px;
            margin-top: 1rem;
            border-radius: 8px;
            font-size: 0.75rem;
            color: #92400e;
        }

        .selected-info {
            margin-top: 0.8rem;
            padding: 0.5rem;
            background: #e0e7ff;
            border-radius: 8px;
            font-size: 0.8rem;
        }

        .file-list-container {
            max-height: 280px;
            overflow-y: auto;
            margin-top: 0.8rem;
        }

        @media (max-width: 600px) {
            .card-body { padding: 1rem; }
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-paperclip"></i> PDF Attachment Embedder</h1>
        <p>Embed files directly inside your PDF - Works with Adobe Acrobat, Foxit, and PDF.js</p>
       
    </div>

    <div class="main-grid">
        <div class="card">
            <div class="card-header">
                <i class="fas fa-file-pdf"></i> PDF Document
            </div>
            <div class="card-body">
                <div id="pdfDropZone" class="drop-zone">
                    <div class="drop-icon"><i class="fas fa-file-pdf"></i></div>
                    <h3>Drop PDF here</h3>
                    <p>or click to browse</p>
                    <button id="selectPdfBtn" class="btn-primary" style="margin-top: 10px;">Choose PDF</button>
                    <input type="file" id="pdfInput" accept=".pdf" style="display: none;">
                </div>
                <div id="pdfSelected" class="selected-info hidden">
                    <i class="fas fa-check-circle" style="color: #059669;"></i>
                    <strong id="pdfName"></strong>
                    <span id="pdfSize" style="font-size: 0.7rem; color: #64748b;"></span>
                </div>
            </div>
        </div>

        <div class="card">
            <div class="card-header">
                <i class="fas fa-paperclip"></i> Files to Embed
            </div>
            <div class="card-body">
                <div id="attachmentDropZone" class="drop-zone">
                    <div class="drop-icon"><i class="fas fa-cloud-upload-alt"></i></div>
                    <h3>Drop files to embed</h3>
                    <p>Images, documents, spreadsheets - any file type</p>
                    <button id="selectAttachmentsBtn" class="btn-secondary" style="margin-top: 10px;">Browse Files</button>
                    <input type="file" id="attachmentsInput" multiple style="display: none;">
                </div>
                
                <div id="attachmentsPanel" class="hidden">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin: 10px 0;">
                        <strong><i class="fas fa-paperclip"></i> Files to Embed (<span id="attachCount">0</span>)</strong>
                        <button id="clearAttachmentsBtn" class="btn-secondary btn-danger" style="padding: 3px 10px; font-size: 0.7rem;">
                            <i class="fas fa-trash"></i> Clear All
                        </button>
                    </div>
                    <div id="attachmentsList" class="file-list-container"></div>
                </div>

                <div class="info-box">
                    <i class="fas fa-info-circle"></i> These files will be embedded directly inside the PDF. Recipients can view/download them using PDF readers like Adobe Acrobat or Foxit Reader.
                </div>
            </div>
        </div>
    </div>

    <div style="display: flex; justify-content: center; gap: 1rem; margin: 1.5rem 0;">
        <button id="embedBtn" class="btn-primary" style="padding: 0.8rem 2rem; font-size: 1rem;" disabled>
            <i class="fas fa-paperclip"></i> Embed Files into PDF
        </button>
        <button id="resetBtn" class="btn-secondary" style="padding: 0.8rem 1.5rem;">
            <i class="fas fa-refresh"></i> Reset
        </button>
    </div>

    <div id="progressContainer" class="progress-container">
        <div class="progress-bar">
            <div id="progressFill" class="progress-fill"></div>
        </div>
        <div id="progressText" style="text-align: center; font-size: 0.8rem; margin-top: 8px; color: #475569;">Processing...</div>
    </div>

    <div id="resultSection" class="result-section">
        <div class="result-icon">
            <i class="fas fa-check-circle" style="font-size: 48px; color: #059669;"></i>
        </div>
        <div class="result-title" style="font-size: 1.2rem; font-weight: 600;">Files Embedded Successfully!</div>
        <div class="result-message" id="resultMessage"></div>
        <button id="downloadPdfBtn" class="btn-primary" style="margin-top: 1rem;">
            <i class="fas fa-download"></i> Download PDF with Embedded Files
        </button>
    </div>

    <div class="footer">
        <i class="fas fa-shield-alt"></i> All processing happens locally | Uses PDF-lib to embed files as PDF attachments (ISO 32000 compliant)
    </div>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js"></script>
    <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/130.js');
echo $js_content;
?>
</script>
   
    </main> 
   <?php 

<!-- Tool Content Section (Editable from Admin) -->
<?php
$tool_slug = 'pdf-attachment-embedder';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php'; ?>