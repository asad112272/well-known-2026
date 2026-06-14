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
  
<style>


.app{
  max-width:90%;
  width:100%;
  margin:50px auto;
  background:white;
  border-radius:2rem;
  box-shadow:0 20px 40px rgba(220,38,38,0.15);
  overflow:hidden;
}

/* ── Header ── */
.headert{
  background:#dc2626;
  padding:1rem 2rem;
  color:white;
  text-align:center;
}
.headert h1{
  font-weight:700;font-size:1.75rem;
  display:flex;align-items:center;justify-content:center;gap:12px;
}
.headert p{opacity:.9;margin-top:6px;font-size:.9rem}
.format-badges{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}
.format-badge{
  background:rgba(255,255,255,.2);
  padding:4px 12px;border-radius:20px;
  font-size:.7rem;font-weight:500;
  display:inline-flex;align-items:center;gap:5px;
}

/* ── Grid ── */
.main-content{
  padding:2rem;
  display:grid;
  grid-template-columns:340px 1fr;
  gap:1.5rem;
  align-items:start;
}

/* ══════════ SIDEBAR ══════════ */
.sidebar{}

/* Upload zone */
.upload-area{
  background:#fef2f2;
  border:3px dashed #f87171;
  border-radius:1.5rem;
  padding:2.2rem 1.5rem;
  text-align:center;
  cursor:pointer;
  transition:all .3s;
  display:flex;flex-direction:column;align-items:center;
}
.upload-area:hover{background:#fee2e2;border-color:#dc2626}
.upload-area.hover{background:#fee2e2;border-color:#dc2626;transform:scale(.98)}

/* icon stack */
.upload-icon-stack{position:relative;width:72px;height:72px;margin:0 auto .9rem}
.icon-bg{
  width:66px;height:66px;background:#fee2e2;border-radius:50%;
  display:flex;align-items:center;justify-content:center;
  position:absolute;top:0;left:0;
}
.icon-bg i{font-size:1.7rem;color:#dc2626}
.icon-badge{
  position:absolute;bottom:0;right:0;
  background:#dc2626;color:white;
  font-size:.5rem;font-weight:800;
  padding:3px 6px;border-radius:7px;
  letter-spacing:.04em;border:2px solid white;
}

.upload-area h3{font-size:.95rem;font-weight:700;color:#1f2937;margin-bottom:3px}
.upload-area p{font-size:.78rem;color:#9ca3af}

.btn-choose{
  background:#dc2626;border:none;
  padding:.6rem 1.3rem;border-radius:40px;
  font-size:.83rem;font-weight:600;color:white;
  cursor:pointer;transition:all .2s;
  display:inline-flex;align-items:center;gap:7px;margin-top:.9rem;
}
.btn-choose:hover{background:#b91c1c;transform:translateY(-1px)}
.drag-hint{
  display:flex;align-items:center;gap:5px;
  margin-top:.7rem;font-size:.7rem;color:#d1d5db;font-weight:500;
}
.drag-hint::before,.drag-hint::after{content:'';flex:1;height:1px;background:#f3f4f6}

/* Settings panel */
.settings-panel{
  margin-top:1rem;
  border:1px solid #fecaca;border-radius:1rem;overflow:hidden;
}
.settings-header{
  background:#fee2e2;border-bottom:1px solid #fecaca;
  padding:8px 13px;font-size:.72rem;font-weight:800;
  color:#dc2626;display:flex;align-items:center;gap:5px;
  text-transform:uppercase;letter-spacing:.05em;
}
.settings-body{padding:.9rem 1rem;display:flex;flex-direction:column;gap:.75rem}
.setting-group{display:flex;flex-direction:column;gap:4px}
.setting-group label{font-size:.7rem;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.04em}
.setting-group input[type=text]{
  width:100%;padding:.45rem .75rem;border-radius:8px;
  border:1px solid #fecaca;background:white;
  font-size:.83rem;color:#1f2937;
  transition:all .2s;
}
.setting-group input[type=text]:focus{outline:none;border-color:#dc2626;box-shadow:0 0 0 2px rgba(220,38,38,.1)}
.setting-group input::placeholder{color:#d1d5db}

/* Progress */
.progress-wrap{margin-top:1rem}
.prog-label{font-size:.72rem;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.04em;margin-bottom:5px}
.progress-bar{height:8px;background:#fee2e2;border-radius:999px;overflow:hidden}
.progress-fill{height:100%;width:0%;background:linear-gradient(90deg,#dc2626,#f87171);border-radius:999px;transition:width .4s ease}
.step-text{font-size:.72rem;color:#9ca3af;font-weight:500;margin-top:5px}

/* Action row */
.action-row{display:flex;gap:8px;margin-top:1rem}
.btn-convert{
  flex:1;background:#dc2626;color:white;border:none;
  padding:.8rem 1rem;border-radius:40px;
  font-size:.9rem;font-weight:700;cursor:pointer;transition:all .2s;
  display:flex;align-items:center;justify-content:center;gap:7px;
}
.btn-convert:hover:not([disabled]){background:#b91c1c;transform:translateY(-1px);box-shadow:0 6px 18px rgba(220,38,38,.3)}
.btn-convert[disabled]{background:#fca5a5;cursor:not-allowed;transform:none;box-shadow:none}
.btn-reset{
  background:white;color:#dc2626;
  border:1.5px solid #fecaca;
  padding:.8rem 1rem;border-radius:40px;
  font-size:.85rem;font-weight:700;cursor:pointer;transition:all .2s;
  display:flex;align-items:center;justify-content:center;gap:6px;
  white-space:nowrap;
}
.btn-reset:hover{background:#fef2f2;border-color:#f87171}

/* Trust badges */
.trust-row{display:flex;justify-content:center;gap:10px;margin-top:1.2rem;flex-wrap:wrap}
.trust-badge{display:flex;align-items:center;gap:5px;background:#fef2f2;padding:5px 12px;border-radius:30px;color:#dc2626;font-size:.72rem;font-weight:600}

/* Toast */
.toast-wrap{position:fixed;right:20px;top:20px;z-index:9999;display:flex;flex-direction:column;gap:8px}
.toast{
  background:white;border-radius:12px;padding:10px 14px;
  box-shadow:0 6px 24px rgba(0,0,0,.1);min-width:220px;
  border-left:4px solid #dc2626;
  display:flex;align-items:center;gap:9px;
  animation:slideIn .3s ease;
}
.toast.success{border-left-color:#16a34a}
.toast.error{border-left-color:#dc2626}
.toast .text{font-size:.82rem;font-weight:600;color:#1f2937}
@keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}

/* ══════════ PREVIEW COLUMN ══════════ */
.preview-col{}

.preview-topbar{
  display:flex;justify-content:space-between;align-items:center;
  margin-bottom:.8rem;
}
.preview-title{font-size:.95rem;font-weight:700;color:#1f2937;display:flex;align-items:center;gap:6px}
.preview-title i{color:#dc2626}
.preview-action-btns{display:flex;gap:7px}
.btn-prev-action{
  background:#fef2f2;color:#dc2626;
  border:1px solid #fecaca;
  padding:.45rem .95rem;border-radius:8px;
  font-size:.75rem;font-weight:600;cursor:pointer;transition:all .2s;
  display:flex;align-items:center;gap:5px;
}
.btn-prev-action:hover{background:#fee2e2;border-color:#f87171}

/* Preview card */
.preview-wrap{
  border:1px solid #fecaca;border-radius:1.2rem;
  overflow:hidden;background:#f3f4f6;
}
.preview-inner-bar{
  background:#fee2e2;border-bottom:1px solid #fecaca;
  padding:7px 14px;display:flex;align-items:center;gap:8px;
}
.pib-dots{display:flex;gap:5px}
.pib-dot{width:10px;height:10px;border-radius:50%}
.pib-label{font-size:.72rem;font-weight:600;color:#dc2626;margin-left:4px}

.preview-scroll{
  overflow-y:auto;max-height:600px;
  padding:20px;background:#e5e7eb;
}

/* This is the actual #preview div — keep original ID */
#preview{
  padding:28px 34px;
  max-width:700px;
  margin:0 auto;
  background:white;
  border-radius:8px;
  box-shadow:0 4px 20px rgba(0,0,0,.1);
  font-size:14px;line-height:1.75;color:#1f2937;
  min-height:420px;
}
#preview img{max-width:100%;height:auto;display:block;border-radius:4px;margin:8px 0}
#preview table{width:100%;border-collapse:collapse;margin:10px 0;font-size:13px}
#preview table td,
#preview table th{border:1px solid #e5e7eb;padding:7px 11px}
#preview table th{background:#fef2f2;font-weight:700;color:#dc2626}
#preview h1,#preview h2,#preview h3{color:#1f2937;margin:14px 0 6px}
#preview p{margin:6px 0}

.preview-footer-bar{
  padding:8px 14px;background:white;
  border-top:1px solid #fecaca;
  font-size:.72rem;color:#9ca3af;font-weight:500;
  display:flex;align-items:center;gap:5px;
}

@media(max-width:900px){
  .main-content{grid-template-columns:1fr}
  .preview-col{order:-1}
}
@media(max-width:480px){
  .main-content{padding:1.2rem}
  .action-row{flex-direction:column}
}
</style>

<div class="app">

  <!-- ── Header ── -->
  <div class="headert">
    <h1><i class="fas fa-file-word"></i> DOCX to PDF</h1>
    <p>Convert Word documents to PDF with live preview, headers &amp; footers — runs entirely in your browser</p>
    
  </div>

  <div class="main-content">

    <!-- ══════════ SIDEBAR ══════════ -->
    <div class="sidebar">

      <!-- Upload zone — same id="drop" as original -->
      <div id="drop" class="upload-area">
        <div class="upload-icon-stack">
          <div class="icon-bg"><i class="fas fa-file-word"></i></div>
          <span class="icon-badge">DOCX</span>
        </div>
        <h3>Drop your Word file here</h3>
        <p>Microsoft Word .docx files supported</p>
        <button class="btn-choose" onclick="event.stopPropagation();document.getElementById('fileInput').click()">
          <i class="fas fa-folder-open"></i> Choose File
        </button>
        <div class="drag-hint">or drag &amp; drop</div>
        <!-- original file input — same id -->
        <input id="fileInput" type="file" accept=".docx" style="display:none">
      </div>

      <!-- Settings panel — same ids: headerText, footerText -->
      <div class="settings-panel">
        <div class="settings-header"><i class="fas fa-sliders-h"></i> Document Options</div>
        <div class="settings-body">
          <div class="setting-group">
            <label>Header (optional)</label>
            <input id="headerText" type="text" placeholder="Header text for each page">
          </div>
          <div class="setting-group">
            <label>Footer (optional)</label>
            <input id="footerText" type="text" placeholder="Footer / Page {page} of {total}">
          </div>
        </div>
      </div>

      <!-- Progress — same ids: progressFill, stepText -->
      <div class="progress-wrap">
        <div class="prog-label">Progress</div>
        <div class="progress-bar">
          <div id="progressFill" class="progress-fill"></div>
        </div>
        <div id="stepText" class="step-text">Idle</div>
      </div>

      <!-- Action buttons — same ids: convert, reset -->
      <div class="action-row">
        <button id="convert" class="btn-convert" disabled>
          <i class="fas fa-file-pdf"></i> Convert to PDF
        </button>
        <button id="reset" class="btn-reset">
          <i class="fas fa-rotate-left"></i> Reset
        </button>
      </div>

     
    </div>

    <!-- ══════════ PREVIEW COLUMN ══════════ -->
    <div class="preview-col">

      <div class="preview-topbar">
        <div class="preview-title"><i class="fas fa-eye"></i> Live Preview</div>
        <div class="preview-action-btns">
          <!-- same ids: openPreview, downloadHtml -->
          <button id="openPreview" class="btn-prev-action"><i class="fas fa-expand"></i> Open</button>
          <button id="downloadHtml" class="btn-prev-action"><i class="fas fa-download"></i> HTML</button>
        </div>
      </div>

      <div class="preview-wrap">
        <div class="preview-inner-bar">
          <div class="pib-dots">
            <div class="pib-dot" style="background:#ef4444"></div>
            <div class="pib-dot" style="background:#f59e0b"></div>
            <div class="pib-dot" style="background:#22c55e"></div>
          </div>
          <span class="pib-label">document preview</span>
        </div>

        <div class="preview-scroll">
          <!-- original id="preview" div — untouched -->
          <div id="preview">Converted HTML preview will appear here.</div>
        </div>

        <div class="preview-footer-bar">
          <i class="fas fa-lock" style="color:#fca5a5"></i>
          Client-side conversion — your files never leave your device.
        </div>
      </div>

    </div>

  </div><!-- /main-content -->
</div><!-- /app -->

<!-- Toast container — same id: toasts -->
<div id="toasts" class="toast-wrap"></div>

<!-- ── ORIGINAL SCRIPTS — ZERO CHANGES ── -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.4.17/mammoth.browser.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/31.js');
echo $js_content;
?>
</script>
    </main> 
   
<?php
// Get tool content from database
$tool_slug = 'word-to-pdf';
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