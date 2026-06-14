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
.stats-bar{background:#fee2e2;padding:10px 15px;border-radius:10px;margin-bottom:1rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
.stats-item{font-size:.82rem;color:#b91c1c;font-weight:500;display:flex;align-items:center;gap:5px}

/* ── Editor Layout ───────────────────────────────────────────────────────── */
.editor-layout{display:flex;gap:1.5rem;flex-wrap:wrap;margin-top:1rem}
.preview-section{flex:2;min-width:300px}
.settings-section{flex:1;min-width:260px;background:#fef2f2;border-radius:1.5rem;padding:1.5rem;height:fit-content;position:sticky;top:1rem}
.section-title{font-weight:700;font-size:1.15rem;color:#dc2626;margin-bottom:1rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}

/* ── Preview Pane ─────────────────────────────────────────────────────────── */
.preview-shell{background:#d1d5db;border-radius:1rem;padding:1.2rem;min-height:420px}
.ebook-page{background:white;border-radius:.5rem;box-shadow:0 4px 24px rgba(0,0,0,.15);padding:2.5rem 2.8rem;min-height:380px;position:relative;overflow:hidden;max-height:500px;overflow-y:auto}
.ebook-page::before{content:'';position:absolute;top:0;left:0;right:0;height:4px;background:#dc2626;border-radius:.5rem .5rem 0 0}
.ebook-page::-webkit-scrollbar{width:5px}
.ebook-page::-webkit-scrollbar-thumb{background:#fecaca;border-radius:4px}

/* Content styles */
.ebook-content{line-height:1.75;color:#1f2937;font-size:.92rem}
.ebook-content h1{font-size:1.6rem;font-weight:800;color:#111;margin:0 0 1rem;line-height:1.2;padding-bottom:.5rem;border-bottom:2px solid #fee2e2}
.ebook-content h2{font-size:1.2rem;font-weight:700;color:#dc2626;margin:1.4rem 0 .5rem}
.ebook-content h3{font-size:1rem;font-weight:700;color:#374151;margin:1rem 0 .4rem}
.ebook-content p{margin:0 0 .8rem}
.ebook-content .chapter-divider{text-align:center;color:#fca5a5;margin:1.5rem 0;font-size:.8rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;display:flex;align-items:center;gap:10px}
.ebook-content .chapter-divider::before,.ebook-content .chapter-divider::after{content:'';flex:1;height:1px;background:#fee2e2}
.ebook-content .page-ref{display:inline-flex;align-items:center;gap:4px;background:#fef2f2;border:1px solid #fecaca;border-radius:5px;padding:1px 7px;font-size:.7rem;color:#dc2626;font-weight:700;margin:0 3px}

/* Chapter list preview */
.chapter-list{display:flex;flex-direction:column;gap:5px;margin-top:.8rem;max-height:200px;overflow-y:auto}
.chapter-list::-webkit-scrollbar{width:4px}
.chapter-list::-webkit-scrollbar-thumb{background:#fecaca;border-radius:4px}
.chapter-item{background:white;border:1px solid #fecaca;border-radius:8px;padding:6px 10px;display:flex;align-items:center;gap:8px;font-size:.78rem;cursor:pointer;transition:all .15s}
.chapter-item:hover{border-color:#f87171;background:#fef2f2}
.chapter-item.active{border-color:#dc2626;background:#fef2f2}
.chapter-item .ch-num{background:#dc2626;color:white;font-size:.6rem;font-weight:800;width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.chapter-item .ch-title{flex:1;font-weight:600;color:#374151;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chapter-item .ch-pages{color:#9ca3af;font-size:.68rem;flex-shrink:0}

/* Empty state */
.preview-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:320px;gap:.8rem;color:#9ca3af}
.preview-empty i{font-size:2.2rem;color:#fca5a5}

/* ── Settings ────────────────────────────────────────────────────────────── */
.setting-group{margin-bottom:1rem}
.setting-group label{font-weight:600;display:block;margin-bottom:.4rem;color:#1f2937;font-size:.82rem}
select,input[type=text],input[type=number]{width:100%;padding:.6rem .8rem;border-radius:10px;border:1px solid #fecaca;background:white;font-size:.85rem;outline:none;transition:border-color .2s}
select:focus,input:focus{border-color:#dc2626}
.toggle-row{display:flex;align-items:center;gap:10px;margin-bottom:.45rem}
.toggle-row span{flex:1;font-size:.81rem;color:#374151;font-weight:500}
.tog{position:relative;width:34px;height:19px;flex-shrink:0}
.tog input{opacity:0;width:0;height:0}
.tog-sl{position:absolute;inset:0;background:#fecaca;border-radius:20px;cursor:pointer;transition:background .2s}
.tog-sl::before{content:'';position:absolute;width:13px;height:13px;left:3px;top:3px;background:white;border-radius:50%;transition:transform .2s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.tog input:checked+.tog-sl{background:#dc2626}
.tog input:checked+.tog-sl::before{transform:translateX(15px)}

/* Cover preview */
.cover-preview{background:linear-gradient(135deg,#dc2626,#991b1b);border-radius:10px;padding:1.5rem 1rem;text-align:center;margin-bottom:.8rem;position:relative;overflow:hidden;min-height:100px}
.cover-preview::before{content:'';position:absolute;top:-20px;right:-20px;width:80px;height:80px;border-radius:50%;background:rgba(255,255,255,.08)}
.cover-preview::after{content:'';position:absolute;bottom:-15px;left:-10px;width:60px;height:60px;border-radius:50%;background:rgba(255,255,255,.06)}
.cover-title{color:white;font-size:.9rem;font-weight:800;line-height:1.3;position:relative;z-index:1;word-break:break-word}
.cover-author{color:rgba(255,255,255,.7);font-size:.7rem;margin-top:.4rem;position:relative;z-index:1}
.cover-icon{color:rgba(255,255,255,.25);font-size:2rem;margin-bottom:.5rem;position:relative;z-index:1}

.btn-convert{background:#dc2626;width:100%;padding:.9rem;border:none;border-radius:50px;font-size:1rem;font-weight:700;color:white;margin-top:.5rem;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:10px}
.btn-convert:hover:not(:disabled){background:#b91c1c;transform:translateY(-2px)}
.btn-convert:disabled{background:#fca5a5;cursor:not-allowed;transform:none}
.btn-secondary{background:#fef2f2;color:#dc2626;padding:.65rem 1.1rem;border:1px solid #fecaca;border-radius:50px;font-size:.83rem;font-weight:600;cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:7px;width:100%;justify-content:center;margin-top:.6rem}
.btn-secondary:hover{background:#fee2e2}

/* ── Progress ────────────────────────────────────────────────────────────── */
.progress-wrapper{margin-top:1rem;background:#fee2e2;border-radius:1rem;padding:1rem;text-align:center}
.progress-bar-track{background:#fecaca;border-radius:20px;height:8px;overflow:hidden;margin:10px 0 6px}
.progress-bar-fill{height:100%;background:linear-gradient(90deg,#dc2626,#ef4444);border-radius:20px;transition:width .4s ease;width:0%}
.progress-pct{font-size:.85rem;font-weight:800;color:#dc2626}
.progress-msg{font-size:.78rem;color:#b91c1c;font-weight:500;margin-top:3px}
.progress-steps{display:flex;gap:6px;justify-content:center;margin-top:.7rem;flex-wrap:wrap}
.pstep{font-size:.65rem;font-weight:700;padding:3px 9px;border-radius:20px;background:white;border:1px solid #fecaca;color:#9ca3af;transition:all .3s}
.pstep.done{background:#dcfce7;border-color:#86efac;color:#15803d}
.pstep.active{background:#dc2626;border-color:#dc2626;color:white;animation:pulse-step .8s ease infinite}
@keyframes pulse-step{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}

/* ── Toast ───────────────────────────────────────────────────────────────── */
.toast-message{position:fixed;bottom:28px;right:28px;background:#1f2937;color:white;padding:11px 22px;border-radius:60px;z-index:9999;display:flex;align-items:center;gap:9px;font-size:.88rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}

/* ── Utilities ───────────────────────────────────────────────────────────── */
.hidden{display:none!important}
.divider{height:1px;background:#fee2e2;margin:.7rem 0}
@media(max-width:720px){
  .editor-layout{flex-direction:column}
  .main-content{padding:1rem}
  .header h1{font-size:1.3rem}
  .ebook-page{padding:1.5rem 1.2rem}
}
</style>

<div class="card">

  <!-- ── Header ── -->
  <div class="headert">
    <h1><i class="fas fa-book-open"></i> PDF to EPUB Converter</h1>
    <p>Extract text from any PDF and build a clean, readable EPUB e-book — 100% in your browser</p>
   
  </div>

  <div class="main-content">

    <!-- ── Upload ── -->
    <div id="uploadWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-book-open" style="font-size:30px;color:#dc2626"></i></div>
        </div>
        <h3 style="font-size:1.15rem;color:#1f2937;margin-bottom:.4rem">Drop your PDF here to convert to EPUB</h3>
        <p style="color:#6b7280;font-size:.88rem">Text is extracted, chapters are detected automatically, a valid EPUB is built</p>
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
        <span class="stats-item"><i class="fas fa-list"></i> <span id="statChapters">0</span> chapters</span>
        <span class="stats-item"><i class="fas fa-align-left"></i> <span id="statWords">0</span> words</span>
      </div>

      <div class="editor-layout">

        <!-- ── Preview ── -->
        <div class="preview-section">
          <div style="font-weight:700;font-size:.92rem;color:#374151;display:flex;align-items:center;gap:7px;margin-bottom:.6rem">
            <i class="fas fa-eye" style="color:#dc2626"></i> EPUB Preview
            <span style="font-size:.75rem;color:#9ca3af;font-weight:400">— how your e-book will look</span>
          </div>

          <!-- Chapter tabs -->
          <div id="chapterTabs" style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:.7rem"></div>

          <div class="preview-shell">
            <div class="ebook-page">
              <div class="ebook-content" id="epubPreview">
                <div class="preview-empty">
                  <i class="fas fa-book-open"></i>
                  <p>EPUB preview will appear here</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Chapter list -->
          <div style="margin-top:.8rem">
            <div style="font-size:.78rem;font-weight:700;color:#9ca3af;margin-bottom:.4rem;text-transform:uppercase;letter-spacing:.05em">
              <i class="fas fa-list" style="color:#dc2626;margin-right:5px"></i>Table of Contents
            </div>
            <div class="chapter-list" id="chapterList"></div>
          </div>
        </div>

        <!-- ── Settings ── -->
        <div class="settings-section">
          <div class="section-title"><i class="fas fa-sliders-h"></i> EPUB Settings</div>

          <!-- Cover preview -->
          <div class="cover-preview" id="coverPreview">
            <div class="cover-icon"><i class="fas fa-book"></i></div>
            <div class="cover-title" id="coverTitleEl">Book Title</div>
            <div class="cover-author" id="coverAuthorEl">Author Name</div>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-heading"></i> Book Title</label>
            <input type="text" id="bookTitle" placeholder="Auto-detected from PDF…">
          </div>

          <div class="setting-group">
            <label><i class="fas fa-user"></i> Author</label>
            <input type="text" id="bookAuthor" placeholder="Author name" value="Unknown Author">
          </div>

          <div class="setting-group">
            <label><i class="fas fa-language"></i> Language</label>
            <select id="bookLang">
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="it">Italian</option>
              <option value="pt">Portuguese</option>
              <option value="ar">Arabic</option>
              <option value="zh">Chinese</option>
              <option value="ja">Japanese</option>
              <option value="ko">Korean</option>
              <option value="ur">Urdu</option>
            </select>
          </div>

          <div class="divider"></div>

          <div class="setting-group">
            <label><i class="fas fa-layer-group"></i> Chapter Detection</label>
            <select id="chapterMode">
              <option value="auto">Auto (detect headings)</option>
              <option value="page">One chapter per page</option>
              <option value="5pages">Every 5 pages</option>
              <option value="10pages">Every 10 pages</option>
              <option value="single">Single chapter (all pages)</option>
            </select>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-text-height"></i> Font Size</label>
            <select id="epubFont">
              <option value="small">Small</option>
              <option value="medium" selected>Medium</option>
              <option value="large">Large</option>
            </select>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-palette"></i> Theme</label>
            <select id="epubTheme">
              <option value="light">Light (white background)</option>
              <option value="sepia">Sepia (warm tones)</option>
              <option value="paper">Paper (off-white)</option>
            </select>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-toggle-on"></i> Options</label>
            <div class="toggle-row">
              <span>Include Table of Contents</span>
              <label class="tog"><input type="checkbox" id="optTOC" checked><span class="tog-sl"></span></label>
            </div>
            <div class="toggle-row">
              <span>Add cover page</span>
              <label class="tog"><input type="checkbox" id="optCover" checked><span class="tog-sl"></span></label>
            </div>
            <div class="toggle-row">
              <span>Show original page refs</span>
              <label class="tog"><input type="checkbox" id="optPageRefs"><span class="tog-sl"></span></label>
            </div>
            <div class="toggle-row">
              <span>Preserve line breaks</span>
              <label class="tog"><input type="checkbox" id="optLineBreaks"><span class="tog-sl"></span></label>
            </div>
          </div>

          <div class="divider"></div>

          <button id="convertBtn" class="btn-convert" disabled>
            <i class="fas fa-book"></i> Convert to EPUB
          </button>

          <!-- Progress -->
          <div id="progressArea" class="progress-wrapper hidden">
            <div class="progress-bar-track">
              <div class="progress-bar-fill" id="progressFill"></div>
            </div>
            <div class="progress-pct" id="progressPct">0%</div>
            <div class="progress-msg" id="progressMsg">Starting…</div>
            <div class="progress-steps">
              <span class="pstep" id="step1">Extract Text</span>
              <span class="pstep" id="step2">Detect Chapters</span>
              <span class="pstep" id="step3">Build EPUB</span>
              <span class="pstep" id="step4">Package ZIP</span>
              <span class="pstep" id="step5">Download</span>
            </div>
          </div>

          <button id="convertAnotherBtn" class="btn-secondary hidden">
            <i class="fas fa-plus"></i> Convert Another PDF
          </button>
        </div>
      </div>
    </div>
  </div>
</div>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/39.js');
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
$tool_slug = 'pdf-to-epub';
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