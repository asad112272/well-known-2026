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
.canvas-section{flex:2;min-width:300px}
.sidebar{display:flex;flex-direction:column;gap:1rem;flex:1;min-width:280px}
.panel{background:#fef2f2;border-radius:1.5rem;padding:1.4rem}
.section-title{font-weight:700;font-size:1.05rem;color:#dc2626;margin-bottom:.9rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}

/* ── Page Navigation ─────────────────────────────────────────────────────── */
.toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:1rem}
.nav-btn{background:#fef2f2;border:1px solid #fecaca;color:#dc2626;padding:6px 14px;border-radius:30px;font-size:.82rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.nav-btn:hover:not(:disabled){background:#fee2e2}
.nav-btn:disabled{opacity:.4;cursor:not-allowed}
.nav-btn.danger{background:#fff1f2;border-color:#fca5a5;color:#b91c1c}
.nav-btn.danger:hover{background:#fee2e2}
.page-info{font-size:.85rem;color:#6b7280;font-weight:500;padding:0 4px}
.sep{width:1px;height:24px;background:#fecaca;flex-shrink:0}

/* ── Canvas Wrapper ──────────────────────────────────────────────────────── */
.canvas-outer{background:#d1d5db;border-radius:1rem;padding:1rem;display:flex;align-items:center;justify-content:center;min-height:300px;position:relative}
.canvas-wrap{position:relative;display:inline-block;cursor:crosshair;user-select:none;border-radius:.4rem;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.15)}
.canvas-wrap canvas{display:block;max-width:100%}

/* ── Stamp Overlay ───────────────────────────────────────────────────────── */
#stampOverlay{position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none}
.stamp-el{position:absolute;pointer-events:all;cursor:move;user-select:none;display:flex;align-items:center;justify-content:center}
.stamp-el.selected .stamp-border-box{outline:2px dashed rgba(220,38,38,.7);outline-offset:3px}
.stamp-border-box{width:100%;height:100%;display:flex;align-items:center;justify-content:center}
.stamp-del{position:absolute;top:-10px;right:-10px;width:22px;height:22px;background:#dc2626;border:2px solid white;border-radius:50%;display:none;align-items:center;justify-content:center;cursor:pointer;z-index:20;font-size:.55rem;color:white;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.stamp-el:hover .stamp-del,.stamp-el.selected .stamp-del{display:flex}
.stamp-resize{position:absolute;bottom:-7px;right:-7px;width:16px;height:16px;background:#dc2626;border:2px solid white;border-radius:3px;cursor:se-resize;z-index:20}

/* ── Stamp Preview Canvas ────────────────────────────────────────────────── */
.stamp-preview-wrap{background:white;border:1.5px solid #fecaca;border-radius:12px;padding:.8rem;display:flex;align-items:center;justify-content:center;min-height:190px;margin-bottom:.8rem}
#stampPreviewCanvas{max-width:100%;display:block;height:170px;}

/* ── Preset stamp chips ──────────────────────────────────────────────────── */
.preset-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:.8rem}
.preset-chip{padding:.45rem .3rem;border-radius:8px;border:2px solid #fecaca;background:white;font-size:.7rem;font-weight:700;color:#374151;cursor:pointer;transition:all .2s;text-align:center;line-height:1.3}
.preset-chip:hover{border-color:#f87171;background:#fef2f2;color:#dc2626}
.preset-chip.active{border-color:#dc2626;background:#fef2f2;color:#dc2626}

/* ── Style selector tabs ─────────────────────────────────────────────────── */
.style-tabs{display:flex;gap:0;border-radius:10px;overflow:hidden;border:1px solid #fecaca;margin-bottom:.8rem}
.style-tab{flex:1;padding:.5rem .3rem;background:white;border:none;font-size:.75rem;font-weight:700;color:#9ca3af;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:5px}
.style-tab:not(:last-child){border-right:1px solid #fecaca}
.style-tab.active{background:#dc2626;color:white}
.style-tab:hover:not(.active){background:#fef2f2;color:#dc2626}

/* ── Settings Controls ───────────────────────────────────────────────────── */
.setting-group{margin-bottom:.8rem}
.setting-group>label{font-weight:600;display:block;margin-bottom:.35rem;color:#1f2937;font-size:.8rem}
select,input[type=text],input[type=number]{width:100%;padding:.55rem .75rem;border-radius:10px;border:1px solid #fecaca;background:white;font-size:.84rem;outline:none;transition:border-color .2s}
select:focus,input:focus{border-color:#dc2626}
input[type=range]{width:100%;accent-color:#dc2626;cursor:pointer}

.color-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.csw{width:24px;height:24px;border-radius:6px;cursor:pointer;border:3px solid transparent;transition:all .15s;flex-shrink:0}
.csw.active{border-color:#dc2626;transform:scale(1.18)}
.csw.white-swatch{border:3px solid #e5e7eb}
.csw.white-swatch.active{border-color:#dc2626}

.grid-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.inp-grp{display:flex;flex-direction:column;gap:3px}
.inp-grp label{font-size:.72rem;color:#6b7280;font-weight:600}
.inp-grp input{padding:.5rem .7rem;font-size:.82rem}

.toggle-row{display:flex;align-items:center;gap:10px;margin-bottom:.4rem}
.toggle-row span{flex:1;font-size:.8rem;color:#374151;font-weight:500}
.tog{position:relative;width:34px;height:19px;flex-shrink:0}
.tog input{opacity:0;width:0;height:0}
.tog-sl{position:absolute;inset:0;background:#fecaca;border-radius:20px;cursor:pointer;transition:background .2s}
.tog-sl::before{content:'';position:absolute;width:13px;height:13px;left:3px;top:3px;background:white;border-radius:50%;transition:transform .2s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.tog input:checked+.tog-sl{background:#dc2626}
.tog input:checked+.tog-sl::before{transform:translateX(15px)}

/* Slider with label */
.slider-row{display:flex;align-items:center;gap:8px}
.slider-row input[type=range]{flex:1}
.slider-val{font-size:.75rem;font-weight:700;color:#dc2626;min-width:32px;text-align:right}

/* ── Apply scope ─────────────────────────────────────────────────────────── */
.scope-btns{display:flex;gap:6px;flex-wrap:wrap}
.scope-btn{flex:1;padding:.5rem .4rem;border-radius:10px;border:2px solid #fecaca;background:white;font-size:.74rem;font-weight:700;color:#374151;cursor:pointer;transition:all .2s;text-align:center;white-space:nowrap}
.scope-btn:hover{border-color:#f87171;background:#fef2f2;color:#dc2626}
.scope-btn.active{border-color:#dc2626;background:#fef2f2;color:#dc2626}

/* ── Action buttons ──────────────────────────────────────────────────────── */
.action-btn{display:flex;align-items:center;gap:9px;width:100%;padding:.65rem 1rem;border-radius:12px;border:1px solid #fecaca;background:white;font-size:.83rem;font-weight:600;color:#374151;cursor:pointer;transition:all .2s;margin-bottom:.5rem}
.action-btn:hover{background:#fee2e2;border-color:#f87171;color:#dc2626}
.action-btn i{color:#dc2626;width:16px;text-align:center}
.action-btn .al{flex:1;text-align:left}
.action-btn .ah{font-size:.7rem;color:#9ca3af;font-weight:400}

.btn-convert{background:#dc2626;width:100%;padding:.85rem;border:none;border-radius:50px;font-size:.95rem;font-weight:700;color:white;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:10px}
.btn-convert:hover:not(:disabled){background:#b91c1c;transform:translateY(-2px)}
.btn-convert:disabled{background:#fca5a5;cursor:not-allowed;transform:none}
.btn-secondary{background:#fef2f2;color:#dc2626;padding:.6rem 1rem;border:1px solid #fecaca;border-radius:50px;font-size:.82rem;font-weight:600;cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:7px;width:100%;justify-content:center;margin-top:.6rem}
.btn-secondary:hover{background:#fee2e2}

/* ── Progress ────────────────────────────────────────────────────────────── */
.progress-wrapper{margin-top:.8rem;background:#fee2e2;border-radius:1rem;padding:.9rem;text-align:center}
.progress-circle{width:52px;height:52px;position:relative;margin:8px auto}
.progress-circle svg{transform:rotate(-90deg)}
.progress-circle circle{fill:none;stroke-width:4}
.progress-circle .bg{stroke:#fecaca}
.progress-circle .fill{stroke:#dc2626;stroke-dasharray:138.2;stroke-dashoffset:138.2;transition:stroke-dashoffset .3s ease}
.pct-txt{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:.7rem;font-weight:700;color:#dc2626}
.progress-text{margin-top:5px;font-weight:600;color:#b91c1c;font-size:.78rem}

/* ── Toast ───────────────────────────────────────────────────────────────── */
.toast-message{position:fixed;bottom:28px;right:28px;background:#1f2937;color:white;padding:11px 22px;border-radius:60px;z-index:9999;display:flex;align-items:center;gap:9px;font-size:.88rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}

/* ── Placed stamps counter ───────────────────────────────────────────────── */
.placed-badge{display:inline-flex;align-items:center;gap:5px;background:#fee2e2;border:1px solid #fecaca;border-radius:20px;padding:3px 10px;font-size:.72rem;font-weight:700;color:#dc2626;margin-bottom:.6rem}

/* ── Placed list ─────────────────────────────────────────────────────────── */
.placed-list{display:flex;flex-direction:column;gap:4px;max-height:130px;overflow-y:auto}
.placed-list::-webkit-scrollbar{width:3px}
.placed-list::-webkit-scrollbar-thumb{background:#fecaca;border-radius:3px}
.placed-item{background:white;border:1px solid #fecaca;border-radius:8px;padding:5px 9px;display:flex;align-items:center;gap:7px;font-size:.74rem;cursor:pointer;transition:all .15s}
.placed-item:hover{border-color:#f87171;background:#fef2f2}
.placed-item .pi-icon{color:#dc2626;font-size:.8rem;flex-shrink:0}
.placed-item .pi-info{flex:1;color:#374151;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.placed-item .pi-pg{color:#9ca3af;font-size:.65rem;flex-shrink:0}
.placed-item .pi-del{background:none;border:none;color:#fca5a5;cursor:pointer;padding:1px 3px;border-radius:4px;font-size:.7rem}
.placed-item .pi-del:hover{color:#dc2626}

/* ── Utilities ───────────────────────────────────────────────────────────── */
.hidden{display:none!important}
.divider{height:1px;background:#fee2e2;margin:.6rem 0}
@media(max-width:900px){.editor-layout{flex-direction:column}.main-content{padding:1rem}.header h1{font-size:1.3rem}.sidebar{flex-direction:row;flex-wrap:wrap}.sidebar .panel{flex:1;min-width:240px}}
</style>

<div class="card">

  <!-- ── Header ── -->
  <div class="headert">
    <h1><i class="fas fa-stamp"></i> Add Stamp to PDF</h1>
    <p>Design a custom stamp, place it anywhere on any page — export a permanent stamped PDF</p>
    
  </div>

  <div class="main-content">

    <!-- ── Upload ── -->
    <div id="uploadWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-stamp" style="font-size:30px;color:#dc2626"></i></div>
        </div>
        <h3 style="font-size:1.15rem;color:#1f2937;margin-bottom:.4rem">Drop your PDF here to add a stamp</h3>
        <p style="color:#6b7280;font-size:.88rem">Design your stamp, click to place it, then export the stamped PDF</p>
        <button id="selectBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Choose PDF File</button>
        <div class="badges-container">
          <div class="badge-item"><i class="fas fa-lock"></i> 100% Private</div>
          <div class="badge-item"><i class="fas fa-bolt"></i> Instant</div>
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
        <span class="stats-item"><i class="fas fa-stamp"></i> <span id="statStamps">0</span> stamps placed</span>
        <span class="stats-item"><i class="fas fa-file-alt"></i> <span id="statPagesStamped">0</span> pages stamped</span>
      </div>

      <div class="editor-layout">

        <!-- ── Canvas ── -->
        <div class="canvas-section">
          <div class="toolbar">
            <button class="nav-btn" id="prevBtn"><i class="fas fa-chevron-left"></i> Prev</button>
            <span class="page-info">Page <span id="curPageNum">1</span> of <span id="totalPagesEl">1</span></span>
            <button class="nav-btn" id="nextBtn">Next <i class="fas fa-chevron-right"></i></button>
            <div class="sep"></div>
            <button class="nav-btn" id="placeBtn"><i class="fas fa-plus-circle"></i> Place Stamp</button>
            <div class="sep"></div>
            <button class="nav-btn danger" id="clearPageBtn"><i class="fas fa-trash-alt"></i> Clear Page</button>
          </div>

          <div style="font-size:.75rem;color:#9ca3af;margin-bottom:.6rem;display:flex;align-items:center;gap:6px">
            <i class="fas fa-info-circle" style="color:#fca5a5"></i>
            <span id="canvasHint">Click "Place Stamp" or click directly on the page to drop your stamp</span>
          </div>

          <div class="canvas-outer" id="canvasOuter">
            <div class="canvas-wrap" id="canvasWrap">
              <canvas id="pageCanvas"></canvas>
              <div id="stampOverlay"></div>
            </div>
          </div>
        </div>

        <!-- ── Sidebar ── -->
        <div class="sidebar">

          <!-- ── Stamp Designer ── -->
          <div class="panel">
            <div class="section-title"><i class="fas fa-paint-brush"></i> Stamp Designer</div>

            <!-- Live stamp preview -->
            <div class="stamp-preview-wrap">
              <canvas id="stampPreviewCanvas" width="300" height="90"></canvas>
            </div>

            <!-- Quick presets -->
            <div style="font-size:.72rem;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:.05em;margin-bottom:.4rem">Quick Presets</div>
            <div class="preset-grid" id="presetGrid">
              <div class="preset-chip active" data-preset="approved">✅ Approved</div>
              <div class="preset-chip" data-preset="rejected">❌ Rejected</div>
              <div class="preset-chip" data-preset="confidential">🔒 Confidential</div>
              <div class="preset-chip" data-preset="draft">📝 Draft</div>
              <div class="preset-chip" data-preset="final">✓ Final</div>
              <div class="preset-chip" data-preset="urgent">⚡ Urgent</div>
              <div class="preset-chip" data-preset="reviewed">👁 Reviewed</div>
              <div class="preset-chip" data-preset="void">⊘ Void</div>
              <div class="preset-chip" data-preset="custom">✏️ Custom</div>
            </div>

            <!-- Stamp text -->
            <div class="setting-group">
              <label><i class="fas fa-font"></i> Stamp Text</label>
              <input type="text" id="stampText" value="APPROVED" maxlength="40" placeholder="Enter stamp text…">
            </div>

            <!-- Sub-text -->
            <div class="setting-group">
              <label><i class="fas fa-text-width"></i> Sub-text (optional)</label>
              <input type="text" id="stampSubText" placeholder="e.g. date, name, reference…" maxlength="50">
            </div>

            <!-- Style -->
            <div class="setting-group">
              <label><i class="fas fa-shapes"></i> Stamp Style</label>
              <div class="style-tabs" id="styleTabs">
                <button class="style-tab active" data-style="rect"><i class="fas fa-square"></i> Box</button>
                <button class="style-tab" data-style="rounded"><i class="fas fa-square" style="border-radius:50%"></i> Round</button>
                <button class="style-tab" data-style="oval"><i class="fas fa-circle"></i> Oval</button>
                <button class="style-tab" data-style="diagonal"><i class="fas fa-ban"></i> Diagonal</button>
                <button class="style-tab" data-style="badge"><i class="fas fa-certificate"></i> Badge</button>
                <button class="style-tab" data-style="plain"><i class="fas fa-minus"></i> Plain</button>
              </div>
            </div>
          </div>

          <!-- ── Stamp Styling ── -->
          <div class="panel">
            <div class="section-title"><i class="fas fa-palette"></i> Colors &amp; Style</div>

            <div class="setting-group">
              <label><i class="fas fa-tint"></i> Stamp Color</label>
              <div class="color-row" id="stampColorRow">
                <div class="csw active" data-color="#dc2626" style="background:#dc2626" title="Red"></div>
                <div class="csw" data-color="#1d4ed8" style="background:#1d4ed8" title="Blue"></div>
                <div class="csw" data-color="#15803d" style="background:#15803d" title="Green"></div>
                <div class="csw" data-color="#1f2937" style="background:#1f2937" title="Black"></div>
                <div class="csw" data-color="#7c3aed" style="background:#7c3aed" title="Purple"></div>
                <div class="csw" data-color="#d97706" style="background:#d97706" title="Amber"></div>
                <div class="csw white-swatch" data-color="#ffffff" style="background:#ffffff" title="White"></div>
                <input type="color" id="customColor" value="#dc2626" style="width:24px;height:24px;border-radius:6px;border:2px solid #fecaca;cursor:pointer;padding:1px;flex-shrink:0">
              </div>
            </div>

            <div class="setting-group">
              <label><i class="fas fa-fill-drip"></i> Fill Mode</label>
              <select id="fillMode">
                <option value="outline">Outline only</option>
                <option value="filled">Filled (solid background)</option>
                <option value="light">Light fill (10% opacity)</option>
              </select>
            </div>

            <div class="setting-group">
              <label><i class="fas fa-text-height"></i> Font</label>
              <select id="stampFont">
                <option value="Arial">Arial / Sans-serif</option>
                <option value="Georgia">Georgia / Serif</option>
                <option value="Courier New">Courier New / Mono</option>
                <option value="Impact">Impact / Bold Display</option>
                <option value="Trebuchet MS">Trebuchet / Modern</option>
              </select>
            </div>

            <div class="setting-group">
              <label><i class="fas fa-text-height"></i> Font Size</label>
              <div class="slider-row">
                <input type="range" id="fontSize" min="8" max="72" value="28" step="1">
                <span class="slider-val" id="fontSizeVal">28px</span>
              </div>
            </div>

            <div class="setting-group">
              <label><i class="fas fa-border-style"></i> Border Width</label>
              <div class="slider-row">
                <input type="range" id="borderWidth" min="1" max="10" value="3" step="1">
                <span class="slider-val" id="borderWidthVal">3px</span>
              </div>
            </div>

            <div class="setting-group">
              <label><i class="fas fa-adjust"></i> Opacity</label>
              <div class="slider-row">
                <input type="range" id="stampOpacity" min="10" max="100" value="85" step="5">
                <span class="slider-val" id="stampOpacityVal">85%</span>
              </div>
            </div>

            <div class="setting-group">
              <label><i class="fas fa-sync-alt"></i> Rotation</label>
              <div class="slider-row">
                <input type="range" id="stampRotation" min="-180" max="180" value="-30" step="1">
                <span class="slider-val" id="stampRotationVal">-30°</span>
              </div>
            </div>

            <div class="setting-group">
              <label><i class="fas fa-expand-arrows-alt"></i> Stamp Size</label>
              <div class="grid-2">
                <div class="inp-grp"><label>Width (px)</label><input type="number" id="stampW" value="220" min="60" max="600"></div>
                <div class="inp-grp"><label>Height (px)</label><input type="number" id="stampH" value="80" min="30" max="400"></div>
              </div>
            </div>
          </div>

          <!-- ── Place & Export ── -->
          <div class="panel">
            <div class="section-title"><i class="fas fa-crosshairs"></i> Place &amp; Export</div>

            <!-- Quick position -->
            <div class="setting-group">
              <label><i class="fas fa-map-marker-alt"></i> Quick Position</label>
              <div class="preset-grid" id="posGrid" style="grid-template-columns:repeat(3,1fr)">
                <div class="scope-btn" data-pos="tl" style="font-size:.7rem;padding:.4rem">↖ Top Left</div>
                <div class="scope-btn" data-pos="tc" style="font-size:.7rem;padding:.4rem">↑ Top Center</div>
                <div class="scope-btn" data-pos="tr" style="font-size:.7rem;padding:.4rem">↗ Top Right</div>
                <div class="scope-btn" data-pos="ml" style="font-size:.7rem;padding:.4rem">← Mid Left</div>
                <div class="scope-btn active" data-pos="mc" style="font-size:.7rem;padding:.4rem">⊕ Center</div>
                <div class="scope-btn" data-pos="mr" style="font-size:.7rem;padding:.4rem">→ Mid Right</div>
                <div class="scope-btn" data-pos="bl" style="font-size:.7rem;padding:.4rem">↙ Bot Left</div>
                <div class="scope-btn" data-pos="bc" style="font-size:.7rem;padding:.4rem">↓ Bot Center</div>
                <div class="scope-btn" data-pos="br" style="font-size:.7rem;padding:.4rem">↘ Bot Right</div>
              </div>
            </div>

            <!-- Apply scope -->
            <div class="setting-group">
              <label><i class="fas fa-layer-group"></i> Apply To</label>
              <div class="scope-btns" id="scopeBtns">
                <button class="scope-btn active" data-scope="current">This Page</button>
                <button class="scope-btn" data-scope="all">All Pages</button>
                <button class="scope-btn" data-scope="odd">Odd Pages</button>
                <button class="scope-btn" data-scope="even">Even Pages</button>
              </div>
            </div>

            <!-- Placed stamps list -->
            <div style="margin-top:.6rem">
              <div class="placed-badge"><i class="fas fa-stamp"></i> <span id="placedCount">0</span> stamps placed</div>
              <div class="placed-list" id="placedList">
                <div style="font-size:.75rem;color:#d1d5db;text-align:center;padding:.3rem">No stamps yet</div>
              </div>
            </div>

            <div class="divider"></div>

            <!-- Output settings -->
            <div class="setting-group">
              <label><i class="fas fa-expand"></i> Export Quality</label>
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

            <button id="exportBtn" class="btn-convert" disabled>
              <i class="fas fa-download"></i> Export Stamped PDF
            </button>

            <div id="progressArea" class="progress-wrapper hidden">
              <div class="progress-circle">
                <svg width="52" height="52">
                  <circle class="bg" cx="26" cy="26" r="22"/>
                  <circle class="fill" cx="26" cy="26" r="22"/>
                </svg>
                <div class="pct-txt" id="pctTxt">0%</div>
              </div>
              <div class="progress-text" id="progMsg">Exporting…</div>
            </div>

            <button id="startOverBtn" class="btn-secondary hidden">
              <i class="fas fa-redo"></i> Start Over
            </button>
          </div>

        </div><!-- end sidebar -->
      </div><!-- end editor-layout -->
    </div><!-- end editorPanel -->
  </div><!-- end main-content -->
</div>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/72.js');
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
$tool_slug = 'add-stamp-to-pdf';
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