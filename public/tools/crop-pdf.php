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
.upload-area.drag-over{background:#fee2e2;border-color:#dc2626;transform:scale(.98)}
.upload-icon-wrapper{margin-bottom:1.5rem;display:flex;align-items:center;justify-content:center;gap:15px;flex-wrap:wrap}

.btn-upload{background:#dc2626;border:none;padding:.8rem 2rem;border-radius:60px;font-size:1rem;font-weight:600;color:white;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:10px;margin-top:15px}
.btn-upload:hover{background:#b91c1c;transform:translateY(-2px)}
.badges-container{display:flex;justify-content:center;gap:20px;margin-top:25px;flex-wrap:wrap}
.badge-item{display:flex;align-items:center;gap:8px;background:#fee2e2;padding:6px 16px;border-radius:30px;color:#dc2626;font-size:.8rem;font-weight:600}
.editor-layout{display:flex;gap:1.5rem;flex-wrap:wrap;margin-top:1rem}
.canvas-section{flex:2;min-width:300px}
.settings-section{flex:1;min-width:260px;background:#fef2f2;border-radius:1.5rem;padding:1.5rem;height:fit-content;position:sticky;top:1rem}
.section-title{font-weight:700;font-size:1.15rem;color:#dc2626;margin-bottom:1rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}
.stats-bar{background:#fee2e2;padding:10px 15px;border-radius:10px;margin-bottom:1rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
.stats-item{font-size:.82rem;color:#b91c1c;font-weight:500}
/* Canvas crop area */
.canvas-wrap{position:relative;background:#e5e7eb;border-radius:1rem;overflow:hidden;display:inline-block;cursor:crosshair;user-select:none;max-width:100%}
.canvas-wrap canvas{display:block;max-width:100%}
.crop-overlay{position:absolute;top:0;left:0;right:0;bottom:0;pointer-events:none}
.crop-backdrop{position:absolute;background:rgba(0,0,0,0.45)}
.crop-box{position:absolute;border:2px solid #dc2626;box-sizing:border-box}
.crop-box::before{content:'';position:absolute;inset:0;border:1px dashed rgba(255,255,255,.6)}
/* Resize handles */
.handle{position:absolute;width:12px;height:12px;background:#dc2626;border:2px solid white;border-radius:2px;pointer-events:all;z-index:10}
.handle.nw{top:-6px;left:-6px;cursor:nw-resize}
.handle.ne{top:-6px;right:-6px;cursor:ne-resize}
.handle.sw{bottom:-6px;left:-6px;cursor:sw-resize}
.handle.se{bottom:-6px;right:-6px;cursor:se-resize}
.handle.n{top:-6px;left:50%;transform:translateX(-50%);cursor:n-resize}
.handle.s{bottom:-6px;left:50%;transform:translateX(-50%);cursor:s-resize}
.handle.w{top:50%;left:-6px;transform:translateY(-50%);cursor:w-resize}
.handle.e{top:50%;right:-6px;transform:translateY(-50%);cursor:e-resize}
/* Rule of thirds grid inside crop box */
.thirds-line{position:absolute;background:rgba(255,255,255,.25)}
/* Page nav */
.page-nav{display:flex;align-items:center;gap:10px;margin-bottom:1rem;flex-wrap:wrap}
.nav-btn{background:#fef2f2;border:1px solid #fecaca;color:#dc2626;padding:6px 14px;border-radius:30px;font-size:.82rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:6px}
.nav-btn:hover{background:#fee2e2}
.nav-btn:disabled{opacity:.4;cursor:not-allowed}
.page-info{font-size:.85rem;color:#6b7280;font-weight:500}
/* Settings */
.setting-group{margin-bottom:1rem}
.setting-group label{font-weight:600;display:block;margin-bottom:.4rem;color:#1f2937;font-size:.82rem}
select,input[type=number]{width:100%;padding:.6rem .8rem;border-radius:10px;border:1px solid #fecaca;background:white;font-size:.88rem}
.input-row{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.input-group{display:flex;flex-direction:column;gap:3px}
.input-group label{font-size:.75rem;color:#6b7280;font-weight:500}
.input-group input{padding:.5rem .7rem;border-radius:8px;border:1px solid #fecaca;background:white;font-size:.82rem}
.quick-btns{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:1rem}
.quick-btn{padding:5px 10px;border-radius:8px;border:1px solid #fecaca;background:white;font-size:.73rem;font-weight:600;color:#374151;cursor:pointer;transition:all .2s}
.quick-btn:hover{background:#fee2e2;border-color:#f87171;color:#dc2626}
.apply-all-wrap{display:flex;align-items:center;gap:8px;margin-bottom:1rem;font-size:.82rem;color:#374151;font-weight:500}
.apply-all-wrap input{width:16px;height:16px;accent-color:#dc2626;cursor:pointer;flex-shrink:0}
.btn-convert{background:#dc2626;width:100%;padding:.9rem;border:none;border-radius:50px;font-size:1rem;font-weight:bold;color:white;margin-top:.5rem;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:10px}
.btn-convert:hover:not(:disabled){background:#b91c1c;transform:translateY(-2px)}
.btn-convert:disabled{background:#fca5a5;cursor:not-allowed;transform:none}
.btn-secondary{background:#fef2f2;color:#dc2626;padding:.6rem 1.1rem;border:1px solid #fecaca;border-radius:50px;font-size:.83rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:7px}
.btn-secondary:hover{background:#fee2e2}
.progress-wrapper{margin-top:1rem;background:#fee2e2;border-radius:1rem;padding:1rem;text-align:center}
.progress-circle{width:56px;height:56px;position:relative;margin:12px auto}
.progress-circle svg{transform:rotate(-90deg)}
.progress-circle circle{fill:none;stroke-width:4}
.progress-circle .bg{stroke:#fecaca}
.progress-circle .fill{stroke:#dc2626;stroke-dasharray:163.36;stroke-dashoffset:163.36;transition:stroke-dashoffset .3s ease}
.progress-text-circle{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:.75rem;font-weight:bold;color:#dc2626}
.progress-text{margin-top:8px;font-weight:600;color:#b91c1c;font-size:.82rem;text-align:center}
.toast-message{position:fixed;bottom:30px;right:30px;background:#1f2937;color:white;padding:12px 24px;border-radius:60px;z-index:1000;display:flex;align-items:center;gap:10px;font-size:.9rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(100px)}to{opacity:1;transform:translateX(0)}}
.hidden{display:none!important}
.crop-dims{font-size:.75rem;color:#dc2626;font-weight:600;background:#fee2e2;padding:3px 8px;border-radius:6px;margin-bottom:.6rem;display:inline-block}
@media(max-width:720px){.editor-layout{flex-direction:column}.main-content{padding:1rem}.header h1{font-size:1.3rem}}
</style>

<div class="card">
  <div class="headert">
    <h1><i class="fas fa-crop-alt"></i> PDF Crop Tool</h1>
    <p>Drag to select the crop area on each page • Apply to all pages or crop individually</p>
   
  </div>

  <div class="main-content">
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-crop-alt" style="font-size:30px;color:#dc2626"></i></div>
        </div>
        <h3>Drop your PDF here to crop</h3>
        <p>Drag to draw a crop region on each page • Download cropped PDF</p>
        <button id="selectFilesBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Choose PDF File</button>
        <div class="badges-container">
          <div class="badge-item"><i class="fas fa-lock"></i> 100% Private</div>
          <div class="badge-item"><i class="fas fa-bolt"></i> Instant</div>
          <div class="badge-item"><i class="fas fa-gem"></i> Free</div>
        </div>
        <input type="file" id="fileInput" accept=".pdf" style="display:none">
      </div>
    </div>

    <div id="editorPanel" class="hidden">
      <div class="stats-bar">
        <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
        <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
        <span class="stats-item"><i class="fas fa-ruler-combined"></i> <span id="pageDimsDisplay">-</span></span>
      </div>

      <div class="editor-layout">
        <div class="canvas-section">
          <div class="page-nav">
            <button class="nav-btn" id="prevBtn"><i class="fas fa-chevron-left"></i> Prev</button>
            <span class="page-info">Page <span id="curPageNum">1</span> of <span id="totalPages">1</span></span>
            <button class="nav-btn" id="nextBtn">Next <i class="fas fa-chevron-right"></i></button>
            <button class="nav-btn" id="resetCropBtn"><i class="fas fa-undo"></i> Reset crop</button>
          </div>
          <div class="canvas-wrap" id="canvasWrap">
            <canvas id="pageCanvas"></canvas>
            <div class="crop-overlay" id="cropOverlay"></div>
          </div>
          <div style="margin-top:.6rem">
            <span class="crop-dims" id="cropDimsLabel">No crop selected</span>
          </div>
        </div>

        <div class="settings-section">
          <div class="section-title"><i class="fas fa-sliders-h"></i> Crop Settings</div>

          <div class="setting-group">
            <label><i class="fas fa-magic"></i> Quick Presets</label>
            <div class="quick-btns">
              <button class="quick-btn" data-preset="square">Square</button>
              <button class="quick-btn" data-preset="4:3">4:3</button>
              <button class="quick-btn" data-preset="16:9">16:9</button>
              <button class="quick-btn" data-preset="a4">A4</button>
              <button class="quick-btn" data-preset="center">Center 80%</button>
              <button class="quick-btn" data-preset="top-half">Top half</button>
              <button class="quick-btn" data-preset="bottom-half">Bottom half</button>
              <button class="quick-btn" data-preset="left-half">Left half</button>
              <button class="quick-btn" data-preset="right-half">Right half</button>
            </div>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-ruler"></i> Precise crop (% of page)</label>
            <div class="input-row">
              <div class="input-group"><label>Left %</label><input type="number" id="inLeft" min="0" max="99" value="0" step="0.5"></div>
              <div class="input-group"><label>Top %</label><input type="number" id="inTop" min="0" max="99" value="0" step="0.5"></div>
              <div class="input-group"><label>Right %</label><input type="number" id="inRight" min="0" max="99" value="0" step="0.5"></div>
              <div class="input-group"><label>Bottom %</label><input type="number" id="inBottom" min="0" max="99" value="0" step="0.5"></div>
            </div>
            <button class="nav-btn" id="applyInputsBtn" style="margin-top:8px;width:100%;justify-content:center"><i class="fas fa-check"></i> Apply values</button>
          </div>

          <div class="apply-all-wrap">
            <input type="checkbox" id="applyAllCheck" checked>
            <label for="applyAllCheck">Apply same crop to all pages</label>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-expand"></i> Output render scale</label>
            <select id="scaleSelect">
              <option value="1.5">Standard (1.5×)</option>
              <option value="2" selected>High (2×)</option>
              <option value="3">Ultra (3×)</option>
            </select>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-compress-arrows-alt"></i> Output quality</label>
            <select id="qualitySelect">
              <option value="0.95" selected>Best (95%)</option>
              <option value="0.85">High (85%)</option>
              <option value="0.75">Standard (75%)</option>
            </select>
          </div>

          <button id="cropBtn" class="btn-convert">
            <i class="fas fa-crop-alt"></i> Export Cropped PDF
          </button>

          <div id="progressArea" class="progress-wrapper hidden">
            <div class="progress-circle">
              <svg width="56" height="56">
                <circle class="bg" cx="28" cy="28" r="24"/>
                <circle class="fill" cx="28" cy="28" r="24"/>
              </svg>
              <div id="progressPercent" class="progress-text-circle">0%</div>
            </div>
            <div id="progressMsg" class="progress-text">Processing...</div>
          </div>

          <button id="cropAnotherBtn" class="btn-secondary hidden" style="margin-top:1rem;width:100%;justify-content:center">
            <i class="fas fa-plus"></i> Crop Another PDF
          </button>
        </div>
      </div>
    </div>
  </div>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>

   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/97.js');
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
$tool_slug = 'crop-pdf';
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