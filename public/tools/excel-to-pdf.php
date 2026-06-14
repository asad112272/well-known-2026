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
  
    <!-- jsPDF -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <!-- SheetJS (xlsx) - Industry standard for Excel parsing -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
    <!-- jsPDF-AutoTable - Professional table rendering in PDF -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"></script>
    <!-- SortableJS -->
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
       
        
        .format-badges {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-top: 10px;
        }
        .format-badge {
            background: rgba(255,255,255,0.2);
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.7rem;
            font-weight: 500;
        }
        
        .upload-area.drag-over {
            background: #dcfce7;
            border-color: #217346;
            transform: scale(0.99);
        }
        .upload-icon-wrapper {
            margin-bottom: 1.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 15px;
            flex-wrap: wrap;
        }
        .icon-box {
            background: transparent;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            
        }
        .upload-area h3 {
            font-size: 1.6rem;
            color: #1f2937;
            margin-bottom: 0.5rem;
        }
        .upload-area p {
            color: #6c757d;
            margin-bottom: 1.2rem;
        }
        .btn-upload {
            background: #dc2626;
            border: none;
            padding: 0.75rem 2rem;
            border-radius: 60px;
            font-size: 1rem;
            font-weight: 600;
            color: white;
            cursor: pointer;
            transition: all 0.2s;
            box-shadow: 0 4px 8px rgba(33, 115, 70, 0.3);
            display: inline-flex;
            align-items: center;
            gap: 10px;
        }
        .btn-upload:hover {
            background: #333;
            transform: translateY(-2px);
        }
        .editor-layout {
            display: flex;
            flex-wrap: wrap;
            gap: 2rem;
            margin-top: 0.5rem;
        }
        .files-section {
            flex: 2;
            min-width: 260px;
        }
        .settings-section {
            flex: 1.2;
            min-width: 260px;
            background: #f0fdf4;
            border-radius: 1.5rem;
            padding: 1.5rem;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            height: fit-content;
            position: sticky;
            top: 1rem;
        }
        .section-title {
            font-weight: 700;
            font-size: 1.3rem;
            color: #217346;
            border-left: 5px solid #217346;
            padding-left: 0.8rem;
            margin-bottom: 1.2rem;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .file-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
            gap: 1rem;
            margin-bottom: 1.5rem;
        }
        .file-card {
            background: white;
            border-radius: 1rem;
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08);
            overflow: hidden;
            border: 1px solid #dcfce7;
            cursor: grab;
        }
        .file-card:active {
            cursor: grabbing;
        }
        .preview-area {
            width: 100%;
            height: 140px;
            background: #f0fdf4;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            border-bottom: 1px solid #dcfce7;
        }
        .file-info {
            padding: 0.6rem;
            font-size: 0.7rem;
            background: white;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 0.3rem;
            flex-wrap: wrap;
        }
        .file-name {
            font-weight: 500;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 90px;
        }
        .file-type-badge {
            background: #e6f4ea;
            padding: 2px 6px;
            border-radius: 10px;
            font-size: 0.6rem;
            color: #217346;
            font-weight: 600;
        }
        .delete-file {
            background: #fee2e2;
            border: none;
            border-radius: 30px;
            padding: 5px 10px;
            cursor: pointer;
            color: #dc2626;
            transition: 0.1s;
            display: flex;
            align-items: center;
            gap: 4px;
            font-size: 0.7rem;
        }
        .delete-file:hover {
            background: #dc2626;
            color: white;
        }
        .add-more-btn {
            background: #e6f4ea;
            border: 2px dashed #217346;
            padding: 0.9rem;
            border-radius: 1rem;
            text-align: center;
            font-weight: 600;
            color: #217346;
            cursor: pointer;
            transition: 0.2s;
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }
        .add-more-btn:hover {
            background: #dcfce7;
        }
        .setting-group {
            margin-bottom: 1.2rem;
        }
        .setting-group label {
            font-weight: 600;
            display: block;
            margin-bottom: 0.4rem;
            color: #1f2937;
            font-size: 0.85rem;
        }
        select {
            width: 100%;
            padding: 0.6rem;
            border-radius: 12px;
            border: 1px solid #dcfce7;
            background: white;
            font-size: 0.9rem;
            cursor: pointer;
        }
        .btn-convert {
            background: #dc2626;
            width: 100%;
            padding: 0.9rem;
            border: none;
            border-radius: 40px;
            font-weight: bold;
            font-size: 1.1rem;
            color: white;
            margin-top: 1rem;
            cursor: pointer;
            transition: all 0.2s;
            box-shadow: 0 5px 10px rgba(33, 115, 70, 0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }
        .btn-convert:disabled {
            background: #86efac;
            cursor: not-allowed;
        }
        .progress-wrapper {
            margin-top: 1.5rem;
            background: #e6f4ea;
            border-radius: 1rem;
            padding: 1rem;
        }
        .progress-bar-bg {
            background: #dcfce7;
            border-radius: 40px;
            height: 12px;
            overflow: hidden;
            margin-bottom: 0.5rem;
        }
        .progress-fill {
            width: 0%;
            height: 100%;
            background: #217346;
            border-radius: 40px;
            transition: width 0.2s ease;
        }
        .progress-text {
            font-size: 0.85rem;
            font-weight: 600;
            color: #166534;
        }
        .toast-message {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: #1f2937;
            color: white;
            padding: 12px 24px;
            border-radius: 60px;
            font-weight: 500;
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
            z-index: 1000;
            animation: fadeInUp 0.3s ease;
            border-left: 6px solid #217346;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        .hidden {
            display: none;
        }
        .btn-secondary {
            background: #e6f4ea;
            color: #217346;
            border: none;
            padding: 0.7rem 1rem;
            border-radius: 50px;
            font-weight: 600;
            cursor: pointer;
            width: 100%;
            margin-top: 1rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            transition: all 0.2s;
        }
        .btn-secondary:hover {
            background: #dcfce7;
            transform: translateY(-1px);
        }
        .quality-note {
            font-size: 0.7rem;
            color: #166534;
            text-align: center;
            margin-top: 10px;
            background: #e6f4ea;
            padding: 6px 12px;
            border-radius: 20px;
        }
        @media (max-width: 780px) {
            .editor-layout {
                flex-direction: column;
            }
            .main-content {
                padding: 1.2rem;
            }
        }
    </style>
<div class="card">
    <div class="headert">
        <h1>
            <i class="fas fa-file-excel"></i>
            Excel to PDF Converter
        </h1>
        <p><i class="fas fa-star-of-life"></i> Professional Microsoft Excel to PDF — Full Data &amp; Formatting Preserved — Multi-Sheet Support</p>
       
    </div>
    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-excel" style="font-size: 36px; color: #217346;"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size: 24px; color: #333;"></i></div>
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #dc2626;"></i></div>
                </div>
                <h3>Drop Excel files here</h3>
                <p><i class="fas fa-check-circle"></i> Supports .xlsx and .xls files with multiple worksheets</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i>
                    Choose Excel Files
                </button>
                <div class="quality-note">
                    <i class="fas fa-info-circle"></i> ✅ All sheets included | ✅ Professional table layout | ✅ Formulas converted to values | ✅ Clean PDF output
                </div>
                <input type="file" id="fileInput" multiple accept=".xlsx,.xls,.XLSX,.XLS" style="display: none;">
            </div>
        </div>
        <div id="editorPanel" class="hidden">
            <div class="editor-layout">
                <div class="files-section">
                    <div class="section-title">
                        <i class="fas fa-file-excel"></i>
                        Your Excel Files
                    </div>
                    <div id="fileGridContainer" class="file-grid"></div>
                    <div id="addMoreBtn" class="add-more-btn">
                        <i class="fas fa-plus-circle"></i>
                        Add more Excel files
                    </div>
                    <small style="color:#166534; display:block; margin-top: 4px;"><i class="fas fa-arrows-alt"></i> Drag to reorder files • Each file’s sheets become separate pages</small>
                </div>
                <div class="settings-section">
                    <div class="section-title">
                        <i class="fas fa-sliders-h"></i>
                        PDF Settings
                    </div>
                   
                    <div class="setting-group">
                        <label><i class="fas fa-ruler-combined"></i> Page Size</label>
                        <select id="pageSizeSelect">
                            <option value="a4" selected>A4 (210 × 297 mm)</option>
                            <option value="letter">Letter (8.5 × 11 in)</option>
                            <option value="legal">Legal (8.5 × 14 in)</option>
                        </select>
                    </div>
                   
                    <div class="setting-group">
                        <label><i class="fas fa-rotate"></i> Orientation</label>
                        <select id="orientationSelect">
                            <option value="portrait" selected>📐 Portrait</option>
                            <option value="landscape">🔄 Landscape</option>
                        </select>
                    </div>
                   
                    <div class="setting-group">
                        <label><i class="fas fa-table"></i> Table Style</label>
                        <select id="tableStyleSelect">
                            <option value="grid" selected>Grid — Professional borders</option>
                            <option value="striped">Striped — Alternating rows</option>
                            <option value="plain">Plain — Clean &amp; minimal</option>
                        </select>
                    </div>
                   
                    <button id="convertBtn" class="btn-convert">
                        <i class="fas fa-file-pdf"></i>
                        Convert Excel to PDF
                    </button>
                   
                    <div id="progressArea" class="progress-wrapper hidden">
                        <div class="progress-bar-bg">
                            <div id="progressFill" class="progress-fill"></div>
                        </div>
                        <div id="progressMsg" class="progress-text">Processing Excel files...</div>
                    </div>
                    <button id="convertAnotherBtn" class="btn-secondary hidden">
                        <i class="fas fa-plus"></i>
                        Convert Another Set
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/8.js');
echo $js_content;
?>
</script>
    </main> 
    
<?php
// Get tool content from database
$tool_slug = 'excel-to-pdf';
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