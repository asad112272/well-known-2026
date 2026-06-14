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

        .upload-icon {
            font-size: 4.5rem;
            color: #dc2626;
            margin-bottom: 1rem;
        }

        .upload-area h3 {
            font-size: 1.5rem;
            color: #1f2937;
            margin-bottom: 6px;
        }

        .upload-area p { color: #6b7280; font-size: 0.9rem; }

        /* ── Buttons ── */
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

        .btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none !important; }

        .btn-primary { background: #dc2626; color: white; }
        .btn-primary:hover:not(:disabled) { background: #b91c1c; transform: translateY(-2px); box-shadow: 0 6px 20px rgba(220,38,38,0.35); }

        .btn-secondary { background: #fef2f2; color: #dc2626; border: 1.5px solid #fecaca; }
        .btn-secondary:hover:not(:disabled) { background: #fee2e2; }

        .hidden { display: none !important; }

        /* ── Editor Panel ── */
        .editor-panel { animation: slideUp 0.4s ease-out; }

        @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to   { opacity: 1; transform: translateY(0); }
        }

        /* ── Stats Bar ── */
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

        .stat-item { font-size: 0.85rem; color: #b91c1c; font-weight: 500; }
        .stat-item i { margin-right: 5px; }

        /* ── Info Cards ── */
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

        .info-label { font-size: 0.7rem; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; }
        .info-value { font-size: 1.3rem; font-weight: 700; color: #dc2626; margin-top: 4px; }

        /* ── Options ── */
        .options-section {
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1.5rem;
            margin-bottom: 1.5rem;
        }

        .section-title {
            font-weight: 700;
            font-size: 0.95rem;
            color: #dc2626;
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .radio-group { display: flex; gap: 1rem; flex-wrap: wrap; }

        .radio-label {
            display: flex;
            align-items: center;
            gap: 8px;
            cursor: pointer;
            padding: 9px 18px;
            background: white;
            border-radius: 50px;
            border: 1.5px solid #fecaca;
            font-size: 0.88rem;
            transition: all 0.2s;
        }

        .radio-label:hover { border-color: #dc2626; background: #fff5f5; }
        .radio-label input { accent-color: #dc2626; }

        /* ── Preview ── */
        .preview-section {
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1.5rem;
            margin-bottom: 1.5rem;
        }

        .preview-tabs {
            display: flex;
            gap: 8px;
            margin-bottom: 1rem;
        }

        .tab-btn {
            padding: 6px 16px;
            border-radius: 20px;
            border: 1.5px solid #fecaca;
            background: white;
            font-size: 0.82rem;
            font-weight: 600;
            cursor: pointer;
            color: #6b7280;
            transition: all 0.2s;
        }

        .tab-btn.active { background: #dc2626; color: white; border-color: #dc2626; }

        .preview-container {
            background: #f8fafc;
            border-radius: 0.75rem;
            padding: 1rem;
            display: flex;
            justify-content: center;
            overflow: auto;
            max-height: 360px;
            position: relative;
        }

        #previewCanvas { max-width: 100%; height: auto; box-shadow: 0 2px 12px rgba(0,0,0,0.12); display: block; }

        .preview-nav {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
            margin-top: 10px;
            font-size: 0.85rem;
            color: #6b7280;
        }

        .preview-nav button {
            background: #dc2626;
            color: white;
            border: none;
            border-radius: 50%;
            width: 30px; height: 30px;
            font-size: 0.9rem;
            cursor: pointer;
            transition: background 0.2s;
        }

        .preview-nav button:hover:not(:disabled) { background: #b91c1c; }
        .preview-nav button:disabled { background: #fca5a5; cursor: not-allowed; }

        /* ── Action Buttons ── */
        .action-buttons {
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
            justify-content: center;
            margin-bottom: 1rem;
        }

        /* ── Progress ── */
        .progress-wrap { display: none; margin-top: 1rem; }

        .progress-bar {
            height: 10px;
            background: #fecaca;
            border-radius: 5px;
            overflow: hidden;
        }

        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #dc2626, #f87171);
            width: 0%;
            transition: width 0.3s;
        }

        .progress-text { text-align: center; font-size: 0.8rem; color: #6b7280; margin-top: 6px; }

        /* ── Toast ── */
        .toast-container { position: fixed; bottom: 20px; right: 20px; z-index: 9999; }

        .toast {
            background: #1f2937;
            color: white;
            padding: 12px 20px;
            border-radius: 50px;
            margin-top: 8px;
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 0.88rem;
            box-shadow: 0 4px 14px rgba(0,0,0,0.2);
            animation: toastIn 0.3s ease;
        }

        .toast.success { background: #10b981; }
        .toast.error   { background: #ef4444; }
        .toast.warning { background: #f59e0b; }
        .toast.info    { background: #3b82f6; }

        @keyframes toastIn {
            from { opacity: 0; transform: translateX(80px); }
            to   { opacity: 1; transform: translateX(0); }
        }

        /* ── Image List ── */
        .image-list-section {
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1.5rem;
            margin-bottom: 1.5rem;
        }

        .image-list {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
            gap: 10px;
            max-height: 220px;
            overflow-y: auto;
            margin-top: 10px;
        }

        .img-thumb {
            border-radius: 8px;
            overflow: hidden;
            border: 2px solid #fecaca;
            aspect-ratio: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            background: white;
            position: relative;
        }

        .img-thumb img { max-width: 100%; max-height: 100%; object-fit: contain; }
        .img-thumb .pg-label {
            position: absolute;
            bottom: 2px;
            right: 4px;
            font-size: 0.6rem;
            background: rgba(220,38,38,0.75);
            color: white;
            border-radius: 4px;
            padding: 1px 4px;
        }

        .no-images-msg {
            text-align: center;
            color: #6b7280;
            font-size: 0.88rem;
            padding: 1rem 0;
        }

        footer {
            text-align: center;
            padding: 1.2rem 2rem;
            border-top: 1px solid #fecaca;
            color: #9ca3af;
            font-size: 0.75rem;
        }

        @media (max-width: 600px) {
            .action-buttons { flex-direction: column; }
            .btn { width: 100%; justify-content: center; }
            .radio-group { flex-direction: column; }
            header h1 { font-size: 1.4rem; }
        }
    </style>


<div class="card">
    <div class="headert">
        <h1><i class="fas fa-ban"></i>&nbsp;Remove Images from PDF</h1>
        <p>Extract a text-only PDF by removing all images while preserving text layout</p>
        
    </div>

    <main>
        <!-- Upload -->
        <div id="uploadSection" class="upload-area">
            <i class="fas fa-file-pdf upload-icon"></i>
            <h3>Upload PDF File</h3>
            <p>Drag &amp; drop here, or click Browse</p>
            <input type="file" id="pdfInput" accept=".pdf" hidden>
            <button class="btn btn-primary" id="browseBtn" style="margin-top:1.2rem;">
                <i class="fas fa-folder-open"></i> Browse PDF
            </button>
            <p style="margin-top:12px; font-size:0.78rem; color:#9ca3af;">Max recommended size: 100 MB · Processed entirely in your browser</p>
        </div>

        <!-- Editor -->
        <div id="editorPanel" class="editor-panel hidden">

            <!-- Stats Bar -->
            <div class="stats-bar">
                <span class="stat-item"><i class="fas fa-file-pdf"></i> <span id="fileName">—</span></span>
                <span class="stat-item"><i class="fas fa-copy"></i> <span id="pageCount">0</span> pages</span>
                <span class="stat-item"><i class="fas fa-weight-hanging"></i> <span id="fileSize">—</span></span>
                <span class="stat-item"><i class="fas fa-image"></i> <span id="imageCount">0</span> images detected</span>
            </div>

            <!-- Info Cards -->
            <div class="info-grid">
                <div class="info-card">
                    <div class="info-label">Original Size</div>
                    <div class="info-value" id="originalSize">—</div>
                </div>
                <div class="info-card">
                    <div class="info-label">Images Found</div>
                    <div class="info-value" id="imagesFound">0</div>
                </div>
                <div class="info-card">
                    <div class="info-label">Pages</div>
                    <div class="info-value" id="totalPages">0</div>
                </div>
                <div class="info-card">
                    <div class="info-label">Pages with Images</div>
                    <div class="info-value" id="pagesWithImages">0</div>
                </div>
            </div>

            <!-- Image Thumbnails -->
            <div class="image-list-section" id="imageListSection">
                <div class="section-title"><i class="fas fa-images"></i> Detected Images</div>
                <div class="image-list" id="imageList">
                    <div class="no-images-msg" id="noImagesMsg"><i class="fas fa-check-circle" style="color:#10b981"></i> No images detected in this PDF</div>
                </div>
            </div>

            <!-- Options -->
            <div class="options-section">
                <div class="section-title"><i class="fas fa-cog"></i> Processing Options</div>
                <div class="radio-group">
                    <label class="radio-label">
                        <input type="radio" name="mode" value="remove" checked>
                        <span>Remove All Images (Text Only)</span>
                    </label>
                    <label class="radio-label">
                        <input type="radio" name="mode" value="placeholder">
                        <span>Replace with Placeholder Boxes</span>
                    </label>
                    <label class="radio-label">
                        <input type="radio" name="mode" value="white">
                        <span>Cover Images with White</span>
                    </label>
                </div>
                <p style="margin-top:10px; font-size:0.75rem; color:#6b7280;">
                    <i class="fas fa-info-circle"></i>
                    <strong>Remove:</strong> completely strips image XObjects.
                    <strong>Placeholder:</strong> draws a red-bordered box where images were.
                    <strong>White:</strong> paints white over image areas (preserves positions).
                </p>
            </div>

            <!-- Preview -->
            <div class="preview-section">
                <div class="section-title"><i class="fas fa-eye"></i> Page Preview</div>
                <div class="preview-tabs">
                    <button class="tab-btn active" id="tabOriginal" onclick="switchTab('original')">Original</button>
                    <button class="tab-btn" id="tabTextOnly" onclick="switchTab('textonly')">Text-Only Simulation</button>
                </div>
                <div class="preview-container">
                    <canvas id="previewCanvas"></canvas>
                </div>
                <div class="preview-nav">
                    <button id="prevPage" onclick="changePage(-1)" disabled><i class="fas fa-chevron-left"></i></button>
                    <span>Page <span id="curPage">1</span> / <span id="totPage">1</span></span>
                    <button id="nextPage" onclick="changePage(1)"><i class="fas fa-chevron-right"></i></button>
                </div>
                <p style="text-align:center; font-size:0.72rem; color:#9ca3af; margin-top:8px;">
                    <i class="fas fa-info-circle"></i> Preview only — processing creates a new clean PDF
                </p>
            </div>

            <!-- Actions -->
            <div class="action-buttons">
                <button id="processBtn" class="btn btn-primary" onclick="removeImagesFromPDF()">
                    <i class="fas fa-trash-alt"></i> Remove Images &amp; Download
                </button>
                <button id="clearBtn" class="btn btn-secondary" onclick="resetTool()">
                    <i class="fas fa-redo"></i> Clear &amp; New
                </button>
            </div>

            <!-- Progress -->
            <div class="progress-wrap" id="progressWrap">
                <div class="progress-bar"><div class="progress-fill" id="progressFill"></div></div>
                <div class="progress-text" id="progressText">Processing…</div>
            </div>

        </div>
    </main>

   
</div>

<div class="toast-container" id="toastContainer"></div>

   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/121.js');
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
$tool_slug = 'remove-pdf-images';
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