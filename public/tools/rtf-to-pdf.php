<?php
session_start();
require_once '../../includes/config.php';
require_once '../../includes/db.php';
require_once '../../includes/functions.php';

// Check if user is logged in
if (!isset($_SESSION['user_id'])) {
    include_once '../../includes/header.php';
    ?>
    <div style="max-width: 600px; margin: 100px auto; background: white; border-radius: 20px; padding: 40px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.1);">
        <i class="fas fa-lock" style="font-size: 60px; color: #f59e0b; margin-bottom: 20px;"></i>
        <h1>Starter Tool</h1>
        <p>This tool requires a <strong>Starter or Pro plan</strong>.</p>
        <p>Please <a href="/user/login.php">login</a> or <a href="/user/register.php">register</a> to access this tool.</p>
        <a href="/user/upgrade.php" style="display: inline-block; margin-top: 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">View Plans</a>
    </div>
    <?php
    include_once '../../includes/footer.php';
    exit;
}

// Check if user has Starter or Pro plan
$stmt = db()->prepare("SELECT p.slug FROM users u JOIN plans p ON u.plan_id = p.id WHERE u.id = ?");
$stmt->execute([$_SESSION['user_id']]);
$user_plan = $stmt->fetch();

if ($user_plan['slug'] !== 'starter' && $user_plan['slug'] !== 'pro') {
    include_once '../../includes/header.php';
    ?>
    <div style="max-width: 600px; margin: 100px auto; background: white; border-radius: 20px; padding: 40px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.1);">
        <i class="fas fa-crown" style="font-size: 60px; color: #f59e0b; margin-bottom: 20px;"></i>
        <h1>Upgrade Required</h1>
        <p>This tool requires a <strong>Starter or Pro plan</strong>.</p>
        <p>Your current plan: <strong><?php echo ucfirst($user_plan['slug']); ?></strong></p>
        <a href="/user/upgrade.php" style="display: inline-block; margin-top: 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">Upgrade Now</a>
    </div>
    <?php
    include_once '../../includes/footer.php';
    exit;
}

include_once '../../includes/header.php';
?>
<main class="main-content1" id="main-content">
   
   <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<style>
:root{
  --green:#DC2626;--green2:#FF0000;--green3:#DC2626;
  --green-light:#DC2626;--green-mid:#FF0000;--green-border:#DDD; 
  --green-accent:#4ade80;
  --text:#1f2937;--text2:#6b7280;--text3:#374151;
  --white:#ffffff;--bg:#e8f5e9;
  --shadow:0 20px 60px rgba(22,163,74,0.12);
  --radius:1.5rem;--radius-sm:0.75rem;
}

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
        
       
   .upload-section {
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

.upload-sectio:hover {
    transform: translateY(-5px);
    box-shadow: 
          0 0 0 2px #E1E1E2,
        0 0 0 14px #fff,
        0 0 0 16px #ddd;
        0 10px 30px rgba(220, 38, 38, 0.15);
    background-size: 85%;
}     

/* ── CARD WRAP ── */
.card-wrap{
  background:#fff;border-radius:0 0 var(--radius) var(--radius);
  box-shadow:var(--shadow);overflow:hidden;
}


.drop-icon-row{display:flex;align-items:center;justify-content:center;gap:18px;margin-bottom:1.2rem;flex-wrap:wrap;}
.icon-pill{
  border:2px solid var(--green-border);
  border-radius:60px;padding:14px 20px;display:flex;align-items:center;gap:8px;
  font-weight:700;font-size:.9rem;color:var(--green);
}
.icon-pill i{font-size:1.3rem;}
.arrow-pill{font-size:1.5rem;color:var(--text2);}
#drop-zone h3{font-size:1.5rem;font-weight:700;color:var(--text);margin-bottom:.5rem;}
#drop-zone p{color:var(--text2);margin-bottom:1.2rem;font-size:.92rem;}
.btn-upload{
  background:var(--green);border:none;padding:.75rem 2rem;border-radius:60px;
  font-size:1rem;font-weight:700;color:#fff;cursor:pointer;transition:all .2s;
  box-shadow:0 6px 18px rgba(22,163,74,.35);display:inline-flex;align-items:center;gap:10px;
}
.btn-upload:hover{background:var(--green2);transform:translateY(-2px);box-shadow:0 10px 24px rgba(22,163,74,.4);}
.upload-hints{display:flex;gap:16px;justify-content:center;margin-top:1.2rem;flex-wrap:wrap;}
.hint{font-size:.78rem;color:var(--text2);display:flex;align-items:center;gap:5px;}
.hint i{color:var(--green);font-size:.8rem;}
#file-input{display:none;}

/* ── EDITOR LAYOUT ── */
.editor-layout{display:none;padding:2rem;gap:1.8rem;}
.editor-layout.show{display:flex;flex-wrap:wrap;}
.preview-col{flex:2;min-width:300px;display:flex;flex-direction:column;gap:1rem;}
.settings-col{flex:1.3;min-width:270px;}

/* ── FILE INFO BAR ── */
.file-bar{
  border:1px solid var(--green-border);
  border-radius:var(--radius-sm);padding:.8rem 1.2rem;
  display:flex;align-items:center;gap:12px;flex-wrap:wrap;
}
.file-bar .file-icon-box{
  width:40px;height:40px;background:var(--green);border-radius:10px;
  display:flex;align-items:center;justify-content:center;flex-shrink:0;
}
.file-bar .file-icon-box i{color:#fff;font-size:1.1rem;}
.file-bar .file-details{flex:1;min-width:0;}
.file-bar .fname{font-weight:700;font-size:.95rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.file-bar .fmeta{font-size:.78rem;color:var(--text2);margin-top:2px;}
.btn-remove{
  background:#fee2e2;border:none;border-radius:30px;padding:6px 14px;
  cursor:pointer;color:#dc2626;font-size:.78rem;font-weight:600;transition:.15s;
  display:flex;align-items:center;gap:5px;flex-shrink:0;
}
.btn-remove:hover{background:#dc2626;color:#fff;}

/* ── SECTION TITLE ── */
.sec-title{
  font-weight:700;font-size:1.1rem;color:var(--green);
  border-left:4px solid var(--green);padding-left:.75rem;
  margin-bottom:1rem;display:flex;align-items:center;gap:8px;
}

/* ── PREVIEW AREA ── */
.preview-box{
  background:#fff;border:1.5px solid var(--green-border);
  border-radius:var(--radius-sm);overflow:auto;
  min-height:340px;max-height:520px;
  box-shadow:0 2px 12px rgba(22,163,74,.07);
}
/* A4-like page */
.preview-page{
  margin:16px auto;width:calc(100% - 40px);max-width:700px;
  background:#fff;padding:40px 48px;
  box-shadow:0 4px 24px rgba(0,0,0,.1);border-radius:4px;
  min-height:400px;font-size:13px;line-height:1.6;color:#1a1a1a;
}

/* ── SETTINGS PANEL ── */
.settings-panel{
  border:1.5px solid var(--green-border);
  border-radius:var(--radius);padding:1.4rem;position:sticky;top:1rem;
  display:flex;flex-direction:column;gap:1rem;
}
.field{display:flex;flex-direction:column;gap:5px;}
.field label{font-size:.8rem;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:.04em;}
select,input[type=number]{
  background:#fff;border:1.5px solid var(--green-border);
  border-radius:var(--radius-sm);padding:.6rem .9rem;
  font-size:.88rem;color:var(--text);font-family:inherit;
  outline:none;cursor:pointer;transition:border-color .15s;
  appearance:none;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236b7280' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:right 12px center;padding-right:32px;
}
select:focus,input[type=number]:focus{border-color:var(--green);}
input[type=number]{background-image:none;padding-right:.9rem;}

.toggle-row{
  display:flex;align-items:center;justify-content:space-between;
  background:#fff;border:1px solid var(--green-border);border-radius:var(--radius-sm);
  padding:.7rem 1rem;gap:10px;
}
.toggle-info .t-label{font-size:.88rem;font-weight:600;color:var(--text);}
.toggle-info .t-sub{font-size:.76rem;color:var(--text2);margin-top:2px;}
.switch{position:relative;width:38px;height:21px;flex-shrink:0;}
.switch input{opacity:0;width:0;height:0;}
.sw-track{
  position:absolute;inset:0;background:#d1d5db;border-radius:10px;
  cursor:pointer;transition:.2s;
}
.sw-track::before{
  content:'';position:absolute;width:15px;height:15px;
  left:3px;top:3px;background:#fff;border-radius:50%;transition:.2s;
}
.switch input:checked+.sw-track{background:var(--green);}
.switch input:checked+.sw-track::before{transform:translateX(17px);}

.divider{border:none;border-top:1px solid var(--green-border);margin:.2rem 0;}

/* ── STATS ROW ── */
.stats-row{
  display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:.3rem;
}
.stat-box{
  background:#fff;border:1px solid var(--green-border);border-radius:.75rem;
  padding:.75rem;text-align:center;
}
.stat-box .sv{font-family:monospace;font-size:1.15rem;font-weight:800;color:var(--green);}
.stat-box .sl{font-size:.72rem;color:var(--text2);margin-top:2px;}

/* ── CONVERT BUTTON ── */
.btn-convert{
  width:100%;padding:.9rem;border:none;border-radius:var(--radius-sm);
  background:linear-gradient(135deg,var(--green),var(--green2));
  color:#fff;font-size:1rem;font-weight:800;cursor:pointer;
  box-shadow:0 6px 20px rgba(22,163,74,.35);transition:all .2s;
  display:flex;align-items:center;justify-content:center;gap:10px;
}
.btn-convert:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 10px 28px rgba(22,163,74,.45);}
.btn-convert:disabled{opacity:.55;cursor:not-allowed;transform:none;}

.btn-another{
  width:100%;padding:.75rem;border:2px solid var(--green);border-radius:var(--radius-sm);
  background:transparent;color:var(--green);font-size:.92rem;font-weight:700;cursor:pointer;
  transition:all .2s;display:none;align-items:center;justify-content:center;gap:8px;
}
.btn-another:hover{background:var(--green-mid);}
.btn-another.show{display:flex;}

/* ── PROGRESS ── */
.progress-wrap{display:none;margin-top:.5rem;}
.progress-wrap.show{display:block;}
.progress-track{height:8px;background:#e5e7eb;border-radius:4px;overflow:hidden;margin:8px 0;}
.progress-fill{height:100%;background:linear-gradient(90deg,var(--green-accent),var(--green));border-radius:4px;width:0%;transition:width .3s;}
.progress-label{font-size:.82rem;color:var(--text2);display:flex;align-items:center;gap:6px;}
.progress-label .spin{
  width:14px;height:14px;border:2px solid #d1fae5;border-top-color:var(--green);
  border-radius:50%;animation:spin .8s linear infinite;display:inline-block;flex-shrink:0;
}
@keyframes spin{to{transform:rotate(360deg);}}

/* ── RESULT BANNER ── */
.result-banner{
  display:none;background:linear-gradient(135deg,#f0fdf4,#dcfce7);
  border:2px solid var(--green-border);border-radius:var(--radius-sm);
  padding:1rem 1.2rem;align-items:center;gap:12px;margin-top:.5rem;
}
.result-banner.show{display:flex;}
.result-icon{
  width:42px;height:42px;background:var(--green);border-radius:50%;
  display:flex;align-items:center;justify-content:center;flex-shrink:0;
}
.result-icon i{color:#fff;font-size:1.1rem;}
.result-text h4{font-size:1rem;font-weight:700;color:var(--green3);}
.result-text p{font-size:.8rem;color:var(--text2);margin-top:2px;}

/* ── LOG ── */
.log-area{
  background:#f8f9fa;border:1px solid #e5e7eb;border-radius:.5rem;
  padding:.75rem;font-size:.75rem;color:#555;max-height:100px;overflow-y:auto;
  font-family:monospace;margin-top:.4rem;
}
.log-area .lok{color:#16a34a;} .log-area .lwarn{color:#d97706;} .log-area .lerr{color:#dc2626;}

/* ── TOAST ── */
#toast{
  position:fixed;bottom:24px;right:24px;
  background:#1f2937;color:#fff;
  padding:.8rem 1.4rem;border-radius:12px;font-size:.88rem;font-weight:600;
  box-shadow:0 8px 28px rgba(0,0,0,.2);z-index:9999;
  opacity:0;transform:translateY(10px);transition:all .3s;pointer-events:none;
  display:flex;align-items:center;gap:8px;
}
#toast.show{opacity:1;transform:translateY(0);}
#toast.error{background:#dc2626;}
#toast.success{background:var(--green);}

/* ── RESPONSIVE ── */
@media(max-width:768px){
  body{padding:1rem .75rem;}
  .preview-page{padding:24px 20px;}
  .stats-row{grid-template-columns:1fr 1fr;}
}
</style>


<div class="card">
  <!-- HEADER -->
  <div class="headert">
    <div class="headert-left">
      <h1><i class="fa-solid fa-file-pdf"></i> RTF to PDF Converter</h1>
      <p>Real RTF parsing — bold, italic, underline, colors, font sizes, alignment & more</p>
    </div>
    
  </div>

  <div class="main-content">
    <div class="upload-section" id="upload-section">
      <div id="drop-zone">
        <div class="drop-icon-row">
          <div class="icon-pill"><i class="fa-solid fa-file-lines"></i> RTF</div>
          <span class="arrow-pill"><i class="fa-solid fa-arrow-right"></i></span>
          <div class="icon-pill"><i class="fa-solid fa-file-pdf"></i> PDF</div>
        </div>
        <h3>Drop your RTF file here</h3>
        <p>Supports rich formatting — bold, italic, colors, tables, headings & more</p>
        <button class="btn-upload" id="select-btn"><i class="fa-solid fa-folder-open"></i> Browse RTF File</button>
        <div class="upload-hints">
          <span class="hint"><i class="fa-solid fa-check-circle"></i> Bold & Italic</span>
          <span class="hint"><i class="fa-solid fa-check-circle"></i> Font Sizes & Colors</span>
          <span class="hint"><i class="fa-solid fa-check-circle"></i> Alignment</span>
          <span class="hint"><i class="fa-solid fa-check-circle"></i> Underline & Strikethrough</span>
          <span class="hint"><i class="fa-solid fa-check-circle"></i> Lists</span>
          <span class="hint"><i class="fa-solid fa-check-circle"></i> Multi-page</span>
        </div>
      </div>
      <input type="file" id="file-input" accept=".rtf,application/rtf,text/rtf"/>
    </div>

    <!-- EDITOR LAYOUT -->
    <div class="editor-layout" id="editor-layout">

      <!-- LEFT: PREVIEW -->
      <div class="preview-col">
        <div class="sec-title"><i class="fa-solid fa-eye"></i> Live Preview</div>

        <div class="file-bar" id="file-bar">
          <div class="file-icon-box"><i class="fa-solid fa-file-lines"></i></div>
          <div class="file-details">
            <div class="fname" id="bar-fname">—</div>
            <div class="fmeta" id="bar-fmeta">—</div>
          </div>
          <button class="btn-remove" id="remove-btn"><i class="fa-solid fa-trash"></i> Remove</button>
        </div>

        <div class="stats-row" id="stats-row">
          <div class="stat-box"><div class="sv" id="stat-chars">0</div><div class="sl">Characters</div></div>
          <div class="stat-box"><div class="sv" id="stat-words">0</div><div class="sl">Words</div></div>
          <div class="stat-box"><div class="sv" id="stat-pages-est">1</div><div class="sl">Est. Pages</div></div>
        </div>

        <div class="preview-box">
          <div class="preview-page" id="preview-page"></div>
        </div>
      </div>

      <!-- RIGHT: SETTINGS -->
      <div class="settings-col">
        <div class="settings-panel">
          <div class="sec-title" style="margin-bottom:.3rem"><i class="fa-solid fa-sliders"></i> PDF Settings</div>

          <div class="field">
            <label><i class="fa-solid fa-file"></i> Page Size</label>
            <select id="s-pagesize">
              <option value="a4">A4 (210 × 297 mm)</option>
              <option value="letter">Letter (8.5 × 11 in)</option>
              <option value="a3">A3 (297 × 420 mm)</option>
              <option value="a5">A5 (148 × 210 mm)</option>
              <option value="legal">Legal (8.5 × 14 in)</option>
            </select>
          </div>

          <div class="field">
            <label><i class="fa-solid fa-rotate"></i> Orientation</label>
            <select id="s-orient">
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
          </div>

          <div class="field">
            <label><i class="fa-solid fa-text-height"></i> Base Font Size</label>
            <select id="s-fontsize">
              <option value="9">9 pt — Compact</option>
              <option value="10">10 pt — Small</option>
              <option value="11" selected>11 pt — Default</option>
              <option value="12">12 pt — Standard</option>
              <option value="13">13 pt — Comfortable</option>
              <option value="14">14 pt — Large</option>
            </select>
          </div>

          <div class="field">
            <label><i class="fa-solid fa-font"></i> PDF Font</label>
            <select id="s-font">
              <option value="times">Times New Roman</option>
              <option value="helvetica" selected>Helvetica (Sans)</option>
              <option value="courier">Courier (Mono)</option>
            </select>
          </div>

          <div class="field">
            <label><i class="fa-solid fa-arrows-up-down"></i> Line Spacing</label>
            <select id="s-spacing">
              <option value="1.0">Single (1.0×)</option>
              <option value="1.15" selected>Slight (1.15×)</option>
              <option value="1.5">One-and-Half (1.5×)</option>
              <option value="2.0">Double (2.0×)</option>
            </select>
          </div>

          <div class="field">
            <label><i class="fa-solid fa-ruler-horizontal"></i> Margins (mm)</label>
            <input type="number" id="s-margin" value="20" min="5" max="50"/>
          </div>

          <hr class="divider"/>

          <div class="toggle-row">
            <div class="toggle-info">
              <div class="t-label">Preserve Colors</div>
              <div class="t-sub">Keep RTF text colors in PDF</div>
            </div>
            <label class="switch"><input type="checkbox" id="t-colors" checked/><span class="sw-track"></span></label>
          </div>

          <div class="toggle-row">
            <div class="toggle-info">
              <div class="t-label">Add Document Title</div>
              <div class="t-sub">Insert filename as header</div>
            </div>
            <label class="switch"><input type="checkbox" id="t-title"/><span class="sw-track"></span></label>
          </div>

          <div class="toggle-row">
            <div class="toggle-info">
              <div class="t-label">Page Numbers</div>
              <div class="t-sub">Show page N of M in footer</div>
            </div>
            <label class="switch"><input type="checkbox" id="t-pagenums" checked/><span class="sw-track"></span></label>
          </div>

          <div class="toggle-row">
            <div class="toggle-info">
              <div class="t-label">Timestamp Footer</div>
              <div class="t-sub">Add conversion date to PDF</div>
            </div>
            <label class="switch"><input type="checkbox" id="t-timestamp"/><span class="sw-track"></span></label>
          </div>

          <hr class="divider"/>

          <!-- PROGRESS -->
          <div class="progress-wrap" id="prog-wrap">
            <div class="progress-label"><span class="spin"></span><span id="prog-text">Processing…</span></div>
            <div class="progress-track"><div class="progress-fill" id="prog-fill"></div></div>
          </div>

          <!-- RESULT BANNER -->
          <div class="result-banner" id="result-banner">
            <div class="result-icon"><i class="fa-solid fa-check"></i></div>
            <div class="result-text">
              <h4>PDF Ready!</h4>
              <p id="result-desc">Download started automatically.</p>
            </div>
          </div>

          <div class="log-area" id="log-area" style="display:none"></div>

          <button class="btn-convert" id="convert-btn"><i class="fa-solid fa-file-export"></i> Convert to PDF</button>
          <button class="btn-another" id="another-btn"><i class="fa-solid fa-rotate-left"></i> Convert Another File</button>
        </div>
      </div>

    </div>
  </div>
</div>

<div id="toast"></div></div>
<script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/24.js');
echo $js_content;
?>
</script>
    </main> 
 <?php
// Get tool content from database
$tool_slug = rtf-to-pdf';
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