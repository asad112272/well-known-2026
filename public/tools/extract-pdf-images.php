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
.upload-area{ border-radius: 20px;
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
    border: 6px solid #fef2f2;}
    .upload-area:hover {
    transform: translateY(-5px);
    box-shadow: 
          0 0 0 2px #E1E1E2,
        0 0 0 14px #fff,
        0 0 0 16px #ddd;
        0 10px 30px rgba(220, 38, 38, 0.15);
    background-size: 85%;
}  
.upload-area.drag-over{background:#fee2e2;border-color:#dc2626;transform:scale(.98)}
.upload-icon-wrapper{margin-bottom:1.5rem;display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap}

.btn-upload{background:#dc2626;border:none;padding:.8rem 2rem;border-radius:60px;font-size:1rem;font-weight:600;color:white;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:10px;margin-top:15px}
.btn-upload:hover{background:#b91c1c;transform:translateY(-2px)}
.badges-container{display:flex;justify-content:center;gap:20px;margin-top:25px;flex-wrap:wrap}
.badge-item{display:flex;align-items:center;gap:8px;background:#fee2e2;padding:6px 16px;border-radius:30px;color:#dc2626;font-size:.8rem;font-weight:600}
/* Editor */
.editor-layout{display:flex;gap:1.5rem;flex-wrap:wrap;margin-top:1rem}
.sidebar{width:240px;flex-shrink:0;display:flex;flex-direction:column;gap:1rem}
.main-area{flex:1;min-width:300px}
.section-title{font-weight:700;font-size:1.1rem;color:#dc2626;margin-bottom:.9rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}
.stats-bar{background:#fee2e2;padding:10px 15px;border-radius:10px;margin-bottom:1.2rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
.stats-item{font-size:.82rem;color:#b91c1c;font-weight:500}
/* Settings card */
.settings-card{background:#fef2f2;border-radius:1.4rem;padding:1.3rem}
.setting-group{margin-bottom:1rem}
.setting-group>label{font-weight:600;display:block;margin-bottom:.4rem;color:#1f2937;font-size:.82rem}
select{width:100%;padding:.6rem .8rem;border-radius:10px;border:1px solid #fecaca;background:white;font-size:.85rem;cursor:pointer}
select:focus{outline:none;border-color:#dc2626}
/* Page strip */
.page-strip{display:flex;flex-direction:column;gap:6px;max-height:320px;overflow-y:auto}
.page-chip{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:9px;border:1px solid #fecaca;background:white;cursor:pointer;transition:all .2s;font-size:.78rem;font-weight:600;color:#374151}
.page-chip:hover{background:#fef2f2}
.page-chip.active-chip{background:#dc2626;color:white;border-color:#dc2626}
.page-chip .chip-count{font-size:.68rem;margin-left:auto;padding:1px 7px;border-radius:9px;background:#fee2e2;color:#dc2626;font-weight:700}
.page-chip.active-chip .chip-count{background:rgba(255,255,255,.25);color:white}
.page-chip .chip-status{font-size:.65rem;margin-left:auto}
/* Image grid */
.img-toolbar{display:flex;align-items:center;gap:8px;margin-bottom:1rem;flex-wrap:wrap}
.tb-btn{background:#fef2f2;color:#dc2626;padding:6px 14px;border:1px solid #fecaca;border-radius:20px;font-size:.78rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:6px}
.tb-btn:hover{background:#fee2e2}
.tb-btn.primary{background:#dc2626;color:white;border-color:#dc2626}
.tb-btn.primary:hover{background:#b91c1c}
.tb-btn:disabled{opacity:.4;cursor:not-allowed}
.select-label{font-size:.8rem;color:#6b7280;margin-left:auto}
.img-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:1rem;max-height:540px;overflow-y:auto;padding:.3rem}
.img-card{background:white;border-radius:1rem;border:2px solid #e5e7eb;overflow:hidden;transition:all .2s;position:relative;cursor:pointer}
.img-card:hover{border-color:#fca5a5;transform:translateY(-2px);box-shadow:0 6px 16px rgba(0,0,0,.1)}
.img-card.selected{border-color:#dc2626;box-shadow:0 0 0 3px rgba(220,38,38,.15)}
.img-card .img-wrap{height:130px;background:#f9fafb;display:flex;align-items:center;justify-content:center;overflow:hidden}
.img-card img{max-width:100%;max-height:100%;object-fit:contain;display:block}
.img-card .img-info{padding:7px 8px;background:white}
.img-card .img-name{font-size:.68rem;color:#6b7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.img-card .img-dims{font-size:.65rem;color:#9ca3af;margin-top:2px}
.img-card .check-mark{position:absolute;top:7px;right:7px;width:22px;height:22px;border-radius:50%;background:#dc2626;color:white;display:none;align-items:center;justify-content:center;font-size:.65rem}
.img-card.selected .check-mark{display:flex}
.img-card .dl-overlay{position:absolute;bottom:0;left:0;right:0;background:rgba(220,38,38,.9);color:white;text-align:center;padding:5px;font-size:.68rem;font-weight:600;opacity:0;transition:opacity .2s;cursor:pointer}
.img-card:hover .dl-overlay{opacity:1}
/* Empty state */
.empty-state{text-align:center;padding:3rem 1rem;color:#9ca3af}
.empty-state i{font-size:2.5rem;color:#fca5a5;margin-bottom:.8rem;display:block}
.empty-state p{font-size:.88rem}
/* Progress */
.progress-wrapper{background:#fee2e2;border-radius:1rem;padding:1rem;text-align:center;margin-bottom:1rem}
.progress-circle{width:52px;height:52px;position:relative;margin:8px auto}
.progress-circle svg{transform:rotate(-90deg)}
.progress-circle circle{fill:none;stroke-width:4}
.progress-circle .bg{stroke:#fecaca}
.progress-circle .fill{stroke:#dc2626;stroke-dasharray:163.36;stroke-dashoffset:163.36;transition:stroke-dashoffset .3s ease}
.progress-text-circle{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:.72rem;font-weight:bold;color:#dc2626}
.progress-text{margin-top:6px;font-weight:600;color:#b91c1c;font-size:.8rem}
/* Result summary */
.summary-card{background:white;border:1px solid #fecaca;border-radius:1.2rem;padding:1.2rem;margin-bottom:1rem}
.summary-card h4{font-size:.9rem;font-weight:700;color:#1f2937;margin-bottom:.8rem;display:flex;align-items:center;gap:7px}
.meta-row{display:flex;justify-content:space-between;font-size:.78rem;color:#6b7280;padding:4px 0;border-bottom:1px solid #f3f4f6}
.meta-row span:last-child{font-weight:600;color:#1f2937}
.notice{border-radius:10px;padding:9px 13px;font-size:.76rem;margin-bottom:.8rem;display:flex;align-items:flex-start;gap:7px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af}
.notice i{margin-top:2px;flex-shrink:0}
.toast-message{position:fixed;bottom:30px;right:30px;background:#1f2937;color:white;padding:12px 24px;border-radius:60px;z-index:9999;display:flex;align-items:center;gap:10px;font-size:.9rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}
.hidden{display:none!important}
.spinner{display:inline-block;width:13px;height:13px;border:2px solid rgba(255,255,255,.3);border-top-color:white;border-radius:50%;animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@media(max-width:720px){.editor-layout{flex-direction:column}.sidebar{width:100%}.main-content{padding:1.2rem}.header h1{font-size:1.3rem}}
</style>

<div class="card">
  <div class="headert">
    <h1><i class="fas fa-images"></i> Extract Images from PDF</h1>
    <p>Extract every image from any PDF page • Preview, select &amp; download individually or as ZIP</p>
   
  </div>

  <div class="main-content">
    <!-- Upload -->
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-images" style="font-size:32px;color:#dc2626"></i></div>
        </div>
        <h3>Drop your PDF here to extract images</h3>
        <p>Every image on every page is detected and extracted • Preview before downloading</p>
        <button id="selectFilesBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Choose PDF File</button>
        <div class="badges-container">
          <div class="badge-item"><i class="fas fa-lock"></i> Never uploaded</div>
          <div class="badge-item"><i class="fas fa-bolt"></i> Instant</div>
          <div class="badge-item"><i class="fas fa-gem"></i> Free</div>
        </div>
        <input type="file" id="fileInput" accept=".pdf" style="display:none">
      </div>
    </div>

    <!-- Editor -->
    <div id="editorPanel" class="hidden">
      <div class="stats-bar">
        <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
        <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
        <span class="stats-item"><i class="fas fa-images"></i> <span id="totalImgCount">0</span> images found</span>
        <span class="stats-item"><i class="fas fa-check-square"></i> <span id="selectedImgCount">0</span> selected</span>
      </div>

      <div class="editor-layout">
        <!-- Sidebar -->
        <div class="sidebar">
          <div class="settings-card">
            <div class="section-title"><i class="fas fa-cog"></i> Settings</div>

            <div class="notice">
              <i class="fas fa-info-circle"></i>
              <span>Each PDF page is rendered at high resolution. Detected image regions are extracted individually using canvas clipping.</span>
            </div>

            <div class="setting-group">
              <label><i class="fas fa-expand"></i> Render Scale</label>
              <select id="scaleSelect">
                <option value="1.5">Standard (1.5×)</option>
                <option value="2" selected>High (2×)</option>
                <option value="3">Ultra (3×)</option>
              </select>
            </div>

            <div class="setting-group">
              <label><i class="fas fa-image"></i> Output Format</label>
              <select id="fmtSelect">
                <option value="image/png" selected>PNG (lossless)</option>
                <option value="image/jpeg">JPEG (smaller)</option>
                <option value="image/webp">WebP (modern)</option>
              </select>
            </div>

            <div class="setting-group">
              <label><i class="fas fa-filter"></i> Min Image Size (px)</label>
              <select id="minSizeSelect">
                <option value="20">20px (all images)</option>
                <option value="50" selected>50px (skip tiny)</option>
                <option value="100">100px (medium+)</option>
                <option value="200">200px (large only)</option>
              </select>
            </div>

            <div class="setting-group">
              <label><i class="fas fa-th-large"></i> Extraction Mode</label>
              <select id="modeSelect">
                <option value="regions" selected>Image regions (smart)</option>
                <option value="fullpage">Full page render</option>
              </select>
            </div>

            <button id="extractBtn" class="btn-upload" style="width:100%;justify-content:center;margin-top:.3rem;border-radius:12px">
              <i class="fas fa-magic"></i> Extract All Pages
            </button>
          </div>

          <div class="settings-card">
            <div class="section-title"><i class="fas fa-list"></i> Pages</div>
            <div id="pageStrip" class="page-strip"></div>
          </div>
        </div>

        <!-- Main area -->
        <div class="main-area">
          <div id="progressArea" class="progress-wrapper hidden">
            <div class="progress-circle">
              <svg width="52" height="52">
                <circle class="bg" cx="26" cy="26" r="22"/>
                <circle class="fill" cx="26" cy="26" r="22"/>
              </svg>
              <div id="progressPercent" class="progress-text-circle">0%</div>
            </div>
            <div id="progressMsg" class="progress-text">Processing...</div>
          </div>

          <div id="summaryCard" class="summary-card hidden">
            <h4><i class="fas fa-check-circle" style="color:#16a34a"></i> Extraction Complete</h4>
            <div class="meta-row"><span>Total images found</span><span id="sumTotal">-</span></div>
            <div class="meta-row"><span>Pages scanned</span><span id="sumPages">-</span></div>
            <div class="meta-row"><span>Output format</span><span id="sumFmt">-</span></div>
            <div class="meta-row"><span>Render scale</span><span id="sumScale">-</span></div>
          </div>

          <div class="img-toolbar" id="imgToolbar">
            <button class="tb-btn" id="selectAllImgBtn"><i class="fas fa-check-square"></i> Select All</button>
            <button class="tb-btn" id="deselectAllImgBtn"><i class="fas fa-square"></i> Deselect All</button>
            <button class="tb-btn primary" id="dlSelectedBtn" disabled><i class="fas fa-download"></i> Download Selected (ZIP)</button>
            <button class="tb-btn primary" id="dlAllBtn" disabled><i class="fas fa-file-archive"></i> Download All (ZIP)</button>
            <span class="select-label" id="selLabel">0 selected</span>
          </div>

          <div id="imgGrid" class="img-grid">
            <div class="empty-state">
              <i class="fas fa-images"></i>
              <p>Click <strong>Extract All Pages</strong> to find and display all images</p>
            </div>
          </div>
        </div>
      </div>

      <div style="margin-top:1rem;text-align:right">
        <button class="tb-btn" id="newFileBtn"><i class="fas fa-plus"></i> New File</button>
      </div>
    </div>
  </div>
</div>

   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/98.js');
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
$tool_slug = 'extract-pdf-images';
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