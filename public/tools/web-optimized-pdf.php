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
/* Editor */
.editor-layout{display:flex;flex-wrap:wrap;gap:2rem;margin-top:1rem}
.info-section{flex:1.2;min-width:260px}
.settings-section{flex:1.8;min-width:300px}
.section-title{font-weight:700;font-size:1.15rem;color:#dc2626;margin-bottom:1rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}
.stats-bar{background:#fee2e2;padding:10px 15px;border-radius:10px;margin-bottom:1.5rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
.stats-item{font-size:.82rem;color:#b91c1c;font-weight:500}
/* File card */
.file-card{background:#fef2f2;border:1px solid #fecaca;border-radius:1.2rem;padding:1.2rem;display:flex;align-items:center;gap:1rem;margin-bottom:1.5rem}
.file-icon{background:#fee2e2;padding:14px;border-radius:12px;flex-shrink:0}
.file-icon i{font-size:28px;color:#dc2626}
.file-info h4{font-size:.95rem;font-weight:700;color:#1f2937;margin-bottom:3px}
.file-info p{font-size:.78rem;color:#6b7280}
/* Thumbnails */
.thumb-strip{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:1.5rem}
.thumb-item{width:70px;text-align:center}
.thumb-item img{width:70px;height:90px;object-fit:cover;border-radius:6px;border:1px solid #fecaca;display:block}
.thumb-item span{font-size:.65rem;color:#9ca3af;display:block;margin-top:3px}
/* Savings meter */
.savings-card{background:#fef2f2;border:1px solid #fecaca;border-radius:1.2rem;padding:1.2rem;margin-bottom:1.5rem;text-align:center}
.savings-title{font-size:.78rem;font-weight:700;color:#b91c1c;margin-bottom:10px;text-transform:uppercase;letter-spacing:.04em}
.savings-bar-wrap{background:#fee2e2;border-radius:30px;height:14px;overflow:hidden;margin-bottom:8px}
.savings-bar-fill{height:100%;border-radius:30px;background:linear-gradient(90deg,#dc2626,#f87171);transition:width 1s ease;width:0%}
.savings-nums{display:flex;justify-content:space-between;font-size:.72rem;color:#9ca3af;font-weight:600}
.savings-pct{font-size:1.6rem;font-weight:800;color:#dc2626;margin:6px 0 2px}
.savings-label{font-size:.75rem;color:#6b7280}
/* Preset cards */
.preset-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:1.2rem}
.preset-card{background:#fef2f2;border:2px solid #fecaca;border-radius:12px;padding:10px 8px;text-align:center;cursor:pointer;transition:all .2s;user-select:none}
.preset-card:hover{background:#fee2e2;border-color:#f87171}
.preset-card.active{background:#dc2626;border-color:#dc2626;color:white}
.preset-card.active .preset-icon,.preset-card.active .preset-name,.preset-card.active .preset-sub{color:white!important}
.preset-icon{font-size:1.3rem;color:#dc2626;margin-bottom:4px}
.preset-name{font-size:.78rem;font-weight:700;color:#1f2937;display:block}
.preset-sub{font-size:.66rem;color:#9ca3af;display:block;margin-top:2px}
/* Tabs */
.tab-row{display:flex;gap:0;border:1px solid #fecaca;border-radius:12px;overflow:hidden;margin-bottom:1.5rem}
.tab-btn{flex:1;padding:9px 8px;text-align:center;font-size:.78rem;font-weight:600;cursor:pointer;border:none;background:white;color:#9ca3af;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:5px}
.tab-btn.active{background:#dc2626;color:white}
.tab-panel{display:none}
.tab-panel.active{display:block}
/* Form */
.setting-group{margin-bottom:1.2rem}
.setting-group>label{font-weight:600;display:block;margin-bottom:.5rem;color:#1f2937;font-size:.85rem}
select{width:100%;padding:.65rem .8rem;border-radius:12px;border:1px solid #fecaca;background:white;font-size:.88rem;cursor:pointer}
select:focus{outline:none;border-color:#dc2626;box-shadow:0 0 0 3px rgba(220,38,38,.1)}
input[type=range]{width:100%;accent-color:#dc2626;margin-top:4px}
.range-row{display:flex;justify-content:space-between;font-size:.72rem;color:#9ca3af;margin-top:2px;font-weight:600}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.row2 .setting-group{margin-bottom:0}
/* Toggle switches */
.toggle-item{background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:10px 13px;display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;cursor:pointer;transition:all .2s;user-select:none}
.toggle-item:hover{background:#fee2e2}
.toggle-item.on{background:#dcfce7;border-color:#bbf7d0}
.toggle-left{display:flex;align-items:center;gap:10px}
.toggle-icon{font-size:.95rem;color:#dc2626;width:18px;text-align:center}
.toggle-item.on .toggle-icon{color:#16a34a}
.toggle-text{font-size:.8rem;font-weight:600;color:#374151}
.toggle-sub{font-size:.68rem;color:#9ca3af;display:block}
.toggle-switch{width:36px;height:20px;background:#fecaca;border-radius:20px;position:relative;transition:all .2s;flex-shrink:0}
.toggle-switch::after{content:'';position:absolute;top:3px;left:3px;width:14px;height:14px;background:white;border-radius:50%;transition:all .2s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.toggle-item.on .toggle-switch{background:#16a34a}
.toggle-item.on .toggle-switch::after{left:19px}
/* Action */
.btn-convert{background:#dc2626;width:100%;padding:1rem;border:none;border-radius:50px;font-size:1.05rem;font-weight:bold;color:white;margin-top:1rem;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:10px}
.btn-convert:hover:not(:disabled){background:#b91c1c;transform:translateY(-2px)}
.btn-convert:disabled{background:#fca5a5;cursor:not-allowed;transform:none}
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
.protection-badges{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:1rem}
.pbadge{padding:5px 12px;border-radius:20px;font-size:.75rem;font-weight:600;display:flex;align-items:center;gap:6px}
.pbadge-green{background:#dcfce7;color:#166534;border:1px solid #bbf7d0}
.pbadge-blue{background:#dbeafe;color:#1e40af;border:1px solid #bfdbfe}
.pbadge-amber{background:#fef3c7;color:#92400e;border:1px solid #fde68a}
.pbadge-gray{background:#f3f4f6;color:#374151;border:1px solid #e5e7eb}
.meta-row{display:flex;justify-content:space-between;font-size:.8rem;color:#6b7280;padding:6px 0;border-bottom:1px solid #f3f4f6}
.meta-row span:last-child{font-weight:600;color:#1f2937}
/* Comparison bar */
.compare-bar{margin:1rem 0}
.compare-label{font-size:.78rem;font-weight:700;color:#6b7280;margin-bottom:4px}
.compare-track{background:#f3f4f6;border-radius:30px;height:10px;overflow:hidden;margin-bottom:3px}
.compare-fill-orig{height:100%;border-radius:30px;background:#fca5a5;transition:width .8s ease}
.compare-fill-opt{height:100%;border-radius:30px;background:#dc2626;transition:width .8s ease}
.compare-nums{display:flex;justify-content:space-between;font-size:.72rem;color:#9ca3af;font-weight:600}
.saving-big{text-align:center;padding:10px;background:#fef2f2;border-radius:12px;margin:10px 0}
.saving-big-num{font-size:2rem;font-weight:800;color:#dc2626}
.saving-big-label{font-size:.78rem;color:#6b7280;font-weight:600}
.download-big{display:inline-flex;align-items:center;gap:8px;background:#dc2626;color:white;padding:10px 22px;border-radius:30px;font-size:.88rem;font-weight:600;cursor:pointer;transition:all .2s;margin-top:1rem;border:none}
.download-big:hover{background:#b91c1c}
.btn-secondary{background:#fef2f2;color:#dc2626;padding:.6rem 1.2rem;border:1px solid #fecaca;border-radius:50px;font-size:.83rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:8px;margin-top:1rem;margin-left:10px}
.btn-secondary:hover{background:#fee2e2}
.toast-message{position:fixed;bottom:30px;right:30px;background:#1f2937;color:white;padding:12px 24px;border-radius:60px;z-index:9999;display:flex;align-items:center;gap:10px;font-size:.9rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}
.hidden{display:none!important}
.notice{border-radius:10px;padding:10px 14px;font-size:.78rem;margin-bottom:1rem;display:flex;align-items:flex-start;gap:8px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af}
.notice i{margin-top:2px;flex-shrink:0}
@media(max-width:700px){.editor-layout{flex-direction:column}.main-content{padding:1.2rem}.preset-grid{grid-template-columns:repeat(2,1fr)}.row2{grid-template-columns:1fr}}
</style>
<div class="card">
  <div class="headert">
    <h1><i class="fas fa-globe"></i> PDF Web Optimize Tool Online</h1>
    <p>Compress images, downsample resolution &amp; re-export a lean, fast-loading PDF — entirely in your browser</p>
  </div>

  <div class="main-content">
    <!-- Upload -->
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-globe" style="font-size:32px;color:#dc2626"></i></div>
        </div>
        <h3>Drop your PDF here to optimize for web</h3>
        <p>Reduce file size with image compression &amp; resolution downsampling — no upload, runs in your browser</p>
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
        <span class="stats-item"><i class="fas fa-weight-hanging"></i> <span id="fileSizeDisplay">-</span></span>
        <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
        <span class="stats-item"><i class="fas fa-compress-arrows-alt"></i> Preset: <span id="presetDisplay">Web Ready</span></span>
      </div>

      <div class="editor-layout">
        <!-- Left: file info + thumbs + savings meter -->
        <div class="info-section">
          <div class="file-card">
            <div class="file-icon"><i class="fas fa-file-pdf"></i></div>
            <div class="file-info">
              <h4 id="fileCardName">-</h4>
              <p id="fileCardMeta">-</p>
            </div>
          </div>

          <!-- Estimated savings meter -->
          <div class="savings-card">
            <div class="savings-title"><i class="fas fa-chart-bar"></i> Estimated Savings</div>
            <div class="savings-pct" id="estPct">—</div>
            <div class="savings-label" id="estLabel">Choose a preset to see estimate</div>
            <div class="savings-bar-wrap" style="margin-top:10px">
              <div class="savings-bar-fill" id="savingsBarFill"></div>
            </div>
            <div class="savings-nums">
              <span id="origSizeLabel">Original</span>
              <span id="estSizeLabel">Est. output</span>
            </div>
          </div>

          <div class="section-title"><i class="fas fa-images"></i> Page Preview</div>
          <div id="thumbStrip" class="thumb-strip"></div>

          <div class="notice">
            <i class="fas fa-info-circle"></i>
            <span>Optimization re-renders every page as a compressed image and rebuilds the PDF. Text becomes non-selectable in the output. For text-heavy PDFs, use moderate quality to keep file size low without losing readability.</span>
          </div>
        </div>

        <!-- Right: settings -->
        <div class="settings-section">
          <div class="section-title"><i class="fas fa-sliders-h"></i> Optimization Settings</div>

          <!-- Presets -->
          <div class="setting-group">
            <label><i class="fas fa-magic"></i> Quick Presets</label>
            <div class="preset-grid" id="presetGrid">
              <div class="preset-card" data-preset="screen">
                <div class="preset-icon"><i class="fas fa-mobile-alt"></i></div>
                <span class="preset-name">Screen</span>
                <span class="preset-sub">72 DPI · Max compress</span>
              </div>
              <div class="preset-card active" data-preset="web">
                <div class="preset-icon"><i class="fas fa-globe"></i></div>
                <span class="preset-name">Web Ready</span>
                <span class="preset-sub">96 DPI · Balanced</span>
              </div>
              <div class="preset-card" data-preset="ebook">
                <div class="preset-icon"><i class="fas fa-book-open"></i></div>
                <span class="preset-name">eBook</span>
                <span class="preset-sub">120 DPI · Good quality</span>
              </div>
              <div class="preset-card" data-preset="office">
                <div class="preset-icon"><i class="fas fa-briefcase"></i></div>
                <span class="preset-name">Office</span>
                <span class="preset-sub">150 DPI · High quality</span>
              </div>
              <div class="preset-card" data-preset="print">
                <div class="preset-icon"><i class="fas fa-print"></i></div>
                <span class="preset-name">Print</span>
                <span class="preset-sub">200 DPI · Near lossless</span>
              </div>
              <div class="preset-card" data-preset="custom">
                <div class="preset-icon"><i class="fas fa-cog"></i></div>
                <span class="preset-name">Custom</span>
                <span class="preset-sub">Your settings</span>
              </div>
            </div>
          </div>

          <div class="tab-row">
            <button class="tab-btn active" data-tab="image"><i class="fas fa-image"></i> Image</button>
            <button class="tab-btn" data-tab="output"><i class="fas fa-file-export"></i> Output</button>
            <button class="tab-btn" data-tab="advanced"><i class="fas fa-cog"></i> Advanced</button>
          </div>

          <!-- Image tab -->
          <div class="tab-panel active" id="tab-image">
            <div class="setting-group">
              <label><i class="fas fa-compress-arrows-alt"></i> Image Quality — <span id="qualityVal">72%</span></label>
              <input type="range" id="qualityRange" min="30" max="98" value="72">
              <div class="range-row"><span>Max compress (30%)</span><span>Near lossless (98%)</span></div>
            </div>
            <div class="setting-group">
              <label><i class="fas fa-ruler"></i> Render Resolution (DPI equivalent)</label>
              <select id="scaleSelect">
                <option value="0.5">72 DPI — Screen / minimal</option>
                <option value="0.67">96 DPI — Web ready</option>
                <option value="0.83">120 DPI — eBook / tablet</option>
                <option value="1.0" >150 DPI — Office / email</option>
                <option value="1.33">200 DPI — High quality</option>
                <option value="2.0">300 DPI — Near print</option>
              </select>
            </div>
            <div class="setting-group">
              <label><i class="fas fa-file-image"></i> Image Format</label>
              <select id="imgFormat">
                <option value="jpeg">JPEG — best compression for photos</option>
                <option value="webp">WebP — modern, smallest size</option>
                <option value="png">PNG — lossless (larger files)</option>
              </select>
            </div>
          </div>

          <!-- Output tab -->
          <div class="tab-panel" id="tab-output">
            <div class="setting-group">
              <label><i class="fas fa-palette"></i> Color Mode</label>
              <select id="colorMode">
                <option value="color">Full color (default)</option>
                <option value="grayscale">Grayscale — smaller files</option>
              </select>
            </div>
            <div class="setting-group">
              <label><i class="fas fa-expand-arrows-alt"></i> Page Range</label>
              <select id="pageRange">
                <option value="all">All pages</option>
                <option value="first">First page only</option>
                <option value="custom">Custom range…</option>
              </select>
            </div>
            <div id="customRangeWrap" class="setting-group hidden">
              <label><i class="fas fa-list-ol"></i> Page numbers (e.g. 1,3,5-8)</label>
              <input type="text" id="customRange" placeholder="e.g. 1,3,5-8" style="width:100%;padding:.65rem .8rem;border-radius:12px;border:1px solid #fecaca;font-size:.88rem">
            </div>
          </div>

          <!-- Advanced tab -->
          <div class="tab-panel" id="tab-advanced">
            <div id="toggleList">
              <div class="toggle-item on" data-key="stripMeta">
                <div class="toggle-left">
                  <i class="toggle-icon fas fa-tags"></i>
                  <div><span class="toggle-text">Strip metadata</span><span class="toggle-sub">Remove author, title, keywords etc.</span></div>
                </div>
                <div class="toggle-switch"></div>
              </div>
              <div class="toggle-item on" data-key="flattenLayers">
                <div class="toggle-left">
                  <i class="toggle-icon fas fa-layer-group"></i>
                  <div><span class="toggle-text">Flatten layers</span><span class="toggle-sub">Merge all content onto single layer</span></div>
                </div>
                <div class="toggle-switch"></div>
              </div>
              <div class="toggle-item on" data-key="whiteBackground">
                <div class="toggle-left">
                  <i class="toggle-icon fas fa-square"></i>
                  <div><span class="toggle-text">White background</span><span class="toggle-sub">Fill transparent areas with white</span></div>
                </div>
                <div class="toggle-switch"></div>
              </div>
              <div class="toggle-item" data-key="addBookmarks">
                <div class="toggle-left">
                  <i class="toggle-icon fas fa-bookmark"></i>
                  <div><span class="toggle-text">Add page bookmarks</span><span class="toggle-sub">Insert page number outline entries</span></div>
                </div>
                <div class="toggle-switch"></div>
              </div>
            </div>
          </div>

          <button id="optimizeBtn" class="btn-convert">
            <i class="fas fa-rocket"></i> Optimize PDF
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
        </div>
      </div>

      <!-- Result -->
      <div id="resultSection" class="hidden">
        <div class="result-card">
          <h3><i class="fas fa-check-circle" style="color:#16a34a"></i> PDF Optimized for Web</h3>

          <div class="protection-badges" id="optBadges"></div>

          <!-- Visual size comparison -->
          <div class="compare-bar">
            <div class="compare-label">Original size</div>
            <div class="compare-track"><div class="compare-fill-orig" id="barOrig" style="width:100%"></div></div>
            <div class="compare-nums"><span id="origSizeLbl">—</span><span style="color:#fca5a5">original</span></div>
          </div>
          <div class="compare-bar">
            <div class="compare-label">Optimized size</div>
            <div class="compare-track"><div class="compare-fill-opt" id="barOpt" style="width:0%"></div></div>
            <div class="compare-nums"><span id="optSizeLbl">—</span><span style="color:#dc2626">optimized</span></div>
          </div>

          <div class="saving-big">
            <div class="saving-big-num" id="savedPct">—</div>
            <div class="saving-big-label">file size reduction</div>
          </div>

          <div class="meta-row"><span>Pages exported</span><span id="resPgCount">-</span></div>
          <div class="meta-row"><span>Resolution used</span><span id="resScale">-</span></div>
          <div class="meta-row"><span>Image quality</span><span id="resQuality">-</span></div>
          <div class="meta-row"><span>Color mode</span><span id="resColor">-</span></div>
          <div class="meta-row"><span>Format</span><span id="resFormat">-</span></div>
          <div class="meta-row"><span>Metadata stripped</span><span id="resMeta">-</span></div>
          <div class="meta-row"><span>Original size</span><span id="resOrigSize">-</span></div>
          <div class="meta-row"><span>Optimized size</span><span id="resOptSize">-</span></div>

          <div>
            <button class="download-big" id="dlOptBtn"><i class="fas fa-download"></i> Download Optimized PDF</button>
            <button class="btn-secondary" id="optimizeAnotherBtn"><i class="fas fa-plus"></i> Optimize Another</button>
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
$js_content = file_get_contents('inc/partials/110.js');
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


<!-- Tool Content Section (Editable from Admin) -->
<?php
$tool_slug = 'web-optimized-pdf';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php';
?>