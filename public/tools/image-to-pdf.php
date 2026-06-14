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
    <!-- UTIF.js for TIFF support -->
    <script src="https://cdn.jsdelivr.net/npm/utif@3.1.0/UTIF.min.js"></script>
    <!-- heic2any for HEIC/HEIF -->
    <script src="https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js"></script>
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
            background: #f3e8ff;
            border-color: #7c3aed;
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
            background: none;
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
            box-shadow: 0 4px 8px rgba(124, 58, 237, 0.3);
            display: inline-flex;
            align-items: center;
            gap: 10px;
        }
        .btn-upload:hover {
            background: #6d28d9;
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
            background: #faf5ff;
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
            color: #333;
            border-left: 5px solid #dc2626;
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
            border: 1px solid #e9d5ff;
            cursor: grab;
        }
        .preview-img {
            width: 100%;
            height: 140px;
            object-fit: contain;
            background: #f8f9fa;
            padding: 10px;
            border-bottom: 1px solid #e9d5ff;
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
            background: #ede9fe;
            border: 2px dashed #7c3aed;
            padding: 0.9rem;
            border-radius: 1rem;
            text-align: center;
            font-weight: 600;
            color: #7c3aed;
            cursor: pointer;
            transition: 0.2s;
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }
        .add-more-btn:hover {
            background: #ddd6fe;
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
            border: 1px solid #e9d5ff;
            background: white;
            font-size: 0.9rem;
            cursor: pointer;
        }
        .orientation-group {
            display: flex;
            gap: 0.8rem;
            margin-top: 0.3rem;
        }
        .orientation-option {
            flex: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 0.6rem;
            border: 2px solid #e9d5ff;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.2s;
            background: white;
        }
        .orientation-option.selected {
            border-color: #7c3aed;
            background: #ede9fe;
            color: #7c3aed;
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
            box-shadow: 0 5px 10px rgba(124, 58, 237, 0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }
        .btn-convert:disabled {
            background: #c4b5fd;
            cursor: not-allowed;
        }
        .progress-wrapper {
            margin-top: 1.5rem;
            background: #ede9fe;
            border-radius: 1rem;
            padding: 1rem;
        }
        .progress-bar-bg {
            background: #c4b5fd;
            border-radius: 40px;
            height: 12px;
            overflow: hidden;
            margin-bottom: 0.5rem;
        }
        .progress-fill {
            width: 0%;
            height: 100%;
            background: #7c3aed;
            border-radius: 40px;
            transition: width 0.2s ease;
        }
        .progress-text {
            font-size: 0.85rem;
            font-weight: 600;
            color: #6d28d9;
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
            border-left: 6px solid #7c3aed;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .hidden { display: none; }
        .btn-secondary {
            background: #ede9fe;
            color: #7c3aed;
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
        .quality-note {
            font-size: 0.75rem;
            color: #6d28d9;
            text-align: center;
            margin-top: 12px;
            background: #ede9fe;
            padding: 8px 12px;
            border-radius: 20px;
        }
    </style>

<div class="card">
    <div class="headert">
        <h1>
            Universal Image to PDF Converter
        </h1>
        <p><i class="fas fa-images"></i> Supports JPG • PNG • GIF • BMP • TIFF • WebP • HEIC • AVIF • SVG • ICO</p>
        
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-image" style="font-size: 36px; color: #7c3aed;"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size: 24px; color: #333;"></i></div>
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #dc2626;"></i></div>
                </div>
                <h3>Drop any image files here</h3>
                <p><i class="fas fa-check-circle"></i> All popular formats supported • Original quality preserved</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i>
                    Choose Images
                </button>
                <div class="quality-note">
                    <i class="fas fa-info-circle"></i> TIFF, SVG, ICO and HEIC now fully supported
                </div>
                <input type="file" id="fileInput" multiple accept="image/*,.tif,.tiff,.svg,.ico" style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="editor-layout">
                <div class="files-section">
                    <div class="section-title">
                        <i class="fas fa-images"></i>
                        Your Images
                    </div>
                    <div id="fileGridContainer" class="file-grid"></div>
                    <div id="addMoreBtn" class="add-more-btn">
                        <i class="fas fa-plus-circle"></i>
                        Add more images
                    </div>
                    <small style="color:#6d28d9; display:block; margin-top: 8px;">
                        <i class="fas fa-arrows-alt"></i> Drag to reorder
                    </small>
                </div>

                <div class="settings-section">
                    <div class="section-title">
                        <i class="fas fa-sliders-h"></i>
                        PDF Settings
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-ruler-combined"></i> Page Size</label>
                        <select id="pageSizeSelect">
                            <option value="A4">A4 (210 × 297 mm)</option>
                            <option value="A3">A3 (297 × 420 mm)</option>
                            <option value="Letter">Letter (8.5 × 11 in)</option>
                            <option value="FitImage" selected>Fit to Image (Recommended)</option>
                        </select>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-undo-alt"></i> Orientation</label>
                        <div class="orientation-group">
                            <div id="portraitOption" class="orientation-option selected" data-orientation="portrait">
                                <i class="fas fa-mobile-alt"></i> Portrait
                            </div>
                            <div id="landscapeOption" class="orientation-option" data-orientation="landscape">
                                <i class="fas fa-tablet-alt"></i> Landscape
                            </div>
                        </div>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-palette"></i> Image Quality</label>
                        <select id="qualitySelect">
                            <option value="0.95" selected>Best (95%)</option>
                            <option value="0.85">High (85%)</option>
                            <option value="0.75">Good (75%)</option>
                        </select>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-expand-arrows-alt"></i> Image Scaling</label>
                        <select id="scaleSelect">
                            <option value="contain" selected>Contain (fit inside page)</option>
                            <option value="cover">Cover (full bleed)</option>
                            <option value="stretch">Stretch (fill exact page)</option>
                        </select>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-adjust"></i> Background Color</label>
                        <select id="bgColorSelect">
                            <option value="white" selected>White</option>
                            <option value="transparent">Transparent</option>
                            <option value="black">Black</option>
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
                        <div id="progressMsg" class="progress-text">
                            <i class="fas fa-spinner fa-pulse"></i> Processing images...
                        </div>
                    </div>

                    <button id="convertAnotherBtn" class="btn-secondary hidden">
                        <i class="fas fa-plus"></i>
                        Convert another batch
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/16.js');
echo $js_content;
?>
</script>
    </main> 
   <?php
// Get tool content from database
$tool_slug = 'image-to-pdf';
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