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
.editor-layout{display:flex;flex-wrap:wrap;gap:2rem;margin-top:1rem}
.preview-section{flex:2;min-width:280px}
.settings-section{flex:1.3;min-width:270px;background:#fef2f2;border-radius:1.5rem;padding:1.8rem;height:fit-content;position:sticky;top:1rem}
.section-title{font-weight:700;font-size:1.25rem;color:#dc2626;margin-bottom:1.2rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:12px}
.setting-group{margin-bottom:1.3rem}
.setting-group label{font-weight:600;display:block;margin-bottom:.5rem;color:#1f2937;font-size:.85rem}
select{width:100%;padding:.7rem;border-radius:12px;border:1px solid #fecaca;background:white;font-size:.9rem;cursor:pointer}
.preset-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:1.3rem}
.preset-btn{padding:10px 8px;border-radius:12px;border:2px solid #fecaca;background:white;cursor:pointer;text-align:center;transition:all .2s;font-size:.78rem;font-weight:600;color:#374151}
.preset-btn:hover{background:#fee2e2;border-color:#f87171}
.preset-btn.active{background:#dc2626;color:white;border-color:#dc2626}
.preset-btn .preset-icon{font-size:1.1rem;display:block;margin-bottom:3px}
.preset-btn .preset-label{display:block;font-size:.72rem;color:inherit;opacity:.85}
.btn-convert{background:#dc2626;width:100%;padding:1rem;border:none;border-radius:50px;font-size:1.1rem;font-weight:bold;color:white;margin-top:1.5rem;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:10px}
.btn-convert:hover:not(:disabled){background:#b91c1c;transform:translateY(-2px)}
.btn-convert:disabled{background:#fca5a5;cursor:not-allowed;transform:none}
.progress-circle{width:60px;height:60px;position:relative;margin:20px auto}
.progress-circle svg{transform:rotate(-90deg)}
.progress-circle circle{fill:none;stroke-width:4}
.progress-circle .bg{stroke:#fecaca}
.progress-circle .fill{stroke:#dc2626;stroke-dasharray:163.36;stroke-dashoffset:163.36;transition:stroke-dashoffset .3s ease}
.progress-text-circle{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:.8rem;font-weight:bold;color:#dc2626}
.progress-wrapper{margin-top:1.5rem;background:#fee2e2;border-radius:1rem;padding:1rem;text-align:center}
.progress-text{margin-top:10px;font-weight:600;color:#b91c1c;text-align:center;font-size:.85rem}
.toast-message{position:fixed;bottom:30px;right:30px;background:#1f2937;color:white;padding:12px 24px;border-radius:60px;z-index:1000;display:flex;align-items:center;gap:10px;font-size:.9rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(100px)}to{opacity:1;transform:translateX(0)}}
.hidden{display:none!important}
.btn-secondary{background:#fef2f2;color:#dc2626;padding:.6rem 1.2rem;border:1px solid #fecaca;border-radius:50px;font-size:.85rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:8px}
.btn-secondary:hover{background:#fee2e2;transform:translateY(-2px)}
.stats-bar{background:#fee2e2;padding:10px 15px;border-radius:10px;margin-bottom:1.5rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.stats-item{font-size:.85rem;color:#b91c1c;font-weight:500}
.stats-item i{margin-right:6px}
.page-thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:.8rem;max-height:420px;overflow-y:auto;padding:.3rem}
.thumb-card{background:white;border-radius:.8rem;border:1px solid #fecaca;overflow:hidden;text-align:center}
.thumb-img{width:100%;height:100px;object-fit:contain;background:#fef2f2;display:block}
.thumb-label{font-size:.7rem;color:#6b7280;padding:5px 0}
.result-card{background:white;border-radius:1.5rem;box-shadow:0 6px 16px rgba(0,0,0,.08);border:1px solid #fecaca;padding:1.5rem;margin-top:1.5rem}
.result-card h3{font-size:1rem;font-weight:700;color:#1f2937;margin-bottom:1rem;display:flex;align-items:center;gap:8px}
.size-compare{display:flex;align-items:center;gap:1rem;margin-bottom:1.2rem;flex-wrap:wrap}
.size-box{flex:1;min-width:110px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:12px;text-align:center}
.size-box .size-val{font-size:1.4rem;font-weight:700;color:#1f2937}
.size-box .size-lbl{font-size:.72rem;color:#9ca3af;margin-top:2px}
.size-arrow{font-size:1.2rem;color:#dc2626}
.saving-badge{background:#dcfce7;color:#166534;border-radius:12px;padding:12px;text-align:center;font-weight:700;font-size:1.1rem;border:1px solid #bbf7d0;margin-bottom:1rem}
.saving-badge .saving-sub{font-size:.75rem;font-weight:400;color:#4ade80;margin-top:2px;display:block}
.meta-row{display:flex;justify-content:space-between;font-size:.8rem;color:#6b7280;padding:5px 0;border-bottom:1px solid #f3f4f6}
.meta-row span:last-child{font-weight:600;color:#1f2937}
.download-big{display:inline-flex;align-items:center;gap:8px;background:#dc2626;color:white;padding:10px 22px;border-radius:30px;font-size:.9rem;font-weight:600;cursor:pointer;transition:all .2s;margin-top:1rem;border:none}
.download-big:hover{background:#b91c1c}
.saving-neg{background:#fef9c3;color:#854d0e;border-color:#fde68a}
.bar-wrap{margin:1rem 0 .5rem}
.bar-track{background:#f3f4f6;border-radius:99px;height:10px;overflow:hidden;position:relative}
.bar-fill-orig{background:#fca5a5;height:10px;border-radius:99px;width:100%}
.bar-fill-comp{background:#dc2626;height:10px;border-radius:99px;position:absolute;top:0;left:0;transition:width .6s ease}
.bar-labels{display:flex;justify-content:space-between;font-size:.72rem;color:#9ca3af;margin-top:4px}
.notice{border-radius:10px;padding:10px 14px;font-size:.78rem;margin-bottom:1.2rem;display:flex;align-items:flex-start;gap:8px;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412}
.notice i{margin-top:2px;flex-shrink:0}
@media(max-width:760px){.editor-layout{flex-direction:column}.main-content{padding:1.2rem}.header h1{font-size:1.4rem}.size-compare{flex-direction:column}.size-arrow{transform:rotate(90deg)}}
</style>

<div class="card">
  <div class="headert">
    <h1><i class="fas fa-compress-arrows-alt"></i> PDF Compressor</h1>
    <p>Reduce PDF file size while preserving quality • Fast, free &amp; private</p>
  
  </div>

  <div class="main-content">
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-compress-arrows-alt" style="font-size:28px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:28px;color:#dc2626;opacity:.5"></i></div>
        </div>
        <h3>Drop your PDF here</h3>
        <p>Supports .pdf files • Compression happens entirely in your browser</p>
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
        <span class="stats-item"><i class="fas fa-weight-hanging"></i> Original: <span id="origSizeDisplay">-</span></span>
        <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
      </div>

      <div class="editor-layout">
        <div class="preview-section">
          <div class="section-title"><i class="fas fa-images"></i> Page Previews</div>
          <div id="pageThumbs" class="page-thumbs"></div>
        </div>

        <div class="settings-section">
          <div class="section-title"><i class="fas fa-sliders-h"></i> Compression Settings</div>

          <div class="notice">
            <i class="fas fa-info-circle"></i>
            <span>Compression re-renders each page as an optimised JPEG image inside a new PDF. Text selectability is replaced by crisp image rendering. Best for scanned docs, forms, and image-heavy PDFs.</span>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-layer-group"></i> Compression Preset</label>
            <div class="preset-grid" id="presetGrid">
              <button class="preset-btn" data-scale="2" data-quality="0.92" data-label="Screen">
                <span class="preset-icon">🖥️</span>Screen
                <span class="preset-label">High quality</span>
              </button>
              <button class="preset-btn active" data-scale="1.5" data-quality="0.82" data-label="Ebook">
                <span class="preset-icon">📖</span>Ebook
                <span class="preset-label">Balanced</span>
              </button>
              <button class="preset-btn" data-scale="1.2" data-quality="0.70" data-label="Printer">
                <span class="preset-icon">🖨️</span>Printer
                <span class="preset-label">Good compress</span>
              </button>
              <button class="preset-btn" data-scale="0.9" data-quality="0.55" data-label="Minimum">
                <span class="preset-icon">📦</span>Minimum
                <span class="preset-label">Max compress</span>
              </button>
            </div>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-expand"></i> Custom Scale <span id="scaleValLbl" style="color:#dc2626;font-weight:700"></span></label>
            <select id="scaleSelect">
              <option value="0.75">0.75× — Aggressive</option>
              <option value="0.9">0.9× — Very small</option>
              <option value="1.0">1× — Small</option>
              <option value="1.2">1.2× — Medium</option>
              <option value="1.5" selected>1.5× — Balanced</option>
              <option value="2.0">2× — High quality</option>
              <option value="2.5">2.5× — Very high</option>
            </select>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-image"></i> Image Quality <span id="qualValLbl" style="color:#dc2626;font-weight:700"></span></label>
            <select id="qualitySelect">
              <option value="0.95">95% — Near lossless</option>
              <option value="0.90">90% — Excellent</option>
              <option value="0.82" selected>82% — Good (default)</option>
              <option value="0.75">75% — Standard</option>
              <option value="0.65">65% — Compressed</option>
              <option value="0.55">55% — Aggressive</option>
              <option value="0.40">40% — Maximum</option>
            </select>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-fill-drip"></i> Background</label>
            <select id="bgSelect">
              <option value="white" selected>White</option>
              <option value="black">Black</option>
            </select>
          </div>

          <button id="compressBtn" class="btn-convert">
            <i class="fas fa-compress-arrows-alt"></i> Compress PDF
          </button>

          <div id="progressArea" class="progress-wrapper hidden">
            <div class="progress-circle">
              <svg width="60" height="60">
                <circle class="bg" cx="30" cy="30" r="26"/>
                <circle class="fill" cx="30" cy="30" r="26"/>
              </svg>
              <div id="progressPercent" class="progress-text-circle">0%</div>
            </div>
            <div id="progressMsg" class="progress-text">Starting...</div>
          </div>
        </div>
      </div>

      <div id="resultSection" class="hidden">
        <div class="result-card">
          <h3><i class="fas fa-check-circle" style="color:#16a34a"></i> Compression Complete</h3>
          <div class="size-compare">
            <div class="size-box">
              <div class="size-val" id="origSizeVal">-</div>
              <div class="size-lbl">Original size</div>
            </div>
            <div class="size-arrow"><i class="fas fa-arrow-right"></i></div>
            <div class="size-box" style="border-color:#fecaca">
              <div class="size-val" id="compSizeVal" style="color:#dc2626">-</div>
              <div class="size-lbl">Compressed size</div>
            </div>
          </div>
          <div class="bar-wrap">
            <div class="bar-track">
              <div class="bar-fill-orig"></div>
              <div class="bar-fill-comp" id="barFillComp" style="width:100%"></div>
            </div>
            <div class="bar-labels">
              <span>Compressed</span><span>Original</span>
            </div>
          </div>
          <div id="savingBadge" class="saving-badge">
            <span id="savingPct">-</span>
            <span class="saving-sub" id="savingBytes">-</span>
          </div>
          <div class="meta-row"><span>Pages</span><span id="resPgCount">-</span></div>
          <div class="meta-row"><span>Preset used</span><span id="resPreset">-</span></div>
          <div class="meta-row"><span>Scale</span><span id="resScale">-</span></div>
          <div class="meta-row"><span>Quality</span><span id="resQuality">-</span></div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="download-big" id="dlCompBtn"><i class="fas fa-download"></i> Download Compressed PDF</button>
            <button class="btn-secondary" id="compressAnotherBtn" style="margin-top:1rem"><i class="fas fa-plus"></i> Compress Another</button>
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
$js_content = file_get_contents('inc/partials/96.js');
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
$tool_slug = 'compress-pdf';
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