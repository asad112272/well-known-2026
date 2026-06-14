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
    <!-- jspdf-autotable for table generation -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.31/jspdf.plugin.autotable.min.js"></script>
    <!-- PapaParse for CSV parsing -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js"></script>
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
            background: #e0f2fe;
            border-color: #0284c7;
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

        .icon-box {
            background: #fff;
            padding: 10px;
            border:0px solid #dc2626;
            border-radius:10px;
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
            margin-top:11px;
        }

        .btn-upload:hover {
            background: #333;
            transform: translateY(-2px);
        }

        .editor-layout {
            display: flex;
            flex-wrap: wrap;
            gap: 2rem;
            margin-top: 1rem;
        }

        .data-section {
            flex: 2;
            min-width: 300px;
        }

        .settings-section {
            flex: 1.3;
            min-width: 280px;
            background: #f0f9ff;
            border-radius: 1.5rem;
            padding: 1.8rem;
            height: fit-content;
            position: sticky;
            top: 1rem;
        }

        .section-title {
            font-weight: 700;
            font-size: 1.35rem;
            color: #0284c7;
            margin-bottom: 1.2rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #0284c7;
            padding-left: 12px;
        }

        .data-preview {
            background: white;
            border-radius: 1rem;
            border: 1px solid #bae6fd;
            overflow-x: auto;
            margin-bottom: 1rem;
            max-height: 500px;
            overflow-y: auto;
        }

        .data-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.8rem;
        }

        .data-table th,
        .data-table td {
            border: 1px solid #e2e8f0;
            padding: 10px 12px;
            text-align: left;
        }

        .data-table th {
            background: #f0f9ff;
            color: #0284c7;
            font-weight: 600;
            position: sticky;
            top: 0;
        }

        .data-table tr:nth-child(even) {
            background: #f8fafc;
        }

        .file-info {
            background: #f0f9ff;
            padding: 0.8rem 1rem;
            border-radius: 1rem;
            margin-bottom: 1rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
        }

        .file-name-badge {
            background: #0284c7;
            color: white;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.8rem;
        }

        .stats-item {
            font-size: 0.8rem;
            color: #0369a1;
        }

        .remove-file {
            background: #fee2e2;
            border: none;
            border-radius: 30px;
            padding: 5px 12px;
            cursor: pointer;
            color: #dc2626;
            transition: 0.1s;
            font-size: 0.7rem;
        }

        .remove-file:hover {
            background: #dc2626;
            color: white;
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

        select {
            width: 100%;
            padding: 0.7rem;
            border-radius: 12px;
            border: 1px solid #bae6fd;
            background: white;
            font-size: 0.9rem;
            cursor: pointer;
        }

        .btn-convert {
            background: #dc2626;
            width: 100%;
            padding: 1rem;
            border: none;
            border-radius: 50px;
            font-size: 1.1rem;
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

        .btn-convert:hover:not(:disabled) {
            background: #0369a1;
            transform: translateY(-2px);
        }

        .btn-convert:disabled {
            background: #7dd3fc;
            cursor: not-allowed;
            transform: none;
        }

        .progress-wrapper {
            margin-top: 1.5rem;
            background: #e0f2fe;
            border-radius: 1rem;
            padding: 1rem;
        }

        .progress-bar-bg {
            background: #bae6fd;
            border-radius: 40px;
            height: 12px;
            overflow: hidden;
        }

        .progress-fill {
            height: 12px;
            background: #0284c7;
            width: 0%;
            border-radius: 40px;
            transition: width 0.4s ease;
        }

        .progress-text {
            margin-top: 10px;
            font-weight: 600;
            color: #0369a1;
            text-align: center;
            font-size: 0.85rem;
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

        .btn-secondary {
            background: #e0f2fe;
            color: #0284c7;
            width: 100%;
            padding: 1rem;
            border: none;
            border-radius: 50px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            margin-top: 1rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            transition: all 0.2s;
        }

        .btn-secondary:hover {
            background: #bae6fd;
            transform: translateY(-2px);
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

        .quality-note {
            font-size: 0.7rem;
            color: #0369a1;
            text-align: center;
            margin-top: 10px;
            background: #e0f2fe;
            padding: 6px 12px;
            border-radius: 20px;
        }
    </style>

<div class="card">
    <div class="headert">
        <h1>
            CSV to PDF Converter
        </h1>
        <p><i class="fas fa-table"></i> Convert CSV data to beautifully formatted PDF tables</p>
        <div class="format-badges">
            <span class="format-badge">CSV Files</span>
            <span class="format-badge">Excel CSV</span>
            <span class="format-badge">Tabular Data</span>
            <span class="format-badge">Spreadsheets</span>
        </div>
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-csv" style="font-size: 36px; color: #0284c7;"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size: 24px; color: #333;"></i></div>
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #dc2626;"></i></div>
                </div>
                <h3>Drop CSV files here</h3>
                <p><i class="fas fa-check-circle"></i> Supports CSV files with comma, tab, or semicolon delimiters</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i>
                    Choose CSV File
                </button>
                <div class="quality-note">
                    <i class="fas fa-info-circle"></i> ✅ Converts data to formatted PDF tables | ✅ Customizable styling
                </div>
                <input type="file" id="fileInput" accept=".csv,.CSV,text/csv" style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="editor-layout">
                <div class="data-section">
                    <div class="section-title">
                        <i class="fas fa-table"></i>
                        Data Preview
                    </div>
                    <div class="file-info" id="fileInfo"></div>
                    <div id="dataPreview" class="data-preview"></div>
                </div>

                <div class="settings-section">
                    <div class="section-title">
                        <i class="fas fa-sliders-h"></i>
                        PDF Settings
                    </div>
                    
                    <div class="setting-group">
                        <label><i class="fas fa-ruler-combined"></i> Page Size</label>
                        <select id="pageSizeSelect">
                            <option value="A4">A4 (Portrait)</option>
                            <option value="A4-L">A4 (Landscape)</option>
                            <option value="Letter">Letter (Portrait)</option>
                            <option value="Letter-L">Letter (Landscape)</option>
                        </select>
                    </div>
                    
                    <div class="setting-group">
                        <label><i class="fas fa-palette"></i> Table Theme</label>
                        <select id="themeSelect">
                            <option value="striped">Striped Rows</option>
                            <option value="grid">Grid Lines</option>
                            <option value="plain">Plain</option>
                        </select>
                    </div>
                    
                    <div class="setting-group">
                        <label><i class="fas fa-font"></i> Font Size</label>
                        <select id="fontSizeSelect">
                            <option value="8">Small (8pt)</option>
                            <option value="10" selected>Normal (10pt)</option>
                            <option value="12">Large (12pt)</option>
                        </select>
                    </div>
                    
                    <div class="setting-group">
                        <label><i class="fas fa-heading"></i> First Row as Header</label>
                        <select id="headerSelect">
                            <option value="true" selected>Yes</option>
                            <option value="false">No</option>
                        </select>
                    </div>
                    
                    <button id="convertBtn" class="btn-convert">
                        <i class="fas fa-file-pdf"></i>
                        Convert to PDF
                    </button>
                    
                    <div id="progressArea" class="progress-wrapper hidden">
                        <div class="progress-bar-bg">
                            <div id="progressFill" class="progress-fill"></div>
                        </div>
                        <div id="progressMsg" class="progress-text">Processing...</div>
                    </div>

                    <button id="convertAnotherBtn" class="btn-secondary hidden">
                        <i class="fas fa-plus"></i>
                        Convert Another
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/6.js');
echo $js_content;
?>
</script>
    </main> 
   <?php
// Get tool content from database
$tool_slug = 'csv-to-pdf';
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