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
        .upload-section {
            display: flex;
            flex-wrap: wrap;
            gap: 1.5rem;
            margin-bottom: 2rem;
        }

        .upload-card {
            flex: 1;
            min-width: 250px;
            background: #fef2f2;
            border: 2px dashed #f87171;
            border-radius: 1.5rem;
            padding: 2rem;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s;
        }

        .upload-card:hover {
            border-color: #dc2626;
            background: #fee2e2;
            transform: translateY(-3px);
        }

        .upload-card i {
            font-size: 48px;
            color: #dc2626;
            margin-bottom: 1rem;
        }

        .upload-card h3 {
            color: #b91c1c;
            margin-bottom: 0.5rem;
        }

        .upload-card p {
            color: #64748b;
            font-size: 0.8rem;
        }

        .files-list-container {
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1.5rem;
            margin-bottom: 1.5rem;
        }

        .section-title {
            font-weight: 700;
            font-size: 1.2rem;
            color: #dc2626;
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 3px solid #dc2626;
            padding-left: 12px;
        }

        .files-grid {
            display: flex;
            flex-direction: column;
            gap: 10px;
            max-height: 300px;
            overflow-y: auto;
        }

        .file-item {
            background: white;
            border-radius: 0.8rem;
            padding: 0.8rem 1rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
            border: 1px solid #fecaca;
            transition: all 0.2s;
        }

        .file-item:hover {
            border-color: #dc2626;
            box-shadow: 0 2px 8px rgba(220, 38, 38, 0.1);
        }

        .file-info {
            display: flex;
            align-items: center;
            gap: 12px;
            flex: 1;
        }

        .file-info i {
            font-size: 24px;
            color: #dc2626;
        }

        .file-details {
            flex: 1;
        }

        .file-name {
            font-weight: 600;
            font-size: 0.9rem;
            color: #1f2937;
        }

        .file-size {
            font-size: 0.7rem;
            color: #94a3b8;
        }

        .file-actions {
            display: flex;
            gap: 8px;
        }

        .move-btn, .delete-btn {
            background: none;
            border: none;
            cursor: pointer;
            font-size: 1rem;
            padding: 5px 8px;
            border-radius: 6px;
            transition: all 0.2s;
        }

        .move-btn {
            color: #3b82f6;
        }

        .move-btn:hover {
            background: #eff6ff;
        }

        .delete-btn {
            color: #dc2626;
        }

        .delete-btn:hover {
            background: #fee2e2;
        }

        .drag-handle {
            cursor: move;
            color: #94a3b8;
            margin-right: 8px;
        }

        .drag-handle:hover {
            color: #dc2626;
        }

        .toolbar {
            display: flex;
            flex-wrap: wrap;
            gap: 1rem;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.5rem;
            padding: 1rem;
            background: #fef2f2;
            border-radius: 1rem;
        }

        .settings-group {
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
        }

        .setting-item {
            display: flex;
            align-items: center;
            gap: 8px;
            background: white;
            padding: 6px 12px;
            border-radius: 40px;
            border: 1px solid #fecaca;
        }

        .setting-item label {
            font-size: 0.8rem;
            font-weight: 600;
            color: #b91c1c;
        }

        .setting-item select {
            border: none;
            background: transparent;
            font-size: 0.85rem;
            padding: 4px;
            cursor: pointer;
            outline: none;
        }

        .btn-primary {
            background: #dc2626;
            border: none;
            padding: 12px 24px;
            border-radius: 40px;
            font-weight: 600;
            color: white;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            transition: all 0.2s;
        }

        .btn-primary:hover {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .btn-secondary {
            background: #fff;
            border: 1px solid #fecaca;
            padding: 12px 24px;
            border-radius: 40px;
            font-weight: 600;
            color: #dc2626;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            transition: all 0.2s;
        }

        .btn-secondary:hover {
            background: #fee2e2;
        }

        .empty-state {
            text-align: center;
            padding: 40px;
            color: #94a3b8;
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

        .footer {
            text-align: center;
            margin-top: 2rem;
            padding-top: 1rem;
            border-top: 1px solid #fecaca;
            color: #94a3b8;
            font-size: 0.75rem;
        }

        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 2000;
        }

        .loading-card {
            background: white;
            padding: 30px;
            border-radius: 20px;
            text-align: center;
            min-width: 280px;
        }

        .spinner {
            width: 50px;
            height: 50px;
            border: 4px solid #fecaca;
            border-top-color: #dc2626;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        .progress-bar {
            width: 100%;
            height: 4px;
            background: #fecaca;
            border-radius: 2px;
            overflow: hidden;
            margin-top: 10px;
        }

        .progress-fill {
            height: 100%;
            background: #dc2626;
            width: 0%;
            transition: width 0.3s;
        }

        @media (max-width: 768px) {
            .upload-section {
                flex-direction: column;
            }
            .toolbar {
                flex-direction: column;
            }
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-object-group"></i> PDF & Image Merger</h1>
        <p>Combine multiple PDFs and images into a single PDF document</p>
        
    </div>

    <div class="main-content">
        <div class="upload-section">
            <div id="uploadPdfCard" class="upload-card">
                <i class="fas fa-file-pdf"></i>
                <h3>Add PDF Files</h3>
                <p>Click or drag PDF files here</p>
                <input type="file" id="pdfInput" multiple accept=".pdf" style="display: none;">
            </div>
            <div id="uploadImageCard" class="upload-card">
                <i class="fas fa-image"></i>
                <h3>Add Images</h3>
                <p>Click or drag images (PNG, JPG, JPEG)</p>
                <input type="file" id="imageInput" multiple accept="image/*" style="display: none;">
            </div>
        </div>

        <div class="files-list-container">
            <div class="section-title">
                <i class="fas fa-list"></i> Files to Merge
                <span id="fileCount" style="font-size: 0.8rem; color: #dc2626;">(0 files)</span>
            </div>
            <div id="filesList" class="files-grid">
                <div class="empty-state">
                    <i class="fas fa-inbox" style="font-size: 48px; margin-bottom: 10px; display: block;"></i>
                    <p>No files added yet. Add PDFs or images above.</p>
                </div>
            </div>
        </div>

        <div class="toolbar">
            <div class="settings-group">
                <div class="setting-item">
                    <label><i class="fas fa-compress"></i> Page Size</label>
                    <select id="pageSize">
                        <option value="auto">Auto (Match Image Size)</option>
                        <option value="a4">A4</option>
                        <option value="letter">Letter</option>
                        <option value="legal">Legal</option>
                    </select>
                </div>
                <div class="setting-item">
                    <label><i class="fas fa-arrows-alt"></i> Orientation</label>
                    <select id="orientation">
                        <option value="portrait">Portrait</option>
                        <option value="landscape">Landscape</option>
                    </select>
                </div>
            </div>
            <div>
                <button id="clearAllBtn" class="btn-secondary"><i class="fas fa-trash-alt"></i> Clear All</button>
                <button id="mergeBtn" class="btn-primary"><i class="fas fa-compress-alt"></i> Merge & Download</button>
            </div>
        </div>

       
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="spinner"></div>
        <p id="loadingText" style="font-weight: 600; color: #dc2626;">Merging files...</p>
        <div class="progress-bar">
            <div id="progressFill" class="progress-fill"></div>
        </div>
    </div>
</div>
   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/87.js');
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
$tool_slug = 'merge-pdf-images';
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