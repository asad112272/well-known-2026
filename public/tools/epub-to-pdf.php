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
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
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
       
        .upload-icon { font-size: 4.5rem; color: #2563eb; margin-bottom: 1rem; }
        .upload-area h3 { font-size: 1.5rem; color: #1f2937; margin-bottom: 6px; }
        .upload-area p { color: #6b7280; font-size: 0.9rem; }

        /* Buttons */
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

        .btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none !important; }
        .btn-primary { background: #dc2626; color: white; }
        .btn-primary:hover:not(:disabled) { background: #1d4ed8; transform: translateY(-2px); box-shadow: 0 6px 20px rgba(37,99,235,0.35); }
        .btn-secondary { background: #dc2626; color: #2563eb; border: 1.5px solid #bfdbfe; }
        .btn-secondary:hover:not(:disabled) { background: #dbeafe; }
        .btn-success { background: #10b981; color: white; }
        .btn-success:hover:not(:disabled) { background: #059669; transform: translateY(-2px); }

        .hidden { display: none !important; }

        .editor-panel { animation: slideUp 0.4s ease-out; }
        @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to   { opacity: 1; transform: translateY(0); }
        }

        /* Stats Bar */
        .stats-bar {
            background: #eff6ff;
            border-radius: 1rem;
            padding: 1rem 1.5rem;
            margin-bottom: 1.5rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
        }

        .stat-item { font-size: 0.85rem; color: #1d4ed8; font-weight: 500; }
        .stat-item i { margin-right: 5px; }

        /* Info Cards */
        .info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
            gap: 1rem;
            margin-bottom: 1.5rem;
        }

        .info-card {
            background: #eff6ff;
            border: 1px solid #bfdbfe;
            border-radius: 0.8rem;
            padding: 1rem;
            text-align: center;
        }

        .info-label { font-size: 0.7rem; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; }
        .info-value { font-size: 1.3rem; font-weight: 700; color: #2563eb; margin-top: 4px; }

        /* Options */
        .options-section {
            background: #eff6ff;
            border-radius: 1rem;
            padding: 1.5rem;
            margin-bottom: 1.5rem;
        }

        .section-title {
            font-weight: 700;
            font-size: 0.95rem;
            color: #2563eb;
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .options-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
        }

        .option-group label {
            display: block;
            font-size: 0.78rem;
            color: #6b7280;
            margin-bottom: 5px;
            font-weight: 500;
        }

        .option-group select,
        .option-group input[type="color"] {
            width: 100%;
            padding: 8px 12px;
            border-radius: 8px;
            border: 1.5px solid #bfdbfe;
            background: white;
            font-size: 0.88rem;
            color: #1f2937;
            outline: none;
            cursor: pointer;
        }

        .option-group select:focus { border-color: #2563eb; }

        .option-group input[type="color"] {
            height: 38px;
            padding: 2px 6px;
            cursor: pointer;
        }

        .checkbox-row {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-top: 6px;
        }

        .checkbox-row input { accent-color: #2563eb; width: 16px; height: 16px; cursor: pointer; }
        .checkbox-row span { font-size: 0.85rem; color: #374151; cursor: pointer; }

        /* TOC Section */
        .toc-section {
            background: #eff6ff;
            border-radius: 1rem;
            padding: 1.5rem;
            margin-bottom: 1.5rem;
        }

        .toc-list {
            max-height: 200px;
            overflow-y: auto;
            margin-top: 10px;
        }

        .toc-item {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 6px 10px;
            border-radius: 6px;
            font-size: 0.85rem;
            color: #374151;
            border-bottom: 1px solid #dbeafe;
        }

        .toc-item:last-child { border-bottom: none; }
        .toc-item i { color: #93c5fd; font-size: 0.75rem; }
        .toc-item .ch-num { font-size: 0.72rem; color: #9ca3af; min-width: 28px; }

        /* Preview */
        .preview-section {
            background: #eff6ff;
            border-radius: 1rem;
            padding: 1.5rem;
            margin-bottom: 1.5rem;
        }

        .preview-box {
            background: white;
            border: 1.5px solid #bfdbfe;
            border-radius: 0.75rem;
            padding: 1.5rem 2rem;
            max-height: 300px;
            overflow-y: auto;
            font-size: 0.9rem;
            line-height: 1.7;
            color: #1f2937;
        }

        .preview-box h1, .preview-box h2, .preview-box h3 {
            color: #1d4ed8;
            margin: 1rem 0 0.5rem;
        }

        .preview-box p { margin-bottom: 0.7rem; }
        .preview-box img { max-width: 100%; border-radius: 6px; margin: 8px 0; }

        /* Chapter Nav */
        .ch-nav {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
            margin-top: 10px;
            font-size: 0.85rem;
            color: #6b7280;
        }

        .ch-nav button {
            background: #2563eb;
            color: white;
            border: none;
            border-radius: 50%;
            width: 30px; height: 30px;
            font-size: 0.85rem;
            cursor: pointer;
            transition: background 0.2s;
        }

        .ch-nav button:hover:not(:disabled) { background: #1d4ed8; }
        .ch-nav button:disabled { background: #bfdbfe; cursor: not-allowed; }

        /* Actions */
        .action-buttons {
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
            justify-content: center;
            margin-bottom: 1rem;
        }

        /* Progress */
        .progress-wrap { display: none; margin-top: 1rem; }

        .progress-bar {
            height: 10px;
            background: #bfdbfe;
            border-radius: 5px;
            overflow: hidden;
        }

        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #2563eb, #60a5fa);
            width: 0%;
            transition: width 0.3s;
        }

        .progress-text { text-align: center; font-size: 0.8rem; color: #6b7280; margin-top: 6px; }

        /* Toast */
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

        

        @media (max-width: 600px) {
            .action-buttons { flex-direction: column; }
            .btn { width: 100%; justify-content: center; }
            header h1 { font-size: 1.4rem; }
            .options-grid { grid-template-columns: 1fr; }
        }

        /* Scrollbar style */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #f1f5f9; }
        ::-webkit-scrollbar-thumb { background: #93c5fd; border-radius: 3px; }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-exchange-alt"></i>&nbsp;EPUB to PDF Converter</h1>
        <p>Convert your EPUB eBooks to PDF — preserving text, chapters, and formatting</p>
       
    </div>

   <div class="main-content">
        <!-- Upload -->
        <div id="uploadSection" class="upload-area">
            <i class="fas fa-book upload-icon"></i>
            <h3>Upload EPUB File</h3>
            <p>Drag &amp; drop here, or click Browse</p>
            <input type="file" id="epubInput" accept=".epub" hidden>
            <button class="btn btn-primary" id="browseBtn" style="margin-top:1.2rem;">
                <i class="fas fa-folder-open"></i> Browse EPUB
            </button>
            <p style="margin-top:12px; font-size:0.78rem; color:#9ca3af;">Supports standard EPUB 2 &amp; EPUB 3 files · Processed entirely in your browser</p>
        </div>

        <!-- Editor -->
        <div id="editorPanel" class="editor-panel hidden">

            <!-- Stats -->
            <div class="stats-bar">
                <span class="stat-item"><i class="fas fa-book"></i> <span id="epubTitle">—</span></span>
                <span class="stat-item"><i class="fas fa-user"></i> <span id="epubAuthor">—</span></span>
                <span class="stat-item"><i class="fas fa-list-ol"></i> <span id="chapterCount">0</span> chapters</span>
                <span class="stat-item"><i class="fas fa-weight-hanging"></i> <span id="fileSize">—</span></span>
            </div>

            <!-- Info Cards -->
            <div class="info-grid">
                <div class="info-card">
                    <div class="info-label">Title</div>
                    <div class="info-value" id="cardTitle" style="font-size:1rem;">—</div>
                </div>
                <div class="info-card">
                    <div class="info-label">Author</div>
                    <div class="info-value" id="cardAuthor" style="font-size:1rem;">—</div>
                </div>
                <div class="info-card">
                    <div class="info-label">Chapters</div>
                    <div class="info-value" id="cardChapters">0</div>
                </div>
                <div class="info-card">
                    <div class="info-label">Language</div>
                    <div class="info-value" id="cardLang" style="font-size:1rem;">—</div>
                </div>
            </div>

            <!-- TOC -->
            <div class="toc-section">
                <div class="section-title"><i class="fas fa-list"></i> Table of Contents</div>
                <div class="toc-list" id="tocList"></div>
            </div>

            <!-- Options -->
            <div class="options-section">
                <div class="section-title"><i class="fas fa-sliders-h"></i> PDF Options</div>
                <div class="options-grid">
                    <div class="option-group">
                        <label>Page Size</label>
                        <select id="pageSize">
                            <option value="a4">A4 (210 × 297 mm)</option>
                            <option value="letter">Letter (8.5 × 11 in)</option>
                            <option value="a5">A5 (148 × 210 mm)</option>
                        </select>
                    </div>
                    <div class="option-group">
                        <label>Font Size</label>
                        <select id="fontSize">
                            <option value="10">10pt — Compact</option>
                            <option value="11" selected>11pt — Normal</option>
                            <option value="12">12pt — Comfortable</option>
                            <option value="14">14pt — Large</option>
                        </select>
                    </div>
                    <div class="option-group">
                        <label>Font Style</label>
                        <select id="fontStyle">
                            <option value="helvetica">Helvetica (Sans-serif)</option>
                            <option value="times">Times New Roman (Serif)</option>
                            <option value="courier">Courier (Monospace)</option>
                        </select>
                    </div>
                    <div class="option-group">
                        <label>Margins</label>
                        <select id="margins">
                            <option value="narrow">Narrow (12mm)</option>
                            <option value="normal" selected>Normal (20mm)</option>
                            <option value="wide">Wide (30mm)</option>
                        </select>
                    </div>
                </div>
                <div style="display:flex; gap:2rem; flex-wrap:wrap; margin-top:1rem;">
                    <label class="checkbox-row">
                        <input type="checkbox" id="addTOC" checked>
                        <span>Include Table of Contents page</span>
                    </label>
                    <label class="checkbox-row">
                        <input type="checkbox" id="addPageNums" checked>
                        <span>Add page numbers</span>
                    </label>
                    <label class="checkbox-row">
                        <input type="checkbox" id="chBreak" checked>
                        <span>New page per chapter</span>
                    </label>
                </div>
            </div>

            <!-- Preview -->
            <div class="preview-section">
                <div class="section-title"><i class="fas fa-eye"></i> Chapter Preview</div>
                <div class="preview-box" id="previewBox"></div>
                <div class="ch-nav">
                    <button id="prevCh" onclick="changeChapter(-1)" disabled><i class="fas fa-chevron-left"></i></button>
                    <span>Chapter <span id="curCh">1</span> / <span id="totCh">1</span></span>
                    <button id="nextCh" onclick="changeChapter(1)"><i class="fas fa-chevron-right"></i></button>
                </div>
            </div>

            <!-- Actions -->
            <div class="action-buttons">
                <button id="convertBtn" class="btn btn-primary" onclick="convertToPDF()">
                    <i class="fas fa-file-pdf"></i> Convert &amp; Download PDF
                </button>
                <button id="clearBtn" class="btn btn-secondary" onclick="resetTool()">
                    <i class="fas fa-redo"></i> Clear &amp; New
                </button>
            </div>

            <!-- Progress -->
            <div class="progress-wrap" id="progressWrap">
                <div class="progress-bar"><div class="progress-fill" id="progressFill"></div></div>
                <div class="progress-text" id="progressText">Converting…</div>
            </div>

        </div>
  
</div>

<div class="toast-container" id="toastContainer"></div>


 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/7.js');
echo $js_content;
?>
</script>
    </main> 
  <?php
// Get tool content from database
$tool_slug = 'epub-to-pdf';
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