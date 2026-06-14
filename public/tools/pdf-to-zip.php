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
<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
<style>
  
        
    
/* Drop zone */
.drop-zone{ border-radius: 20px;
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
.drop-zone.drag-over{background:#fee2e2;border-color:#dc2626;transform:scale(.99)}
.drop-zone.has-files{border-style:solid;border-color:#fca5a5;padding:1.5rem}
.dz-icon{font-size:3rem;color:#fca5a5;margin-bottom:.8rem}
.dz-title{font-size:1.1rem;font-weight:700;color:#374151;margin-bottom:.3rem}
.dz-sub{font-size:.85rem;color:#9ca3af}
.btn-browse{background:#dc2626;border:none;padding:.7rem 1.8rem;border-radius:60px;font-size:.95rem;font-weight:600;color:white;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:9px;margin-top:1rem}
.btn-browse:hover{background:#b91c1c;transform:translateY(-2px)}
.drop-more{background:#fef2f2;border:2px dashed #fecaca;border-radius:1rem;padding:.8rem 1.5rem;font-size:.82rem;color:#dc2626;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:7px;transition:all .2s;margin-top:.8rem}
.drop-more:hover{background:#fee2e2}
/* File list */
.file-list-wrap{margin-top:1.5rem}
.list-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:.8rem;flex-wrap:wrap;gap:8px}
.section-title{font-weight:700;font-size:1.1rem;color:#dc2626;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}
.list-actions{display:flex;gap:8px;flex-wrap:wrap}
.list-btn{background:#fef2f2;color:#dc2626;padding:6px 13px;border:1px solid #fecaca;border-radius:20px;font-size:.78rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:5px}
.list-btn:hover{background:#fee2e2}
.list-btn.danger{color:#ef4444;border-color:#fecaca}
.list-btn.danger:hover{background:#fee2e2}
.file-list{display:flex;flex-direction:column;gap:8px;max-height:380px;overflow-y:auto;padding-right:2px}
.file-row{display:flex;align-items:center;gap:12px;background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:10px 14px;transition:all .2s;position:relative}
.file-row:hover{background:#fee2e2}
.file-row.dragging-row{opacity:.5;border-style:dashed}
.file-row.drag-over-row{border-color:#dc2626;background:#fee2e2}
.file-icon{font-size:1.4rem;color:#dc2626;flex-shrink:0}
.file-details{flex:1;min-width:0}
.file-name{font-size:.88rem;font-weight:600;color:#1f2937;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.file-size{font-size:.72rem;color:#9ca3af;margin-top:2px}
.file-order{font-size:.72rem;color:#9ca3af;margin-top:1px}
.drag-handle{color:#d1d5db;cursor:grab;font-size:.9rem;flex-shrink:0;padding:2px 4px}
.drag-handle:active{cursor:grabbing}
.rm-btn{background:transparent;border:none;color:#fca5a5;cursor:pointer;font-size:.95rem;flex-shrink:0;padding:4px 6px;border-radius:6px;transition:all .2s}
.rm-btn:hover{color:#dc2626;background:#fee2e2}
.rename-input{font-size:.85rem;border:1px solid #fecaca;border-radius:7px;padding:3px 8px;color:#1f2937;background:white;width:100%}
.rename-input:focus{outline:none;border-color:#dc2626}
/* Settings */
.settings-row{display:flex;flex-wrap:wrap;gap:1.5rem;margin-top:1.5rem}
.settings-card{flex:1;min-width:220px;background:#fef2f2;border-radius:1.3rem;padding:1.3rem}
.s-title{font-weight:700;font-size:.88rem;color:#dc2626;margin-bottom:.9rem;display:flex;align-items:center;gap:6px}
.setting-group{margin-bottom:.9rem}
.setting-group>label{font-weight:600;display:block;margin-bottom:.4rem;color:#1f2937;font-size:.82rem}
select,input[type=text]{width:100%;padding:.6rem .8rem;border-radius:10px;border:1px solid #fecaca;background:white;font-size:.85rem}
select:focus,input[type=text]:focus{outline:none;border-color:#dc2626;box-shadow:0 0 0 3px rgba(220,38,38,.1)}
.toggle-row{display:flex;align-items:center;gap:9px;margin-bottom:.7rem;font-size:.82rem;color:#374151;font-weight:500;cursor:pointer}
.toggle-row input[type=checkbox]{accent-color:#dc2626;width:15px;height:15px;cursor:pointer}
/* Folder structure preview */
.folder-preview{background:white;border:1px solid #fecaca;border-radius:10px;padding:.8rem 1rem;font-family:'Courier New',monospace;font-size:.75rem;color:#374151;max-height:140px;overflow-y:auto;line-height:1.7}
.folder-preview .dir{color:#dc2626;font-weight:700}
.folder-preview .file{color:#374151}
/* Action bar */
.action-bar{display:flex;align-items:center;gap:12px;margin-top:1.5rem;flex-wrap:wrap}
.btn-convert{background:#dc2626;padding:1rem 2rem;border:none;border-radius:50px;font-size:1.05rem;font-weight:bold;color:white;cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:10px;flex-shrink:0}
.btn-convert:hover:not(:disabled){background:#b91c1c;transform:translateY(-2px)}
.btn-convert:disabled{background:#fca5a5;cursor:not-allowed;transform:none}
.btn-secondary{background:#fef2f2;color:#dc2626;padding:.8rem 1.5rem;border:1px solid #fecaca;border-radius:50px;font-size:.88rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:8px}
.btn-secondary:hover{background:#fee2e2}
/* Progress */
.progress-wrapper{background:#fee2e2;border-radius:1rem;padding:1.2rem;text-align:center;margin-top:1.5rem}
.progress-bar-wrap{background:#fecaca;border-radius:999px;height:10px;overflow:hidden;margin:10px 0 6px}
.progress-bar-fill{background:#dc2626;height:10px;border-radius:999px;transition:width .35s ease;width:0%}
.prog-label{font-weight:600;color:#b91c1c;font-size:.85rem}
.prog-sub{font-size:.73rem;color:#9ca3af;margin-top:3px}
/* Result card */
.result-card{background:white;border:1px solid #fecaca;border-radius:1.5rem;padding:1.5rem;margin-top:1.5rem}
.result-card h3{font-size:1rem;font-weight:700;color:#1f2937;margin-bottom:1rem;display:flex;align-items:center;gap:8px}
.result-files{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin-bottom:1.2rem}
.res-file-card{background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:10px 12px;display:flex;align-items:center;gap:10px}
.res-file-card i{font-size:1.3rem;color:#dc2626;flex-shrink:0}
.res-info{min-width:0}
.res-name{font-size:.78rem;font-weight:600;color:#1f2937;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.res-size{font-size:.68rem;color:#9ca3af}
.meta-row{display:flex;justify-content:space-between;font-size:.8rem;color:#6b7280;padding:5px 0;border-bottom:1px solid #f3f4f6}
.meta-row span:last-child{font-weight:600;color:#1f2937}
.download-big{display:inline-flex;align-items:center;gap:8px;background:#dc2626;color:white;padding:10px 22px;border-radius:30px;font-size:.9rem;font-weight:600;cursor:pointer;transition:all .2s;margin-top:1rem;border:none}
.download-big:hover{background:#b91c1c}
.stats-pill{background:#fee2e2;color:#dc2626;padding:4px 12px;border-radius:20px;font-size:.78rem;font-weight:600;display:inline-flex;align-items:center;gap:6px}
.toast-message{position:fixed;bottom:30px;right:30px;background:#1f2937;color:white;padding:12px 24px;border-radius:60px;z-index:9999;display:flex;align-items:center;gap:10px;font-size:.9rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}
.hidden{display:none!important}
.spinner{display:inline-block;width:14px;height:14px;border:2px solid rgba(255,255,255,.35);border-top-color:white;border-radius:50%;animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@media(max-width:640px){.main-content{padding:1.2rem}.header h1{font-size:1.3rem}.settings-row{flex-direction:column}}
</style>

<div class="card">
  <div class="headert">
    <h1><i class="fas fa-file-archive"></i> PDF to ZIP / RAR Tool</h1>
    <center><p>Upload multiple PDFs, organise them, and pack into a single downloadable archive</p></center>
  </div>

  <div class="main-content">

    <!-- Drop zone -->
    <div id="dropZone" class="drop-zone">
      <i class="fas fa-file-pdf dz-icon"></i>
      <div class="dz-title">Drop PDF files here</div>
      <div class="dz-sub">Drag &amp; drop multiple PDFs • Click to browse</div>
      <button id="browseBtn" class="btn-browse"><i class="fas fa-folder-open"></i> Browse Files</button>
      <input type="file" id="fileInput" accept=".pdf" multiple style="display:none">
    </div>

    <!-- File list (shown once files added) -->
    <div id="fileListWrap" class="file-list-wrap hidden">
      <div class="list-header">
        <div class="section-title"><i class="fas fa-list"></i> Files <span id="fileCountPill" class="stats-pill" style="margin-left:8px;font-size:.72rem">0 files</span></div>
        <div class="list-actions">
          <button class="list-btn" id="addMoreBtn"><i class="fas fa-plus"></i> Add More</button>
          <button class="list-btn" id="sortNameBtn"><i class="fas fa-sort-alpha-down"></i> Sort A–Z</button>
          <button class="list-btn" id="sortSizeBtn"><i class="fas fa-sort-amount-down"></i> Sort by Size</button>
          <button class="list-btn danger" id="clearAllBtn"><i class="fas fa-trash-alt"></i> Clear All</button>
        </div>
      </div>
      <div id="fileList" class="file-list"></div>
    </div>

    <!-- Settings -->
    <div id="settingsRow" class="settings-row hidden">

      <div class="settings-card">
        <div class="s-title"><i class="fas fa-cog"></i> Archive Settings</div>

        <div class="setting-group">
          <label><i class="fas fa-file-archive"></i> Archive Name</label>
          <input type="text" id="archiveName" value="my_pdfs" placeholder="archive filename (no extension)">
        </div>

        <div class="setting-group">
          <label><i class="fas fa-compress-arrows-alt"></i> Compression Level</label>
          <select id="compressionLevel">
            <option value="0">Store only (fastest, no compression)</option>
            <option value="1">Level 1 — Minimal</option>
            <option value="3">Level 3 — Fast</option>
            <option value="6" selected>Level 6 — Balanced (default)</option>
            <option value="9">Level 9 — Maximum (slowest)</option>
          </select>
        </div>

        <div class="setting-group">
          <label><i class="fas fa-layer-group"></i> Folder Structure</label>
          <select id="folderMode">
            <option value="flat" selected>Flat (all files in root)</option>
            <option value="grouped">Grouped by first letter</option>
            <option value="numbered">Numbered subfolders (10 per folder)</option>
            <option value="single">All in single subfolder</option>
          </select>
        </div>

        <div class="toggle-row">
          <input type="checkbox" id="addIndex" checked>
          <label for="addIndex">Add index.txt listing all files</label>
        </div>
        <div class="toggle-row">
          <input type="checkbox" id="addTimestamp">
          <label for="addTimestamp">Add timestamp to archive name</label>
        </div>
        <div class="toggle-row">
          <input type="checkbox" id="preserveNames" checked>
          <label for="preserveNames">Preserve original filenames</label>
        </div>
      </div>

      <div class="settings-card">
        <div class="s-title"><i class="fas fa-folder-open"></i> Archive Preview</div>
        <div class="folder-preview" id="folderPreview"></div>
        <div style="margin-top:1rem">
          <div class="s-title" style="margin-bottom:.6rem"><i class="fas fa-chart-bar"></i> Summary</div>
          <div class="meta-row"><span>Total files</span><span id="sumFiles">0</span></div>
          <div class="meta-row"><span>Total size</span><span id="sumSize">0 KB</span></div>
          <div class="meta-row"><span>Archive format</span><span>ZIP</span></div>
          <div style="margin-top:.6rem;font-size:.72rem;color:#9ca3af;line-height:1.5">
            <i class="fas fa-info-circle"></i> ZIP is universally compatible. WinRAR/7-Zip can open ZIP files natively. For true .rar format, extract the ZIP then repack with WinRAR on your device.
          </div>
        </div>
      </div>
    </div>

    <!-- Action bar -->
    <div id="actionBar" class="action-bar hidden">
      <button id="packBtn" class="btn-convert">
        <i class="fas fa-file-archive"></i> Create ZIP Archive
      </button>
      <button id="resetBtn" class="btn-secondary"><i class="fas fa-undo"></i> Start Over</button>
    </div>

    <!-- Progress -->
    <div id="progressArea" class="progress-wrapper hidden">
      <div class="prog-label" id="progLabel">Packing files...</div>
      <div class="progress-bar-wrap"><div class="progress-bar-fill" id="progFill"></div></div>
      <div class="prog-sub" id="progSub"></div>
    </div>

    <!-- Result -->
    <div id="resultCard" class="result-card hidden">
      <h3><i class="fas fa-check-circle" style="color:#16a34a"></i> Archive Ready to Download</h3>
      <div id="resultFiles" class="result-files"></div>
      <div class="meta-row"><span>Files packed</span><span id="resPacked">-</span></div>
      <div class="meta-row"><span>Original total size</span><span id="resOrigSize">-</span></div>
      <div class="meta-row"><span>Archive size</span><span id="resZipSize">-</span></div>
      <div class="meta-row"><span>Space saved</span><span id="resSaved">-</span></div>
      <div class="meta-row"><span>Compression level</span><span id="resLevel">-</span></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="download-big" id="dlBtn"><i class="fas fa-download"></i> Download ZIP</button>
        <button class="btn-secondary" id="packAnotherBtn" style="margin-top:1rem"><i class="fas fa-plus"></i> Pack More Files</button>
      </div>
    </div>

  </div>
</div>
   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/106.js');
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
$tool_slug = 'pdf-to-zip';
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