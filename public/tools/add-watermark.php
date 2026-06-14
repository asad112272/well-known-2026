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
.upload-icon-wrapper{margin-bottom:1.5rem;display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap}
.btn-upload{background:#dc2626;border:none;padding:.8rem 2rem;border-radius:60px;font-size:1rem;font-weight:600;color:white;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:10px;margin-top:15px}
.btn-upload:hover{background:#b91c1c;transform:translateY(-2px)}
.badges-container{display:flex;justify-content:center;gap:20px;margin-top:25px;flex-wrap:wrap}
.badge-item{display:flex;align-items:center;gap:8px;background:#fee2e2;padding:6px 16px;border-radius:30px;color:#dc2626;font-size:.8rem;font-weight:600}
.editor-layout{display:flex;gap:1.5rem;flex-wrap:wrap;margin-top:1rem}
.preview-col{flex:1.6;min-width:300px;display:flex;flex-direction:column;gap:1rem}
.settings-col{flex:1;min-width:280px;background:#fef2f2;border-radius:1.5rem;padding:1.6rem;height:fit-content;position:sticky;top:1rem}
.section-title{font-weight:700;font-size:1.15rem;color:#dc2626;margin-bottom:1rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}
.stats-bar{background:#fee2e2;padding:10px 15px;border-radius:10px;margin-bottom:1rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
.stats-item{font-size:.82rem;color:#b91c1c;font-weight:500}
.stats-item i{margin-right:5px}
/* Live preview canvas */
.preview-wrap{background:#e5e7eb;border-radius:1rem;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:12px;min-height:320px}
.preview-wrap canvas{max-width:100%;border-radius:6px;box-shadow:0 4px 16px rgba(0,0,0,.18)}
.page-nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.nav-btn{background:#fef2f2;border:1px solid #fecaca;color:#dc2626;padding:6px 14px;border-radius:30px;font-size:.82rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:6px}
.nav-btn:hover{background:#fee2e2}
.nav-btn:disabled{opacity:.4;cursor:not-allowed}
.page-info{font-size:.85rem;color:#6b7280;font-weight:500}
/* Settings */
.setting-group{margin-bottom:1.1rem}
.setting-group>label{font-weight:600;display:block;margin-bottom:.45rem;color:#1f2937;font-size:.83rem}
input[type=text],select{width:100%;padding:.65rem .85rem;border-radius:12px;border:1px solid #fecaca;background:white;font-size:.88rem}
input[type=text]:focus,select:focus{outline:none;border-color:#dc2626;box-shadow:0 0 0 3px rgba(220,38,38,.1)}
/* Watermark type tabs */
.wm-type-row{display:flex;gap:0;border:1px solid #fecaca;border-radius:12px;overflow:hidden;margin-bottom:1.1rem}
.wm-type-btn{flex:1;padding:8px 6px;text-align:center;font-size:.78rem;font-weight:600;cursor:pointer;border:none;background:white;color:#9ca3af;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:5px}
.wm-type-btn.active{background:#dc2626;color:white}
.wm-panel{display:none}.wm-panel.active{display:block}
/* Range row */
.range-row{display:flex;align-items:center;gap:8px}
.range-row input[type=range]{flex:1;accent-color:#dc2626;height:4px}
.range-val{min-width:40px;text-align:right;font-size:.82rem;font-weight:600;color:#dc2626}
/* Color row */
.color-row{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:.5rem}
.color-swatch{width:26px;height:26px;border-radius:50%;cursor:pointer;border:2px solid transparent;transition:all .2s;flex-shrink:0}
.color-swatch:hover,.color-swatch.active{border-color:#1f2937;transform:scale(1.15)}
.color-swatch[data-c="#ffffff"]{border-color:#e5e7eb}
/* Position grid */
.pos-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:.4rem}
.pos-btn{padding:6px 4px;border-radius:8px;border:1px solid #fecaca;background:white;font-size:.7rem;font-weight:600;color:#6b7280;cursor:pointer;text-align:center;transition:all .2s}
.pos-btn:hover{background:#fee2e2;color:#dc2626}
.pos-btn.active{background:#dc2626;color:white;border-color:#dc2626}
/* Image upload zone */
.img-upload-zone{border:2px dashed #fecaca;border-radius:10px;padding:.8rem;text-align:center;cursor:pointer;background:white;transition:all .2s;font-size:.78rem;color:#9ca3af}
.img-upload-zone:hover{background:#fef2f2;border-color:#f87171}
.img-preview{max-width:100%;max-height:80px;border-radius:6px;margin-top:.4rem;display:none}
/* Row grid */
.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.row2 .setting-group{margin-bottom:0}
/* Buttons */
.btn-convert{background:#dc2626;width:100%;padding:.95rem;border:none;border-radius:50px;font-size:1rem;font-weight:bold;color:white;margin-top:.5rem;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:10px}
.btn-convert:hover:not(:disabled){background:#b91c1c;transform:translateY(-2px)}
.btn-convert:disabled{background:#fca5a5;cursor:not-allowed;transform:none}
.btn-secondary{background:#fef2f2;color:#dc2626;padding:.6rem 1.2rem;border:1px solid #fecaca;border-radius:50px;font-size:.83rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:8px}
.btn-secondary:hover{background:#fee2e2}
/* Progress */
.progress-wrapper{margin-top:1rem;background:#fee2e2;border-radius:1rem;padding:1rem;text-align:center}
.progress-circle{width:56px;height:56px;position:relative;margin:10px auto}
.progress-circle svg{transform:rotate(-90deg)}
.progress-circle circle{fill:none;stroke-width:4}
.progress-circle .bg{stroke:#fecaca}
.progress-circle .fill{stroke:#dc2626;stroke-dasharray:163.36;stroke-dashoffset:163.36;transition:stroke-dashoffset .3s ease}
.progress-text-circle{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:.75rem;font-weight:bold;color:#dc2626}
.progress-text{margin-top:8px;font-weight:600;color:#b91c1c;font-size:.82rem;text-align:center}
/* Result */
.result-card{background:white;border:1px solid #fecaca;border-radius:1.5rem;padding:1.5rem;margin-top:1.5rem}
.result-card h3{font-size:1rem;font-weight:700;color:#1f2937;margin-bottom:1rem;display:flex;align-items:center;gap:8px}
.meta-row{display:flex;justify-content:space-between;font-size:.8rem;color:#6b7280;padding:5px 0;border-bottom:1px solid #f3f4f6}
.meta-row span:last-child{font-weight:600;color:#1f2937}
.download-big{display:inline-flex;align-items:center;gap:8px;background:#dc2626;color:white;padding:10px 22px;border-radius:30px;font-size:.88rem;font-weight:600;cursor:pointer;transition:all .2s;margin-top:1rem;border:none}
.download-big:hover{background:#b91c1c}
.toast-message{position:fixed;bottom:30px;right:30px;background:#1f2937;color:white;padding:12px 24px;border-radius:60px;z-index:9999;display:flex;align-items:center;gap:10px;font-size:.9rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}
.hidden{display:none!important}
@media(max-width:700px){.editor-layout{flex-direction:column}.main-content{padding:1.2rem}.header h1{font-size:1.3rem}.row2{grid-template-columns:1fr}}
</style>
<div class="card">
  <div class="headert">
    <h1><i class="fas fa-tint"></i> Add Watermark to PDF Online</h1>
    <p>Add text or image watermarks to every page • Live preview • Fully customisable</p>
  </div>

  <div class="main-content">
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-tint" style="font-size:32px;color:#dc2626"></i></div>
        </div>
        <h3>Drop your PDF here to watermark</h3>
        <p>Add text or image watermarks to every page — live preview before export</p>
        <button id="selectFilesBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Choose PDF File</button>
        <div class="badges-container">
          <div class="badge-item"><i class="fas fa-lock"></i> Never uploaded</div>
          <div class="badge-item"><i class="fas fa-bolt"></i> Instant</div>
          <div class="badge-item"><i class="fas fa-gem"></i> Free</div>
        </div>
        <input type="file" id="fileInput" accept=".pdf" style="display:none">
      </div>
    </div>

    <div id="editorPanel" class="hidden">
      <div class="stats-bar">
        <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
        <span class="stats-item"><i class="fas fa-weight-hanging"></i> <span id="fileSizeDisplay">-</span></span>
        <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
      </div>

      <div class="editor-layout">

        <!-- Preview column -->
        <div class="preview-col">
          <div class="section-title"><i class="fas fa-eye"></i> Live Preview</div>
          <div class="preview-wrap" id="previewWrap">
            <canvas id="previewCanvas"></canvas>
          </div>
          <div class="page-nav">
            <button class="nav-btn" id="prevBtn"><i class="fas fa-chevron-left"></i> Prev</button>
            <span class="page-info">Page <span id="curPg">1</span> of <span id="totPg">1</span></span>
            <button class="nav-btn" id="nextBtn">Next <i class="fas fa-chevron-right"></i></button>
            <button class="nav-btn" id="refreshPreviewBtn"><i class="fas fa-sync-alt"></i> Refresh preview</button>
          </div>
        </div>

        <!-- Settings column -->
        <div class="settings-col">
          <div class="section-title"><i class="fas fa-sliders-h"></i> Watermark Settings</div>

          <!-- Type selector -->
          <div class="wm-type-row">
            <button class="wm-type-btn active" data-type="text"><i class="fas fa-font"></i> Text</button>
            <button class="wm-type-btn" data-type="image"><i class="fas fa-image"></i> Image</button>
          </div>

          <!-- TEXT panel -->
          <div class="wm-panel active" id="panel-text">
            <div class="setting-group">
              <label><i class="fas fa-font"></i> Watermark Text</label>
              <input type="text" id="wmText" value="CONFIDENTIAL" maxlength="60" placeholder="Enter watermark text...">
            </div>
            <div class="row2">
              <div class="setting-group">
                <label>Font</label>
                <select id="wmFont">
                  <option value="Arial" selected>Arial</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Courier New">Courier</option>
                  <option value="Times New Roman">Times</option>
                  <option value="Impact">Impact</option>
                  <option value="Verdana">Verdana</option>
                </select>
              </div>
              <div class="setting-group">
                <label>Style</label>
                <select id="wmFontStyle">
                  <option value="bold" selected>Bold</option>
                  <option value="normal">Normal</option>
                  <option value="italic">Italic</option>
                  <option value="bold italic">Bold Italic</option>
                </select>
              </div>
            </div>
            <div class="setting-group">
              <label>Font Size (pt)</label>
              <div class="range-row">
                <input type="range" id="wmFontSize" min="12" max="160" value="64" step="2">
                <span class="range-val" id="wmFontSizeVal">64pt</span>
              </div>
            </div>
            <div class="setting-group">
              <label>Color</label>
              <div class="color-row" id="textColorSwatches"></div>
              <div style="display:flex;align-items:center;gap:8px;margin-top:4px">
                <label style="font-size:.75rem;color:#6b7280;font-weight:500;white-space:nowrap">Custom</label>
                <input type="color" id="wmTextColor" value="#dc2626" style="width:40px;height:30px;border-radius:8px;border:1px solid #fecaca;cursor:pointer">
              </div>
            </div>
          </div>

          <!-- IMAGE panel -->
          <div class="wm-panel" id="panel-image">
            <div class="setting-group">
              <label><i class="fas fa-image"></i> Watermark Image</label>
              <div class="img-upload-zone" id="imgUploadZone">
                <i class="fas fa-cloud-upload-alt" style="font-size:1.3rem;color:#fca5a5;margin-bottom:4px;display:block"></i>
                Click or drop an image (PNG, JPG, SVG)
                <input type="file" id="wmImgInput" accept="image/*" style="display:none">
                <img id="wmImgPreview" class="img-preview" alt="watermark image">
              </div>
            </div>
            <div class="setting-group">
              <label>Image Size %</label>
              <div class="range-row">
                <input type="range" id="wmImgSize" min="5" max="100" value="30" step="1">
                <span class="range-val" id="wmImgSizeVal">30%</span>
              </div>
            </div>
          </div>

          <!-- Shared settings -->
          <div class="setting-group">
            <label><i class="fas fa-adjust"></i> Opacity %</label>
            <div class="range-row">
              <input type="range" id="wmOpacity" min="3" max="100" value="18" step="1">
              <span class="range-val" id="wmOpacityVal">18%</span>
            </div>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-redo"></i> Rotation °</label>
            <div class="range-row">
              <input type="range" id="wmRotation" min="-90" max="90" value="-30" step="1">
              <span class="range-val" id="wmRotationVal">-30°</span>
            </div>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-th"></i> Layout</label>
            <select id="wmLayout">
              <option value="center" selected>Center (single)</option>
              <option value="tile">Tiled (repeat)</option>
              <option value="custom">Custom position</option>
            </select>
          </div>

          <div id="customPosSection" class="setting-group hidden">
            <label>Position</label>
            <div class="pos-grid" id="posGrid">
              <button class="pos-btn" data-pos="top-left">↖ Top Left</button>
              <button class="pos-btn" data-pos="top-center">↑ Top</button>
              <button class="pos-btn" data-pos="top-right">↗ Top Right</button>
              <button class="pos-btn active" data-pos="center-left">← Left</button>
              <button class="pos-btn" data-pos="center">⊙ Center</button>
              <button class="pos-btn" data-pos="center-right">→ Right</button>
              <button class="pos-btn" data-pos="bottom-left">↙ Bot Left</button>
              <button class="pos-btn" data-pos="bottom-center">↓ Bottom</button>
              <button class="pos-btn" data-pos="bottom-right">↘ Bot Right</button>
            </div>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-layer-group"></i> Apply to Pages</label>
            <select id="wmPages">
              <option value="all" selected>All pages</option>
              <option value="odd">Odd pages only</option>
              <option value="even">Even pages only</option>
              <option value="first">First page only</option>
              <option value="except-first">All except first</option>
            </select>
          </div>

          <div class="row2">
            <div class="setting-group">
              <label><i class="fas fa-expand"></i> Render Scale</label>
              <select id="scaleSelect">
                <option value="1.5">Standard</option>
                <option value="2" selected>High (2×)</option>
                <option value="3">Ultra (3×)</option>
              </select>
            </div>
            <div class="setting-group">
              <label><i class="fas fa-compress-arrows-alt"></i> Quality</label>
              <select id="qualitySelect">
                <option value="0.95" selected>Best</option>
                <option value="0.85">High</option>
                <option value="0.75">Good</option>
              </select>
            </div>
          </div>

          <button id="applyBtn" class="btn-convert">
            <i class="fas fa-tint"></i> Apply Watermark & Export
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
        </div>
      </div>

      <!-- Result -->
      <div id="resultSection" class="hidden">
        <div class="result-card">
          <h3><i class="fas fa-check-circle" style="color:#16a34a"></i> Watermark Applied Successfully</h3>
          <div class="meta-row"><span>Pages watermarked</span><span id="resPgCount">-</span></div>
          <div class="meta-row"><span>Watermark type</span><span id="resWmType">-</span></div>
          <div class="meta-row"><span>Layout</span><span id="resLayout">-</span></div>
          <div class="meta-row"><span>Opacity</span><span id="resOpacity">-</span></div>
          <div class="meta-row"><span>Rotation</span><span id="resRotation">-</span></div>
          <div class="meta-row"><span>File size</span><span id="resFileSize">-</span></div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="download-big" id="dlBtn"><i class="fas fa-download"></i> Download</button>
            <button class="btn-secondary" id="newFileBtn" style="margin-top:1rem"><i class="fas fa-plus"></i> New File</button>
          </div>
        </div>
      </div>

    </div>
  </div>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/109.js');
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
$tool_slug = 'add-watermark.';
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