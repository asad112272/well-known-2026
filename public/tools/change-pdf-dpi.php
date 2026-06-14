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
.upload-area.drag-over{background:#fee2e2;border-color:#dc2626;transform:scale(.98)}
.upload-icon-wrapper{margin-bottom:1.5rem;display:flex;align-items:center;justify-content:center;gap:15px;flex-wrap:wrap}
.btn-upload{background:#dc2626;border:none;padding:.8rem 2rem;border-radius:60px;font-size:1rem;font-weight:600;color:white;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:10px;margin-top:15px}
.btn-upload:hover{background:#b91c1c;transform:translateY(-2px)}
.badges-container{display:flex;justify-content:center;gap:20px;margin-top:25px;flex-wrap:wrap}
.badge-item{display:flex;align-items:center;gap:8px;background:#fee2e2;padding:6px 16px;border-radius:30px;color:#dc2626;font-size:.8rem;font-weight:600}

/* ── Stats Bar ───────────────────────────────────────────────────────────── */
.stats-bar{background:#fee2e2;padding:10px 15px;border-radius:10px;margin-bottom:1rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
.stats-item{font-size:.82rem;color:#b91c1c;font-weight:500;display:flex;align-items:center;gap:5px}

/* ── Editor Layout ───────────────────────────────────────────────────────── */
.editor-layout{display:flex;gap:1.5rem;flex-wrap:wrap;margin-top:1rem}
.preview-section{flex:2;min-width:300px}
.settings-section{flex:1;min-width:270px;background:#fef2f2;border-radius:1.5rem;padding:1.5rem;height:fit-content;position:sticky;top:1rem}
.section-title{font-weight:700;font-size:1.1rem;color:#dc2626;margin-bottom:.9rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}

/* ── Toolbar ─────────────────────────────────────────────────────────────── */
.toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:1rem}
.nav-btn{background:#fef2f2;border:1px solid #fecaca;color:#dc2626;padding:6px 14px;border-radius:30px;font-size:.82rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.nav-btn:hover:not(:disabled){background:#fee2e2}
.nav-btn:disabled{opacity:.4;cursor:not-allowed}
.page-info{font-size:.85rem;color:#6b7280;font-weight:500;padding:0 4px}
.sep{width:1px;height:24px;background:#fecaca;flex-shrink:0}

/* ── Preview Canvas ──────────────────────────────────────────────────────── */
.preview-shell{background:#d1d5db;border-radius:1rem;padding:1.2rem;display:flex;align-items:center;justify-content:center;min-height:340px;position:relative}
.canvas-wrap{position:relative;border-radius:.4rem;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.15);display:inline-block;max-width:100%}
#pageCanvas{display:block;max-width:100%}

/* ── Thumbnail Strip ─────────────────────────────────────────────────────── */
.thumb-strip{display:flex;gap:8px;overflow-x:auto;padding:4px 2px;margin-top:1rem;scroll-snap-type:x mandatory}
.thumb-strip::-webkit-scrollbar{height:4px}
.thumb-strip::-webkit-scrollbar-thumb{background:#fecaca;border-radius:4px}
.thumb-card{flex-shrink:0;width:72px;border-radius:8px;overflow:hidden;border:2px solid #e5e7eb;cursor:pointer;transition:all .2s;scroll-snap-align:start}
.thumb-card:hover{border-color:#f87171}
.thumb-card.active{border-color:#dc2626;box-shadow:0 0 0 2px rgba(220,38,38,.25)}
.thumb-card canvas{width:100%;display:block}
.thumb-card .tn{font-size:.58rem;font-weight:700;text-align:center;background:#f3f4f6;color:#6b7280;padding:2px 0}

/* ── DPI Preset Cards ────────────────────────────────────────────────────── */
.dpi-presets{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:.9rem}
.dpi-preset{border:2px solid #fecaca;border-radius:12px;padding:.6rem .4rem;text-align:center;cursor:pointer;transition:all .2s;background:white}
.dpi-preset:hover{border-color:#f87171;background:#fef2f2}
.dpi-preset.active{border-color:#dc2626;background:#fef2f2}
.dpi-preset .dp-val{font-size:1.1rem;font-weight:800;color:#dc2626;line-height:1}
.dpi-preset .dp-label{font-size:.62rem;font-weight:600;color:#9ca3af;margin-top:3px}
.dpi-preset .dp-use{font-size:.6rem;color:#6b7280;margin-top:2px;line-height:1.3}

/* ── Custom DPI Input ────────────────────────────────────────────────────── */
.custom-dpi-row{display:flex;gap:8px;align-items:center;margin-bottom:.9rem}
.custom-dpi-row input{flex:1;padding:.6rem .8rem;border-radius:10px;border:2px solid #fecaca;background:white;font-size:.95rem;font-weight:700;color:#dc2626;outline:none;text-align:center;transition:border-color .2s}
.custom-dpi-row input:focus{border-color:#dc2626}
.dpi-unit{font-size:.82rem;font-weight:700;color:#9ca3af;flex-shrink:0}

/* ── DPI Meter Visual ────────────────────────────────────────────────────── */
.dpi-meter{background:white;border:1px solid #fecaca;border-radius:12px;padding:.9rem;margin-bottom:.9rem;position:relative;overflow:hidden}
.dpi-meter-track{height:8px;background:#f3f4f6;border-radius:4px;overflow:hidden;margin:8px 0}
.dpi-meter-fill{height:100%;border-radius:4px;transition:width .4s ease, background .4s ease}
.dpi-meter-labels{display:flex;justify-content:space-between;font-size:.6rem;color:#9ca3af;font-weight:600;margin-top:3px}
.dpi-quality-badge{display:inline-flex;align-items:center;gap:5px;border-radius:20px;padding:3px 10px;font-size:.72rem;font-weight:700;margin-bottom:.4rem}

/* ── Compare section ─────────────────────────────────────────────────────── */
.compare-row{display:flex;gap:.8rem;flex-wrap:wrap;margin-bottom:.9rem}
.compare-box{flex:1;min-width:100px;background:white;border:1px solid #fecaca;border-radius:10px;padding:.65rem .8rem;text-align:center}
.compare-label{font-size:.65rem;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:.04em;margin-bottom:.25rem}
.compare-value{font-size:1rem;font-weight:800;color:#dc2626}
.compare-sub{font-size:.65rem;color:#9ca3af;margin-top:2px}
.compare-arrow{display:flex;align-items:center;color:#fca5a5;font-size:1rem;padding-top:.8rem;flex-shrink:0}

/* ── Settings controls ───────────────────────────────────────────────────── */
.setting-group{margin-bottom:.85rem}
.setting-group>label{font-weight:600;display:block;margin-bottom:.35rem;color:#1f2937;font-size:.8rem}
select{width:100%;padding:.55rem .75rem;border-radius:10px;border:1px solid #fecaca;background:white;font-size:.84rem;outline:none;transition:border-color .2s}
select:focus{border-color:#dc2626}
.toggle-row{display:flex;align-items:center;gap:10px;margin-bottom:.4rem}
.toggle-row span{flex:1;font-size:.8rem;color:#374151;font-weight:500}
.tog{position:relative;width:34px;height:19px;flex-shrink:0}
.tog input{opacity:0;width:0;height:0}
.tog-sl{position:absolute;inset:0;background:#fecaca;border-radius:20px;cursor:pointer;transition:background .2s}
.tog-sl::before{content:'';position:absolute;width:13px;height:13px;left:3px;top:3px;background:white;border-radius:50%;transition:transform .2s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.tog input:checked+.tog-sl{background:#dc2626}
.tog input:checked+.tog-sl::before{transform:translateX(15px)}

/* ── Size estimate ───────────────────────────────────────────────────────── */
.size-estimate{background:white;border:1px solid #fecaca;border-radius:10px;padding:.7rem .9rem;margin-bottom:.7rem;display:flex;align-items:center;justify-content:space-between;gap:8px}
.se-label{font-size:.75rem;font-weight:600;color:#6b7280}
.se-value{font-size:.88rem;font-weight:800;color:#dc2626}
.se-note{font-size:.65rem;color:#9ca3af}

/* ── Buttons ─────────────────────────────────────────────────────────────── */
.btn-convert{background:#dc2626;width:100%;padding:.85rem;border:none;border-radius:50px;font-size:.95rem;font-weight:700;color:white;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:10px}
.btn-convert:hover:not(:disabled){background:#b91c1c;transform:translateY(-2px)}
.btn-convert:disabled{background:#fca5a5;cursor:not-allowed;transform:none}
.btn-secondary{background:#fef2f2;color:#dc2626;padding:.6rem 1rem;border:1px solid #fecaca;border-radius:50px;font-size:.82rem;font-weight:600;cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:7px;width:100%;justify-content:center;margin-top:.6rem}
.btn-secondary:hover{background:#fee2e2}

/* ── Progress ────────────────────────────────────────────────────────────── */
.progress-wrapper{margin-top:.8rem;background:#fee2e2;border-radius:1rem;padding:1rem;text-align:center}
.progress-bar-track{background:#fecaca;border-radius:20px;height:9px;overflow:hidden;margin:8px 0 4px}
.progress-bar-fill{height:100%;background:linear-gradient(90deg,#dc2626,#ef4444);border-radius:20px;transition:width .35s ease;width:0}
.prog-pct{font-size:.85rem;font-weight:800;color:#dc2626}
.prog-msg{font-size:.76rem;color:#b91c1c;font-weight:500;margin-top:3px}
.prog-steps{display:flex;gap:5px;justify-content:center;margin-top:.6rem;flex-wrap:wrap}
.pstep{font-size:.62rem;font-weight:700;padding:2px 8px;border-radius:20px;background:white;border:1px solid #fecaca;color:#9ca3af;transition:all .25s}
.pstep.done{background:#dcfce7;border-color:#86efac;color:#15803d}
.pstep.active{background:#dc2626;border-color:#dc2626;color:white}

/* ── Toast ───────────────────────────────────────────────────────────────── */
.toast-message{position:fixed;bottom:28px;right:28px;background:#1f2937;color:white;padding:11px 22px;border-radius:60px;z-index:9999;display:flex;align-items:center;gap:9px;font-size:.88rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}

/* ── Empty state ─────────────────────────────────────────────────────────── */
.preview-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:280px;gap:.8rem;color:#9ca3af}
.preview-empty i{font-size:2.5rem;color:#fca5a5}

/* ── Utilities ───────────────────────────────────────────────────────────── */
.hidden{display:none!important}
.divider{height:1px;background:#fee2e2;margin:.6rem 0}

@media(max-width:780px){
  .editor-layout{flex-direction:column}
  .main-content{padding:1rem}
  .header h1{font-size:1.3rem}
  .dpi-presets{grid-template-columns:repeat(3,1fr)}
}
</style>
<div class="card">

  <!-- ── Header ── -->
  <div class="headert">
    <h1><i class="fas fa-tachometer-alt"></i> PDF DPI Changer</h1>
    <p>Re-render every PDF page at a new resolution — reduce file size or boost print quality</p>
   
  </div>

  <div class="main-content">

    <!-- ── Upload ── -->
    <div id="uploadWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-tachometer-alt" style="font-size:30px;color:#dc2626"></i></div>
        </div>
        <h3 style="font-size:1.15rem;color:#1f2937;margin-bottom:.4rem">Drop your PDF here to change DPI</h3>
        <p style="color:#6b7280;font-size:.88rem">Choose a target DPI — lower for smaller files, higher for better print quality</p>
        <button id="selectBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Choose PDF File</button>
        <div class="badges-container">
          <div class="badge-item"><i class="fas fa-lock"></i> 100% Private</div>
          <div class="badge-item"><i class="fas fa-bolt"></i> No Upload</div>
          <div class="badge-item"><i class="fas fa-gem"></i> Free</div>
        </div>
        <input type="file" id="fileInput" accept=".pdf" style="display:none">
      </div>
    </div>

    <!-- ── Editor ── -->
    <div id="editorPanel" class="hidden">

      <!-- Stats -->
      <div class="stats-bar">
        <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="statFile">-</span></span>
        <span class="stats-item"><i class="fas fa-copy"></i> <span id="statPages">0</span> pages</span>
        <span class="stats-item"><i class="fas fa-database"></i> <span id="statSize">-</span></span>
        <span class="stats-item"><i class="fas fa-ruler-combined"></i> <span id="statDims">-</span></span>
      </div>

      <div class="editor-layout">

        <!-- ── Preview ── -->
        <div class="preview-section">
          <div class="toolbar">
            <button class="nav-btn" id="prevBtn"><i class="fas fa-chevron-left"></i> Prev</button>
            <span class="page-info">Page <span id="curPageNum">1</span> of <span id="totalPagesEl">1</span></span>
            <button class="nav-btn" id="nextBtn">Next <i class="fas fa-chevron-right"></i></button>
            <div class="sep"></div>
            <span style="font-size:.78rem;color:#9ca3af;font-weight:500;display:flex;align-items:center;gap:5px">
              <i class="fas fa-eye" style="color:#dc2626"></i> Live Preview at selected DPI
            </span>
          </div>

          <div class="preview-shell" id="previewShell">
            <div class="canvas-wrap" id="canvasWrap">
              <canvas id="pageCanvas"></canvas>
            </div>
          </div>

          <!-- Thumb strip -->
          <div class="thumb-strip" id="thumbStrip"></div>
        </div>

        <!-- ── Settings ── -->
        <div class="settings-section">
          <div class="section-title"><i class="fas fa-sliders-h"></i> DPI Settings</div>

          <!-- DPI Meter -->
          <div class="dpi-meter">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
              <span class="dpi-quality-badge" id="qualityBadge" style="background:#fee2e2;color:#dc2626">
                <i class="fas fa-circle" style="font-size:.45rem"></i> <span id="qualityLabel">High Quality</span>
              </span>
              <span style="font-size:.78rem;font-weight:800;color:#dc2626"><span id="dpiDisplay">150</span> DPI</span>
            </div>
            <div class="dpi-meter-track">
              <div class="dpi-meter-fill" id="dpiMeterFill"></div>
            </div>
            <div class="dpi-meter-labels">
              <span>72</span><span>96</span><span>150</span><span>200</span><span>300</span><span>600</span>
            </div>
          </div>

          <!-- DPI Presets -->
          <div style="font-size:.72rem;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:.05em;margin-bottom:.45rem">DPI Presets</div>
          <div class="dpi-presets" id="dpiPresets">
            <div class="dpi-preset" data-dpi="72">
              <div class="dp-val">72</div>
              <div class="dp-label">Screen Low</div>
              <div class="dp-use">Web / Email</div>
            </div>
            <div class="dpi-preset" data-dpi="96">
              <div class="dp-val">96</div>
              <div class="dp-label">Screen</div>
              <div class="dp-use">Web display</div>
            </div>
            <div class="dpi-preset active" data-dpi="150">
              <div class="dp-val">150</div>
              <div class="dp-label">Balanced</div>
              <div class="dp-use">Good quality</div>
            </div>
            <div class="dpi-preset" data-dpi="200">
              <div class="dp-val">200</div>
              <div class="dp-label">Print</div>
              <div class="dp-use">Home printer</div>
            </div>
            <div class="dpi-preset" data-dpi="300">
              <div class="dp-val">300</div>
              <div class="dp-label">HQ Print</div>
              <div class="dp-use">Professional</div>
            </div>
            <div class="dpi-preset" data-dpi="600">
              <div class="dp-val">600</div>
              <div class="dp-label">Ultra</div>
              <div class="dp-use">Press-ready</div>
            </div>
          </div>

          <!-- Custom DPI -->
          <div style="font-size:.72rem;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:.05em;margin-bottom:.4rem">Custom DPI</div>
          <div class="custom-dpi-row">
            <input type="number" id="customDpi" min="36" max="1200" value="150" step="1">
            <span class="dpi-unit">DPI</span>
            <button class="nav-btn" id="applyCustomDpi" style="padding:6px 12px;font-size:.78rem">Apply</button>
          </div>

          <!-- Before / After comparison -->
          <div class="compare-row">
            <div class="compare-box">
              <div class="compare-label">Source DPI</div>
              <div class="compare-value" id="srcDpiVal">—</div>
              <div class="compare-sub" id="srcDimVal">—</div>
            </div>
            <div class="compare-arrow"><i class="fas fa-arrow-right"></i></div>
            <div class="compare-box">
              <div class="compare-label">Output DPI</div>
              <div class="compare-value" id="outDpiVal">150</div>
              <div class="compare-sub" id="outDimVal">—</div>
            </div>
          </div>

          <!-- Estimated size -->
          <div class="size-estimate">
            <div>
              <div class="se-label">Estimated output size</div>
              <div class="se-note" id="sizeNote">Based on selected DPI &amp; quality</div>
            </div>
            <div class="se-value" id="estSize">—</div>
          </div>

          <div class="divider"></div>

          <!-- Output options -->
          <div class="setting-group">
            <label><i class="fas fa-compress-arrows-alt"></i> JPEG Quality</label>
            <select id="jpegQuality">
              <option value="0.98">Maximum (98%) — largest file</option>
              <option value="0.92" selected>High (92%) — recommended</option>
              <option value="0.85">Good (85%) — balanced</option>
              <option value="0.75">Standard (75%) — smaller file</option>
              <option value="0.60">Low (60%) — smallest file</option>
            </select>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-file-alt"></i> Page Size</label>
            <select id="pageSizeMode">
              <option value="original" selected>Keep original page dimensions</option>
              <option value="a4">Force A4 (210×297 mm)</option>
              <option value="letter">Force Letter (8.5×11 in)</option>
            </select>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-toggle-on"></i> Options</label>
            <div class="toggle-row">
              <span>White background fill</span>
              <label class="tog"><input type="checkbox" id="optWhiteBg" checked><span class="tog-sl"></span></label>
            </div>
            <div class="toggle-row">
              <span>Grayscale output</span>
              <label class="tog"><input type="checkbox" id="optGrayscale"><span class="tog-sl"></span></label>
            </div>
          </div>

          <div class="divider"></div>

          <button id="exportBtn" class="btn-convert" disabled>
            <i class="fas fa-download"></i> Export Changed DPI PDF
          </button>

          <!-- Progress -->
          <div id="progressArea" class="progress-wrapper hidden">
            <div class="progress-bar-track">
              <div class="progress-bar-fill" id="progFill"></div>
            </div>
            <div class="prog-pct" id="progPct">0%</div>
            <div class="prog-msg" id="progMsg">Starting…</div>
            <div class="prog-steps">
              <span class="pstep" id="ps1">Load Pages</span>
              <span class="pstep" id="ps2">Render</span>
              <span class="pstep" id="ps3">Build PDF</span>
              <span class="pstep" id="ps4">Package</span>
              <span class="pstep" id="ps5">Download</span>
            </div>
          </div>

          <button id="startOverBtn" class="btn-secondary hidden">
            <i class="fas fa-redo"></i> Change Another PDF
          </button>
        </div>

      </div>
    </div>
  </div>
</div>
   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/120.js');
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
$tool_slug = 'change-pdf-dpi';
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