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
            background: #dcfce7;
            border-color: #16a34a;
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
            background: #15803d;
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
            background: #dcfce7;
            padding: 6px 16px;
            border-radius: 30px;
            color: #16a34a;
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
            flex: 1.2;
            min-width: 280px;
            background: #f0fdf4;
            border-radius: 1.5rem;
            padding: 1.8rem;
            height: fit-content;
            position: sticky;
            top: 1rem;
        }

        .section-title {
            font-weight: 700;
            font-size: 1.3rem;
            color: #15803d;
            margin-bottom: 1.2rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #16a34a;
            padding-left: 12px;
        }

        .file-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
            gap: 1rem;
            max-height: 550px;
            overflow-y: auto;
            padding: 0.5rem;
        }

        .pdf-card {
            background: white;
            border-radius: 1rem;
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08);
            overflow: hidden;
            border: 1px solid #bbf7d0;
            transition: all 0.2s;
        }

        .pdf-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.12);
        }

        .pdf-header {
            background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
            padding: 1rem;
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .pdf-icon {
            font-size: 32px;
            color: #16a34a;
        }

        .pdf-info {
            flex: 1;
        }

        .pdf-name {
            font-weight: 600;
            font-size: 0.85rem;
            word-break: break-all;
            color: #14532d;
        }

        .pdf-meta {
            font-size: 0.7rem;
            color: #166534;
            margin-top: 4px;
        }

        .attachment-list {
            padding: 0.8rem;
            background: #fefce8;
            border-top: 1px solid #bbf7d0;
        }

        .attachment-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 8px;
            margin: 4px 0;
            background: white;
            border-radius: 8px;
            border: 1px solid #e2e8f0;
            font-size: 0.75rem;
        }

        .attachment-name {
            flex: 1;
            color: #334155;
            word-break: break-all;
        }

        .attachment-size {
            font-size: 0.65rem;
            color: #64748b;
            margin-left: 8px;
        }

        .no-attachments {
            text-align: center;
            padding: 1rem;
            color: #94a3b8;
            font-size: 0.75rem;
        }

        .stats-bar {
            background: #dcfce7;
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
            color: #15803d;
            font-weight: 500;
        }

        .stats-item i {
            margin-right: 6px;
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

        select, input {
            width: 100%;
            padding: 0.7rem;
            border-radius: 12px;
            border: 1px solid #bbf7d0;
            background: white;
            font-size: 0.9rem;
            cursor: pointer;
        }

        .btn-extract {
            background: #16a34a;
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

        .btn-extract:hover:not(:disabled) {
            background: #15803d;
            transform: translateY(-2px);
        }

        .btn-extract:disabled {
            background: #86efac;
            cursor: not-allowed;
        }

        .btn-secondary {
            background: #dcfce7;
            color: #16a34a;
            padding: 0.7rem 1.2rem;
            border: 1px solid #bbf7d0;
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
            background: #bbf7d0;
            transform: translateY(-2px);
        }

        .progress-wrapper {
            margin-top: 1.5rem;
            background: #dcfce7;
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
            background: #16a34a;
            width: 0%;
            height: 100%;
            transition: width 0.3s ease;
        }

        .progress-msg {
            font-weight: 600;
            color: #15803d;
            font-size: 0.85rem;
            margin-top: 8px;
        }

        .result-section {
            display: none;
            text-align: center;
            margin-top: 1rem;
            padding: 1rem;
            background: #dcfce7;
            border-radius: 1rem;
        }

        .result-section.show {
            display: block;
        }

        .result-icon {
            font-size: 48px;
            color: #16a34a;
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
            font-size: 0.9rem;
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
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

        .hidden {
            display: none;
        }

        .footer {
            text-align: center;
            margin-top: 1.5rem;
            padding-top: 1rem;
            border-top: 1px solid #bbf7d0;
            color: #94a3b8;
            font-size: 0.75rem;
        }

        .batch-actions {
            display: flex;
            gap: 10px;
            margin-bottom: 15px;
            flex-wrap: wrap;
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
            border: 4px solid #dcfce7;
            border-top-color: #16a34a;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        .attachment-count {
            font-size: 0.7rem;
            background: #16a34a;
            color: white;
            padding: 2px 8px;
            border-radius: 20px;
            display: inline-block;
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
        <h1><i class="fas fa-paperclip"></i> PDF Attachment Extractor</h1>
        <p>Extract all embedded files from PDF documents • Download as ZIP archive</p>
       
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #16a34a;"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size: 24px; color: #16a34a;"></i></div>
                    <div class="icon-box"><i class="fas fa-paperclip" style="font-size: 36px; color: #16a34a;"></i></div>
                </div>
                <h3>Drop PDF files here</h3>
                <p>Upload PDF documents to extract embedded attachments</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Select PDF Files
                </button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-bolt"></i> Fast Extraction</div>
                    <div class="badge-item"><i class="fas fa-lock"></i> Local Processing</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> 100% Free</div>
                </div>
                <input type="file" id="fileInput" accept=".pdf" multiple style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="stats-bar">
                <span class="stats-item"><i class="fas fa-files"></i> <span id="fileCountDisplay">0</span> PDF(s)</span>
                <span class="stats-item"><i class="fas fa-paperclip"></i> <span id="totalAttachmentsDisplay">0</span> attachments</span>
                <span class="stats-item"><i class="fas fa-database"></i> <span id="totalSizeDisplay">0 KB</span></span>
            </div>
            
            <div class="batch-actions">
                <button id="clearAllBtn" class="btn-secondary"><i class="fas fa-trash-alt"></i> Clear All</button>
                <button id="addMoreFilesBtn" class="btn-secondary"><i class="fas fa-plus"></i> Add More PDFs</button>
            </div>

            <div id="editorLayout" class="editor-layout">
                <div class="files-section">
                    <div class="section-title"><i class="fas fa-file-pdf"></i> PDF Documents</div>
                    <div id="filesGrid" class="file-grid"></div>
                </div>

                <div class="settings-section">
                    <div class="section-title"><i class="fas fa-cog"></i> Extraction Settings</div>
                    
                    <div class="setting-group">
                        <label><i class="fas fa-folder-tree"></i> Organize by Source</label>
                        <select id="organizeBySource">
                            <option value="flat">All files in root folder</option>
                            <option value="folder" selected>Separate folders by PDF name</option>
                        </select>
                    </div>
                    
                    <div class="setting-group">
                        <label><i class="fas fa-filter"></i> File Filter</label>
                        <select id="fileFilter">
                            <option value="all">Extract all attachments</option>
                            <option value="images">Images only (jpg, png, gif, bmp)</option>
                            <option value="documents">Documents only (pdf, doc, docx, xls, txt)</option>
                        </select>
                    </div>

                    <button id="extractAllBtn" class="btn-extract">
                        <i class="fas fa-file-archive"></i> Extract All & Download ZIP
                    </button>

                    <div id="progressArea" class="progress-wrapper hidden">
                        <div class="progress-bar-container">
                            <div id="progressBar" class="progress-bar"></div>
                        </div>
                        <div id="progressMsg" class="progress-msg">Scanning PDFs...</div>
                    </div>
                </div>
            </div>

            <div id="resultSection" class="result-section">
                <div class="result-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="result-title">Extraction Complete!</div>
                <div class="result-message" id="resultMessage">All attachments have been extracted</div>
                <div class="action-buttons">
                    <button id="downloadZipBtn" class="btn-upload"><i class="fas fa-download"></i> Download ZIP</button>
                    <button id="extractAnotherBtn" class="btn-secondary"><i class="fas fa-plus"></i> Extract More</button>
                </div>
            </div>

           
        </div>
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="loading-spinner"></div>
        <div id="loadingText" class="loading-text">Analyzing PDF attachments...</div>
    </div>
</div>

    <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/131.js');
echo $js_content;
?>
</script>
   
    </main> 
  <?php 

<!-- Tool Content Section (Editable from Admin) -->
<?php
$tool_slug = 'pdf-attachment-extractor';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php'; ?>