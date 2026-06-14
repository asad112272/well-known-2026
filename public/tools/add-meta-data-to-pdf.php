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
    <script src="https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js"></script>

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
            font-size: 1.05rem;
            font-weight: 600;
            color: white;
            cursor: pointer;
        }
        .btn-upload:hover { background: #b91c1c; transform: translateY(-2px); }

        .file-info {
            background: #fef2f2;
            padding: 1rem;
            border-radius: 1rem;
            margin-bottom: 1.5rem;
            display: none;
            align-items: center;
            justify-content: space-between;
        }
        .file-info.show { display: flex; }
        .file-name-badge {
            background: #dc2626;
            color: white;
            padding: 6px 15px;
            border-radius: 30px;
            font-size: 0.85rem;
        }

        .editor-layout {
            display: flex;
            flex-wrap: wrap;
            gap: 2rem;
        }
        .left-section {
            flex: 2;
            min-width: 300px;
        }
        .right-section {
            flex: 1;
            min-width: 280px;
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1.5rem;
            height: fit-content;
        }

        .setting-group {
            margin-bottom: 1.4rem;
        }
        .setting-group label {
            font-weight: 600;
            display: block;
            margin-bottom: 0.5rem;
            color: #1f2937;
        }
        input, textarea {
            width: 100%;
            padding: 0.8rem;
            border-radius: 12px;
            border: 1px solid #fecaca;
            background: white;
        }

        .action-buttons {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        .btn-small {
            padding: 12px 20px;
            border-radius: 12px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all 0.3s;
        }
        .btn-primary { background: #dc2626; color: white; }
        .btn-primary:hover { background: #b91c1c; transform: translateY(-2px); }

        .btn-secondary { background: #f3f4f6; color: #374151; border: 1px solid #e5e7eb; }
        .btn-secondary:hover { background: #e5e7eb; }

        .btn-remove {
            background: #fee2e2;
            color: #dc2626;
            border: 1px solid #fecaca;
        }
        .btn-remove:hover {
            background: #dc2626;
            color: white;
        }

        .progress-wrapper {
            margin-top: 1.5rem;
            background: #fee2e2;
            border-radius: 1rem;
            padding: 1rem;
            display: none;
        }
        .progress-wrapper.show { display: block; }
        .progress-bar-bg { background: #fecaca; border-radius: 40px; height: 12px; overflow: hidden; }
        .progress-fill { height: 12px; background: #dc2626; width: 0%; border-radius: 40px; transition: width 0.4s; }
        .progress-text { margin-top: 10px; font-weight: 600; color: #b91c1c; text-align: center; }

        .result-section {
            display: none;
            text-align: center;
            margin-top: 1rem;
            padding: 1.5rem;
            background: #fef2f2;
            border-radius: 1rem;
        }
        .result-section.show { display: block; }

        .toast-message {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: #1f2937;
            color: white;
            padding: 12px 24px;
            border-radius: 60px;
            z-index: 1000;
        }
        .hidden { display: none; }
    </style>
<div class="card">
    <div class="headert">
        <h1><i class="fas fa-tags"></i> Add / Edit PDF Metadata</h1>
        <p>Update Title, Author, Subject, Keywords and more</p>
    </div>

    <div class="main-content">
        <!-- Upload Area -->
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626;"></i></div>
                    <div class="icon-box"><i class="fas fa-tags" style="font-size:24px;color:#dc2626;"></i></div>
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626;"></i></div>
                </div>
                <h3>Drop PDF file here</h3>
                <p>Upload a PDF to edit its metadata</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Choose PDF File
                </button>
                <input type="file" id="fileInput" accept=".pdf" style="display:none;">
            </div>
        </div>

        <!-- Editor Panel -->
        <div id="editorPanel" class="hidden">
            <div class="file-info show" id="fileInfo">
                <span class="file-name-badge"><i class="fas fa-file-pdf"></i> <span id="fileName"></span></span>
                <span class="file-size" id="fileSize"></span>
                <button id="resetBtn" class="btn-remove"><i class="fas fa-times"></i> Remove File</button>
            </div>

            <div class="editor-layout">
                <!-- Left: Metadata Fields -->
                <div class="left-section">
                    <div class="setting-group">
                        <label>Title</label>
                        <input type="text" id="metaTitle" placeholder="Enter document title">
                    </div>
                    <div class="setting-group">
                        <label>Author</label>
                        <input type="text" id="metaAuthor" placeholder="Author name">
                    </div>
                    <div class="setting-group">
                        <label>Subject</label>
                        <input type="text" id="metaSubject" placeholder="Subject / Description">
                    </div>
                    <div class="setting-group">
                        <label>Keywords (comma separated)</label>
                        <input type="text" id="metaKeywords" placeholder="report, invoice, tax, 2025">
                    </div>
                    <div class="setting-group">
                        <label>Creator</label>
                        <input type="text" id="metaCreator" value="PDF Metadata Tool" readonly>
                    </div>
                </div>

                <!-- Right: Action Buttons -->
                <div class="right-section">
                    <div class="action-buttons">
                        <button onclick="updateMetadata()" class="btn-small btn-primary">
                            <i class="fas fa-save"></i> Update Metadata
                        </button>
                        <button onclick="downloadPDF()" class="btn-small btn-primary">
                            <i class="fas fa-download"></i> Download PDF
                        </button>
                        <button onclick="refreshForm()" class="btn-small btn-secondary">
                            <i class="fas fa-sync-alt"></i> Refresh Form
                        </button>
                        <button onclick="resetToUploadArea()" class="btn-small btn-remove">
                            <i class="fas fa-trash"></i> Remove File
                        </button>
                    </div>
                </div>
            </div>

            <div id="progressArea" class="progress-wrapper">
                <div class="progress-bar-bg"><div id="progressFill" class="progress-fill"></div></div>
                <div id="progressMsg" class="progress-text">Updating PDF metadata...</div>
            </div>

            <div id="resultSection" class="result-section">
                <div class="result-icon"><i class="fas fa-check-circle"></i></div>
                <div class="result-title">Metadata Updated Successfully!</div>
            </div>
        </div>
    </div>
</div>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/68.js');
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
$tool_slug = 'add-meta-data-to-pdf';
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