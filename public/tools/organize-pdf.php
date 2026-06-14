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
/* ── Reset & Base ─────────────────────────────────────────────────────────── */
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
.stats-bar{background:#fee2e2;padding:10px 15px;border-radius:10px;margin-bottom:.8rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
.stats-item{font-size:.82rem;color:#b91c1c;font-weight:500;display:flex;align-items:center;gap:5px}

/* ── File Pills ──────────────────────────────────────────────────────────── */
.file-pills{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:1rem;min-height:0}
.file-pill{display:inline-flex;align-items:center;gap:6px;border-radius:20px;padding:4px 12px;font-size:.72rem;font-weight:700;color:white}
.file-pill .pill-dot{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.6);flex-shrink:0}

/* ── Editor Layout ───────────────────────────────────────────────────────── */
.editor-layout{display:flex;gap:1.5rem;flex-wrap:wrap;margin-top:1rem}
.pages-section{flex:2;min-width:300px;display:flex;flex-direction:column;gap:0}
.settings-section{flex:1;min-width:260px;background:#fef2f2;border-radius:1.5rem;padding:1.5rem;height:fit-content;position:sticky;top:1rem}
.section-title{font-weight:700;font-size:1.15rem;color:#dc2626;margin-bottom:1rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}

/* ── Toolbar ─────────────────────────────────────────────────────────────── */
.toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:1rem}
.nav-btn{background:#fef2f2;border:1px solid #fecaca;color:#dc2626;padding:6px 14px;border-radius:30px;font-size:.82rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:6px}
.nav-btn:hover{background:#fee2e2}
.nav-btn:disabled{opacity:.4;cursor:not-allowed}
.nav-btn.danger{background:#fff1f2;border-color:#fca5a5;color:#b91c1c}
.nav-btn.danger:hover{background:#fee2e2}
.sep{width:1px;height:24px;background:#fecaca;flex-shrink:0}

/* ── Page Grid ───────────────────────────────────────────────────────────── */
.pages-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:14px;padding:4px}

/* ── Page Card ───────────────────────────────────────────────────────────── */
.page-card{background:#f9fafb;border:2px solid #e5e7eb;border-radius:1rem;overflow:hidden;cursor:grab;transition:border-color .18s,box-shadow .18s,opacity .18s,transform .15s;user-select:none;position:relative;display:flex;flex-direction:column}
.page-card:hover{border-color:#f87171;box-shadow:0 4px 14px rgba(220,38,38,.12)}
.page-card.selected{border-color:#dc2626;box-shadow:0 0 0 3px rgba(220,38,38,.2)}
.page-card.dragging-source{opacity:.3;transform:scale(.94);cursor:grabbing}
.page-card.drop-before{border-color:#dc2626!important;box-shadow:-5px 0 0 0 #dc2626,0 0 0 2px #dc2626!important;background:#fff5f5!important}

/* Thumbnail */
.page-thumb{width:100%;aspect-ratio:210/297;background:#e5e7eb;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative}
.page-thumb img{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none}
.thumb-loading{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#e5e7eb}

/* Footer */
.page-footer{padding:5px 7px;display:flex;align-items:center;justify-content:space-between;background:white;border-top:1px solid #f3f4f6;gap:4px}
.page-num{font-size:.7rem;font-weight:700;color:#6b7280;white-space:nowrap}
.page-src-tag{font-size:.6rem;color:white;font-weight:700;padding:2px 6px;border-radius:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:65px}

/* Selection checkbox */
.page-check{position:absolute;top:6px;left:6px;width:20px;height:20px;background:white;border:2px solid #d1d5db;border-radius:5px;display:flex;align-items:center;justify-content:center;transition:all .2s;z-index:5;pointer-events:none}
.page-card.selected .page-check{background:#dc2626;border-color:#dc2626;color:white}
.page-check i{font-size:.6rem;opacity:0;transition:opacity .15s}
.page-card.selected .page-check i{opacity:1}

/* Rotate badge */
.rotate-badge{position:absolute;top:6px;right:6px;background:rgba(220,38,38,.9);color:white;font-size:.6rem;font-weight:700;padding:2px 5px;border-radius:5px;z-index:5}

/* ── Add More Zone ───────────────────────────────────────────────────────── */
.add-more-zone{margin-top:1.2rem;background:#fef2f2;border:2px dashed #fca5a5;border-radius:1.2rem;padding:1.3rem 1.5rem;cursor:pointer;transition:all .25s;display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.add-more-zone:hover,.add-more-zone.drag-over{background:#fee2e2;border-color:#dc2626}
.add-more-icon{width:44px;height:44px;background:#fee2e2;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.add-more-icon i{color:#dc2626;font-size:1.1rem}
.add-more-text{flex:1}
.add-more-text strong{font-size:.9rem;color:#dc2626;display:block;margin-bottom:2px}
.add-more-text span{font-size:.75rem;color:#9ca3af}
.add-more-btn{background:#dc2626;border:none;padding:.55rem 1.3rem;border-radius:30px;font-size:.82rem;font-weight:600;color:white;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:7px;white-space:nowrap;flex-shrink:0}
.add-more-btn:hover{background:#b91c1c;transform:translateY(-1px)}

/* ── Settings ────────────────────────────────────────────────────────────── */
.setting-group{margin-bottom:1rem}
.setting-group label{font-weight:600;display:block;margin-bottom:.4rem;color:#1f2937;font-size:.82rem}
select{width:100%;padding:.6rem .8rem;border-radius:10px;border:1px solid #fecaca;background:white;font-size:.88rem}
.action-btn{display:flex;align-items:center;gap:10px;width:100%;padding:.7rem 1rem;border-radius:12px;border:1px solid #fecaca;background:white;font-size:.84rem;font-weight:600;color:#374151;cursor:pointer;transition:all .2s;margin-bottom:.55rem}
.action-btn:hover{background:#fee2e2;border-color:#f87171;color:#dc2626}
.action-btn i{color:#dc2626;width:16px;text-align:center}
.action-btn .action-label{flex:1;text-align:left}
.action-btn .action-hint{font-size:.72rem;color:#9ca3af;font-weight:400}
.btn-convert{background:#dc2626;width:100%;padding:.9rem;border:none;border-radius:50px;font-size:1rem;font-weight:bold;color:white;margin-top:.5rem;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:10px}
.btn-convert:hover:not(:disabled){background:#b91c1c;transform:translateY(-2px)}
.btn-convert:disabled{background:#fca5a5;cursor:not-allowed;transform:none}
.btn-secondary{background:#fef2f2;color:#dc2626;padding:.6rem 1.1rem;border:1px solid #fecaca;border-radius:50px;font-size:.83rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:7px;width:100%;justify-content:center;margin-top:.7rem}
.btn-secondary:hover{background:#fee2e2}
.sel-bar{background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:8px 12px;font-size:.8rem;color:#b91c1c;font-weight:600;display:flex;align-items:center;gap:8px;margin-bottom:1rem}

/* ── Progress ────────────────────────────────────────────────────────────── */
.progress-wrapper{margin-top:1rem;background:#fee2e2;border-radius:1rem;padding:1rem;text-align:center}
.progress-circle{width:56px;height:56px;position:relative;margin:12px auto}
.progress-circle svg{transform:rotate(-90deg)}
.progress-circle circle{fill:none;stroke-width:4}
.progress-circle .bg{stroke:#fecaca}
.progress-circle .fill{stroke:#dc2626;stroke-dasharray:163.36;stroke-dashoffset:163.36;transition:stroke-dashoffset .3s ease}
.progress-text-circle{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:.75rem;font-weight:bold;color:#dc2626}
.progress-text{margin-top:8px;font-weight:600;color:#b91c1c;font-size:.82rem;text-align:center}

/* ── Toast ───────────────────────────────────────────────────────────────── */
.toast-message{position:fixed;bottom:30px;right:30px;background:#1f2937;color:white;padding:12px 24px;border-radius:60px;z-index:9999;display:flex;align-items:center;gap:10px;font-size:.9rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(100px)}to{opacity:1;transform:translateX(0)}}

/* ── Empty State ─────────────────────────────────────────────────────────── */
.empty-state{text-align:center;padding:3rem 1rem;color:#9ca3af;grid-column:1/-1}
.empty-state i{font-size:2.5rem;color:#fca5a5;display:block;margin-bottom:.8rem}

/* ── Utilities ───────────────────────────────────────────────────────────── */
.hidden{display:none!important}
.divider{height:1px;background:#fee2e2;margin:.7rem 0}

/* ── Responsive ──────────────────────────────────────────────────────────── */
@media(max-width:720px){
  .editor-layout{flex-direction:column}
  .main-content{padding:1rem}
  .header h1{font-size:1.3rem}
  .pages-grid{grid-template-columns:repeat(auto-fill,minmax(110px,1fr))}
  .add-more-zone{flex-direction:column;text-align:center}
  .add-more-text{text-align:center}
}
</style>

<div class="card">

  <!-- ── Header ── -->
  <div class="headert">
    <h1><i class="fas fa-layer-group"></i> PDF Organize Online</h1>
    <p>Reorder • Rotate • Delete • Merge multiple PDFs — export one clean file</p>
   
  </div>

  <div class="main-content">

    <!-- ── Upload Area ── -->
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-layer-group" style="font-size:30px;color:#dc2626"></i></div>
        </div>
        <h3 style="font-size:1.2rem;color:#1f2937;margin-bottom:.4rem">Drop your PDF files here to organize</h3>
        <p style="color:#6b7280;font-size:.9rem">Upload one or more PDFs — reorder, rotate, merge, then download</p>
        <button id="selectFilesBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Choose PDF Files</button>
        <div class="badges-container">
          <div class="badge-item"><i class="fas fa-lock"></i> 100% Private</div>
          <div class="badge-item"><i class="fas fa-bolt"></i> Instant</div>
          <div class="badge-item"><i class="fas fa-gem"></i> Free</div>
        </div>
        <input type="file" id="fileInput" accept=".pdf" multiple style="display:none">
      </div>
    </div>

    <!-- ── Editor Panel ── -->
    <div id="editorPanel" class="hidden">

      <!-- Stats Bar -->
      <div class="stats-bar">
        <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileCountDisplay">0</span> file(s) loaded</span>
        <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages total</span>
        <span class="stats-item"><i class="fas fa-check-square"></i> <span id="selCountDisplay">0</span> selected</span>
        <span class="stats-item"><i class="fas fa-exchange-alt"></i> <span id="moveCountDisplay">0</span> moves</span>
      </div>

      <!-- File color pills -->
      <div class="file-pills" id="filePills"></div>

      <div class="editor-layout">

        <!-- ── Pages Section ── -->
        <div class="pages-section">

          <!-- Toolbar -->
          <div class="toolbar">
            <button class="nav-btn" id="selectAllBtn"><i class="fas fa-check-double"></i> Select All</button>
            <button class="nav-btn" id="deselectAllBtn"><i class="fas fa-times"></i> Deselect</button>
            <div class="sep"></div>
            <button class="nav-btn" id="rotateSelCWBtn" title="Rotate 90° CW"><i class="fas fa-redo"></i> CW</button>
            <button class="nav-btn" id="rotateSelCCWBtn" title="Rotate 90° CCW"><i class="fas fa-undo"></i> CCW</button>
            <button class="nav-btn" id="rotate180SelBtn" title="Rotate 180°"><i class="fas fa-sync-alt"></i> 180°</button>
            <div class="sep"></div>
            <button class="nav-btn danger" id="deleteSelBtn"><i class="fas fa-trash-alt"></i> Delete</button>
          </div>

          <!-- Page thumbnails grid -->
          <div class="pages-grid" id="pagesGrid"></div>

          <!-- ── Add More PDFs ── -->
          <div class="add-more-zone" id="addMoreZone">
            <div class="add-more-icon"><i class="fas fa-plus"></i></div>
            <div class="add-more-text">
              <strong>Add More PDF Files</strong>
              <span>Drop files here or click Browse — pages append to the end</span>
            </div>
            <button class="add-more-btn" id="addMoreBtn"><i class="fas fa-folder-open"></i> Browse Files</button>
            <input type="file" id="addMoreInput" accept=".pdf" multiple style="display:none">
          </div>

        </div>

        <!-- ── Settings Sidebar ── -->
        <div class="settings-section">
          <div class="section-title"><i class="fas fa-sliders-h"></i> Organize Tools</div>

          <div class="sel-bar">
            <i class="fas fa-mouse-pointer"></i>
            <span id="selBarText">Click pages to select • Drag to reorder</span>
          </div>

          <!-- Reorder -->
          <div class="setting-group">
            <label><i class="fas fa-arrows-alt-v"></i> Reorder Selected</label>
            <button class="action-btn" id="moveToStartBtn">
              <i class="fas fa-angle-double-left"></i>
              <span class="action-label">Move to Start</span>
              <span class="action-hint">First positions</span>
            </button>
            <button class="action-btn" id="moveToEndBtn">
              <i class="fas fa-angle-double-right"></i>
              <span class="action-label">Move to End</span>
              <span class="action-hint">Last positions</span>
            </button>
            <button class="action-btn" id="reverseSelBtn">
              <i class="fas fa-exchange-alt"></i>
              <span class="action-label">Reverse Selected</span>
              <span class="action-hint">Flip order</span>
            </button>
            <button class="action-btn" id="reverseAllBtn">
              <i class="fas fa-sort-amount-up-alt"></i>
              <span class="action-label">Reverse All Pages</span>
              <span class="action-hint">Last → First</span>
            </button>
          </div>

          <div class="divider"></div>

          <!-- Rotate All -->
          <div class="setting-group">
            <label><i class="fas fa-sync-alt"></i> Rotate All Pages</label>
            <button class="action-btn" id="rotateAllCWBtn">
              <i class="fas fa-redo"></i>
              <span class="action-label">Rotate All 90° CW</span>
            </button>
            <button class="action-btn" id="rotateAllCCWBtn">
              <i class="fas fa-undo"></i>
              <span class="action-label">Rotate All 90° CCW</span>
            </button>
            <button class="action-btn" id="rotateAll180Btn">
              <i class="fas fa-sync-alt"></i>
              <span class="action-label">Rotate All 180°</span>
            </button>
          </div>

          <div class="divider"></div>

          <!-- Delete -->
          <div class="setting-group">
            <label><i class="fas fa-trash-alt"></i> Delete Pages</label>
            <button class="action-btn" id="deleteSelBtn2">
              <i class="fas fa-trash"></i>
              <span class="action-label">Delete Selected</span>
              <span class="action-hint">Remove chosen pages</span>
            </button>
            <button class="action-btn" id="keepSelBtn">
              <i class="fas fa-filter"></i>
              <span class="action-label">Keep Only Selected</span>
              <span class="action-hint">Delete others</span>
            </button>
          </div>

          <div class="divider"></div>

          <!-- Output -->
          <div class="setting-group">
            <label><i class="fas fa-expand"></i> Render Scale</label>
            <select id="scaleSelect">
              <option value="1.5">Standard (1.5×)</option>
              <option value="2" selected>High (2×)</option>
              <option value="3">Ultra (3×)</option>
            </select>
          </div>
          <div class="setting-group">
            <label><i class="fas fa-compress-arrows-alt"></i> Output Quality</label>
            <select id="qualitySelect">
              <option value="0.95" selected>Best (95%)</option>
              <option value="0.85">High (85%)</option>
              <option value="0.75">Standard (75%)</option>
            </select>
          </div>

          <button id="exportBtn" class="btn-convert">
            <i class="fas fa-download"></i> Export Organized PDF
          </button>

          <div id="progressArea" class="progress-wrapper hidden">
            <div class="progress-circle">
              <svg width="56" height="56">
                <circle class="bg" cx="28" cy="28" r="24"/>
                <circle class="fill" cx="28" cy="28" r="24"/>
              </svg>
              <div id="progressPercent" class="progress-text-circle">0%</div>
            </div>
            <div id="progressMsg" class="progress-text">Processing…</div>
          </div>

          <button id="startOverBtn" class="btn-secondary hidden">
            <i class="fas fa-redo"></i> Start Over
          </button>
        </div>

      </div>
    </div>

  </div>
</div>

<!-- ── Libraries ── -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>

   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/99.js');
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
$tool_slug = 'organize-pdf';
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