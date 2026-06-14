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
        <i class="fas fa-lock" style="font-size: 60px; color: #ef4444; margin-bottom: 20px;"></i>
        <h1>Pro Tool</h1>
        <p>This tool requires a <strong>Pro plan</strong>.</p>
        <p>Please <a href="/user/login.php">login</a> or <a href="/user/register.php">register</a> to access this tool.</p>
        <a href="/user/upgrade.php" style="display: inline-block; margin-top: 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">View Plans</a>
    </div>
    <?php
    include_once '../../includes/footer.php';
    exit;
}

// Check if user has Pro plan
$stmt = db()->prepare("SELECT p.slug FROM users u JOIN plans p ON u.plan_id = p.id WHERE u.id = ?");
$stmt->execute([$_SESSION['user_id']]);
$user_plan = $stmt->fetch();

if ($user_plan['slug'] !== 'pro') {
    include_once '../../includes/header.php';
    ?>
    <div style="max-width: 600px; margin: 100px auto; background: white; border-radius: 20px; padding: 40px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.1);">
        <i class="fas fa-crown" style="font-size: 60px; color: #8b5cf6; margin-bottom: 20px;"></i>
        <h1>Pro Tool</h1>
        <p>This tool requires a <strong>Pro plan</strong>.</p>
        <p>Your current plan: <strong><?php echo ucfirst($user_plan['slug']); ?></strong></p>
        <a href="/user/upgrade.php" style="display: inline-block; margin-top: 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">Upgrade to Pro</a>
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
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

:root{
  --bg:#0e0f14;
  --bg2:#13151c;
  --bg3:#1a1c26;
  --surface:#1e2030;
  --surface2:#242638;
  --border:rgba(255,255,255,.07);
  --border2:rgba(255,255,255,.12);
  --ink:#e8eaf5;
  --ink2:#9295b0;
  --ink3:#555870;
  --accent:#4f6ef7;
  --accent2:#6b87ff;
  --accentbg:rgba(79,110,247,.12);
  --accentlight:rgba(79,110,247,.25);
  --red:#f7594f;
  --redbg:rgba(247,89,79,.12);
  --green:#3ecf8e;
  --greenbg:rgba(62,207,142,.12);
  --amber:#f5a623;
  --amberbg:rgba(245,166,35,.12);
  --purple:#a78bfa;
  --purplebg:rgba(167,139,250,.12);
  --sh:0 4px 24px rgba(0,0,0,.4);
  --sh-lg:0 16px 60px rgba(0,0,0,.5);
  --r:12px;
  --font:'Sora',sans-serif;
  --mono:'JetBrains Mono',monospace;
}

/* ── BUTTONS ── */
.btn{
  padding:8px 18px;border:none;border-radius:9px;cursor:pointer;
  font-family:var(--font);font-weight:700;font-size:.8rem;
  display:inline-flex;align-items:center;gap:6px;
  transition:all .18s;white-space:nowrap;
}
.btn-primary{background:var(--accent);color:#fff;box-shadow:0 4px 16px rgba(79,110,247,.35)}
.btn-primary:hover{background:var(--accent2);transform:translateY(-1px);box-shadow:0 6px 22px rgba(79,110,247,.45)}
.btn-primary:disabled{background:var(--ink3);cursor:not-allowed;transform:none;box-shadow:none;opacity:.5}
.btn-ghost{background:transparent;color:var(--ink2);border:1px solid var(--border2)}
.btn-ghost:hover{background:var(--surface2);color:var(--ink)}
.btn-ghost:disabled{opacity:.35;cursor:not-allowed}
.btn-green{background:var(--green);color:#000;font-weight:800;box-shadow:0 4px 16px rgba(62,207,142,.3)}
.btn-green:hover{filter:brightness(1.1);transform:translateY(-1px)}
.btn-green:disabled{background:var(--ink3);color:var(--ink2);cursor:not-allowed;transform:none;box-shadow:none}
.btn-red{background:var(--red);color:#fff}
.btn-red:hover{filter:brightness(1.1)}
.btn-sm{padding:6px 13px;font-size:.74rem}
.btn-xs{padding:4px 10px;font-size:.68rem}

/* ── MAIN ── */
.main{max-width:1100px;margin:0 auto;padding:40px 24px 80px;position:relative;z-index:1}

/* ── HERO ── */
.hero{text-align:center;margin-bottom:44px}
.hero-badge{
  display:inline-flex;align-items:center;gap:7px;
  background:var(--accentbg);border:1px solid var(--accentlight);
  color:var(--accent2);padding:5px 14px;border-radius:20px;
  font-size:.68rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase;
  margin-bottom:18px;
}
.hero h1{
  font-size:clamp(2rem,5vw,3rem);font-weight:800;letter-spacing:-.04em;
  color:var(--ink);line-height:1.1;margin-bottom:14px;
}
.hero h1 .grad{
  background:linear-gradient(90deg,var(--accent),var(--purple));
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;
}
.hero p{font-size:.95rem;color:var(--ink2);max-width:520px;margin:0 auto 8px;line-height:1.7}
.hero-note{
  display:inline-flex;align-items:center;gap:6px;
  background:var(--amberbg);border:1px solid rgba(245,166,35,.25);
  color:var(--amber);padding:5px 14px;border-radius:8px;
  font-size:.72rem;font-weight:600;margin-top:12px;line-height:1.5;text-align:left;
}

/* ── UPLOAD ZONE ── */
.upload-zone{
  border:2px dashed var(--border2);border-radius:18px;
  background:var(--surface);padding:52px 36px;
  text-align:center;cursor:pointer;
  transition:all .25s;position:relative;overflow:hidden;
  margin-bottom:24px;
}
.upload-zone::before{
  content:'';position:absolute;inset:0;
  background:linear-gradient(135deg,rgba(79,110,247,.04),rgba(167,139,250,.04));
  opacity:0;transition:opacity .25s;pointer-events:none;
}
.upload-zone:hover,.upload-zone.dragover{border-color:var(--accent);box-shadow:0 0 0 4px var(--accentbg)}
.upload-zone:hover::before,.upload-zone.dragover::before{opacity:1}
.upload-zone input{display:none}
.uz-icon{
  width:68px;height:68px;margin:0 auto 18px;
  background:var(--bg3);border-radius:18px;border:1px solid var(--border2);
  display:flex;align-items:center;justify-content:center;font-size:28px;
}
.upload-zone h2{font-size:1.15rem;font-weight:700;color:var(--ink);margin-bottom:7px}
.upload-zone p{font-size:.82rem;color:var(--ink2);margin-bottom:20px}
.format-chips{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:16px}
.format-chip{
  padding:4px 12px;border-radius:20px;font-size:.64rem;font-weight:700;
  background:var(--bg3);color:var(--ink3);border:1px solid var(--border);
  font-family:var(--mono);
}
.format-chip.wps{background:rgba(79,110,247,.15);color:var(--accent2);border-color:rgba(79,110,247,.3)}

/* ── SETTINGS BAR ── */
.settings-bar{
  background:var(--surface);border:1px solid var(--border);border-radius:var(--r);
  padding:14px 18px;margin-bottom:20px;
  display:flex;align-items:center;gap:16px;flex-wrap:wrap;
}
.sb-group{display:flex;align-items:center;gap:8px}
.sb-label{font-size:.72rem;font-weight:600;color:var(--ink2);white-space:nowrap}
.sb-sep{width:1px;height:20px;background:var(--border);flex-shrink:0}
select.sb-select{
  padding:5px 10px;border-radius:7px;border:1px solid var(--border2);
  background:var(--bg3);color:var(--ink);font-family:var(--font);font-size:.76rem;
  cursor:pointer;outline:none;
}
select.sb-select:focus{border-color:var(--accent)}
.sb-spacer{flex:1}
.action-row{display:flex;gap:8px;margin-left:auto}

/* ── FILE LIST ── */
.file-list{display:flex;flex-direction:column;gap:10px;margin-bottom:24px}
.file-card{
  background:var(--surface);border:1px solid var(--border);border-radius:var(--r);
  padding:14px 16px;display:flex;align-items:center;gap:14px;
  transition:all .2s;position:relative;overflow:hidden;
}
.file-card::before{
  content:'';position:absolute;left:0;top:0;bottom:0;width:3px;
  background:var(--border2);border-radius:3px 0 0 3px;
  transition:background .2s;
}
.file-card.status-ready::before{background:var(--accent)}
.file-card.status-processing::before{background:var(--amber)}
.file-card.status-done::before{background:var(--green)}
.file-card.status-error::before{background:var(--red)}
.file-icon{
  width:42px;height:42px;border-radius:10px;flex-shrink:0;
  display:flex;align-items:center;justify-content:center;font-size:20px;
  background:var(--bg3);border:1px solid var(--border);
}
.file-icon.wps{background:rgba(79,110,247,.12);border-color:rgba(79,110,247,.25)}
.file-meta{flex:1;min-width:0}
.file-name{font-size:.84rem;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.file-info{font-size:.67rem;color:var(--ink3);margin-top:3px;font-family:var(--mono)}
.file-progress{
  height:3px;background:var(--bg3);border-radius:3px;margin-top:7px;overflow:hidden;display:none;
}
.file-progress-fill{height:100%;border-radius:3px;width:0%;transition:width .4s ease;background:linear-gradient(90deg,var(--accent),var(--purple))}
.file-status{
  flex-shrink:0;padding:4px 10px;border-radius:20px;font-size:.62rem;font-weight:700;
  white-space:nowrap;
}
.file-status.ready{background:var(--accentbg);color:var(--accent2);border:1px solid var(--accentlight)}
.file-status.processing{background:var(--amberbg);color:var(--amber);border:1px solid rgba(245,166,35,.3)}
.file-status.done{background:var(--greenbg);color:var(--green);border:1px solid rgba(62,207,142,.3)}
.file-status.error{background:var(--redbg);color:var(--red);border:1px solid rgba(247,89,79,.3)}
.file-actions{display:flex;gap:5px;flex-shrink:0}
.fa-btn{
  width:28px;height:28px;border:1px solid var(--border2);border-radius:7px;
  background:transparent;cursor:pointer;color:var(--ink3);font-size:13px;
  display:flex;align-items:center;justify-content:center;transition:all .15s;
}
.fa-btn:hover{background:var(--surface2);color:var(--ink)}
.fa-btn.dl{color:var(--green)}
.fa-btn.dl:hover{background:var(--greenbg);border-color:rgba(62,207,142,.3)}
.fa-btn.rm{color:var(--red)}
.fa-btn.rm:hover{background:var(--redbg);border-color:rgba(247,89,79,.3)}

/* ── PROGRESS OVERALL ── */
.overall-progress{
  background:var(--surface);border:1px solid var(--border);border-radius:var(--r);
  padding:20px 22px;margin-bottom:20px;display:none;
}
.overall-progress.visible{display:block}
.op-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.op-title{font-size:.88rem;font-weight:700;color:var(--ink)}
.op-count{font-family:var(--mono);font-size:.72rem;color:var(--accent2)}
.op-bar-wrap{height:6px;background:var(--bg3);border-radius:6px;overflow:hidden;margin-bottom:6px}
.op-bar-fill{height:100%;background:linear-gradient(90deg,var(--accent),var(--purple));border-radius:6px;width:0%;transition:width .3s ease}
.op-sub{font-size:.7rem;color:var(--ink3)}

/* ── RESULTS SUMMARY ── */
.results-summary{
  background:linear-gradient(135deg,rgba(62,207,142,.08),rgba(79,110,247,.08));
  border:1px solid rgba(62,207,142,.2);border-radius:var(--r);
  padding:20px 22px;margin-bottom:20px;
  display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;
  display:none;
}
.results-summary.visible{display:flex}
.rs-stats{display:flex;gap:20px;flex-wrap:wrap}
.rs-stat{text-align:center}
.rs-val{font-size:1.6rem;font-weight:900;letter-spacing:-.04em;line-height:1}
.rs-label{font-size:.6rem;color:var(--ink3);font-weight:700;text-transform:uppercase;letter-spacing:.08em;margin-top:2px}
.rs-val.green{color:var(--green)}
.rs-val.red{color:var(--red)}
.rs-val.accent{color:var(--accent2)}

/* ── FEATURES GRID ── */
.features-section{margin-top:52px}
.feat-title{font-size:.68rem;font-weight:800;text-transform:uppercase;letter-spacing:.12em;color:var(--ink3);text-align:center;margin-bottom:20px}
.features-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
@media(max-width:640px){.features-grid{grid-template-columns:1fr}}
.feat-card{
  background:var(--surface);border:1px solid var(--border);border-radius:var(--r);
  padding:20px;transition:all .2s;
}
.feat-card:hover{border-color:var(--border2);transform:translateY(-2px)}
.feat-icon{font-size:22px;margin-bottom:10px}
.feat-card h3{font-size:.84rem;font-weight:700;color:var(--ink);margin-bottom:5px}
.feat-card p{font-size:.74rem;color:var(--ink2);line-height:1.6}

/* ── HOW-TO ── */
.how-section{
  background:var(--surface);border:1px solid var(--border);border-radius:16px;
  padding:28px 24px;margin-top:20px;
}
.how-title{font-size:.84rem;font-weight:800;color:var(--ink);margin-bottom:16px;display:flex;align-items:center;gap:8px}
.how-steps{display:flex;gap:0;counter-reset:step}
@media(max-width:640px){.how-steps{flex-direction:column;gap:10px}}
.how-step{flex:1;text-align:center;padding:0 12px;position:relative}
.how-step::after{content:'→';position:absolute;right:-8px;top:50%;transform:translateY(-50%);color:var(--ink3);font-size:1rem}
.how-step:last-child::after{display:none}
.how-num{
  width:32px;height:32px;border-radius:50%;
  background:var(--accentbg);border:1.5px solid var(--accentlight);
  color:var(--accent2);font-size:.8rem;font-weight:800;
  display:flex;align-items:center;justify-content:center;margin:0 auto 8px;
}
.how-step h4{font-size:.76rem;font-weight:700;color:var(--ink);margin-bottom:3px}
.how-step p{font-size:.68rem;color:var(--ink3);line-height:1.5}

/* ── API NOTICE ── */
.api-notice{
  background:var(--purplebg);border:1px solid rgba(167,139,250,.25);border-radius:var(--r);
  padding:16px 18px;margin-top:20px;
  display:flex;gap:12px;align-items:flex-start;
}
.api-notice-icon{font-size:18px;flex-shrink:0}
.api-notice h4{font-size:.8rem;font-weight:700;color:var(--purple);margin-bottom:4px}
.api-notice p{font-size:.72rem;color:var(--ink2);line-height:1.65}
.api-notice code{font-family:var(--mono);font-size:.68rem;background:var(--bg3);padding:1px 5px;border-radius:4px;color:var(--accent2)}

/* ── PREVIEW MODAL ── */
.modal-overlay{
  position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:500;
  display:flex;align-items:center;justify-content:center;padding:20px;
  opacity:0;pointer-events:none;transition:opacity .25s;backdrop-filter:blur(6px);
}
.modal-overlay.open{opacity:1;pointer-events:all}
.modal{
  background:var(--bg2);border:1px solid var(--border2);border-radius:16px;
  padding:0;width:100%;max-width:680px;max-height:85vh;
  box-shadow:var(--sh-lg);display:flex;flex-direction:column;
  transform:scale(.96);transition:transform .25s;
}
.modal-overlay.open .modal{transform:scale(1)}
.modal-header{
  padding:16px 20px;border-bottom:1px solid var(--border);
  display:flex;align-items:center;justify-content:space-between;flex-shrink:0;
}
.modal-title{font-size:.9rem;font-weight:700;color:var(--ink)}
.modal-close{width:28px;height:28px;border:none;background:transparent;cursor:pointer;color:var(--ink3);font-size:18px;border-radius:6px;display:flex;align-items:center;justify-content:center;transition:all .15s}
.modal-close:hover{background:var(--surface2);color:var(--ink)}
.modal-body{flex:1;overflow-y:auto;padding:20px}
.modal-body::-webkit-scrollbar{width:4px}
.modal-body::-webkit-scrollbar-thumb{background:var(--border2);border-radius:4px}
.modal-footer{padding:14px 20px;border-top:1px solid var(--border);display:flex;gap:8px;justify-content:flex-end;flex-shrink:0}
.preview-content{
  background:var(--surface);border:1px solid var(--border);border-radius:8px;
  padding:24px;font-size:.82rem;color:var(--ink2);line-height:1.8;
  white-space:pre-wrap;word-break:break-word;font-family:var(--mono);
  max-height:380px;overflow-y:auto;
}

/* ── TOAST ── */
.toast{
  position:fixed;bottom:24px;left:50%;
  transform:translateX(-50%) translateY(60px);
  background:var(--surface2);border:1px solid var(--border2);
  color:var(--ink);border-radius:10px;padding:11px 20px;
  font-size:.8rem;font-weight:600;box-shadow:var(--sh-lg);z-index:9999;
  opacity:0;transition:all .3s cubic-bezier(.4,0,.2,1);white-space:nowrap;
  display:flex;align-items:center;gap:8px;
}
.toast.show{transform:translateX(-50%) translateY(0);opacity:1}
.toast.success{background:#064e2d;border-color:rgba(62,207,142,.3);color:#3ecf8e}
.toast.error{background:#4a0d0a;border-color:rgba(247,89,79,.3);color:#f7594f}
.toast.info{background:#0d1540;border-color:rgba(79,110,247,.3);color:var(--accent2)}

/* ── ANIMATIONS ── */
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
.fade-up{animation:fadeUp .45s ease both}
.du-1{animation-delay:.07s}.du-2{animation-delay:.14s}.du-3{animation-delay:.21s}
@keyframes spin{to{transform:rotate(360deg)}}
.spinner{width:14px;height:14px;border:2.5px solid rgba(245,166,35,.3);border-top-color:var(--amber);border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0}

/* scrollbar */
::-webkit-scrollbar{width:5px;height:5px}
::-webkit-scrollbar-track{background:var(--bg2)}
::-webkit-scrollbar-thumb{background:var(--border2);border-radius:5px}
</style>
<div class="card">
  <!-- HERO -->
  <div class="hero fade-up">
   
    <h1>Convert <span class="grad">WPS to PDF</span><br>Instantly</h1>
    <p>Upload WPS files from Microsoft Works, Kingsoft WPS Office, or any other source. Convert them to clean, professional PDF documents in seconds.</p>
   
  </div>
<div class="main-content">
  <!-- UPLOAD ZONE -->
  <div class="upload-zone fade-up du-1" id="uploadZone">
    <input type="file" id="fileInput" accept=".wps,.wpt,.doc,.docx,.rtf,.odt,.txt" multiple>
    <div class="uz-icon">📁</div>
    <h2>Drop WPS files here</h2>
    <p>Drag &amp; drop or click to browse — supports multiple files at once</p>
    <button class="btn btn-primary" onclick="document.getElementById('fileInput').click();event.stopPropagation()">
      Choose WPS Files
    </button>
    <div class="format-chips">
      <span class="format-chip wps">WPS</span>
      <span class="format-chip wps">WPT</span>
      <span class="format-chip">DOC</span>
      <span class="format-chip">DOCX</span>
      <span class="format-chip">RTF</span>
      <span class="format-chip">ODT</span>
      <span class="format-chip">TXT</span>
    </div>
  </div>

  <!-- SETTINGS BAR -->
  <div class="settings-bar fade-up du-2" id="settingsBar" style="display:none">
    <div class="sb-group">
      <span class="sb-label">Page Size</span>
      <select class="sb-select" id="pageSize">
        <option value="a4">A4 (210×297mm)</option>
        <option value="letter">Letter (8.5×11in)</option>
        <option value="a3">A3 (297×420mm)</option>
        <option value="legal">Legal (8.5×14in)</option>
      </select>
    </div>
    <div class="sb-sep"></div>
    <div class="sb-group">
      <span class="sb-label">Orientation</span>
      <select class="sb-select" id="orientation">
        <option value="portrait">Portrait</option>
        <option value="landscape">Landscape</option>
      </select>
    </div>
    <div class="sb-sep"></div>
    <div class="sb-group">
      <span class="sb-label">Font Size</span>
      <select class="sb-select" id="fontSize">
        <option value="10">10pt</option>
        <option value="11" selected>11pt</option>
        <option value="12">12pt</option>
        <option value="14">14pt</option>
      </select>
    </div>
    <div class="sb-sep"></div>
    <div class="sb-group">
      <span class="sb-label">Margins</span>
      <select class="sb-select" id="margins">
        <option value="normal">Normal (2.5cm)</option>
        <option value="narrow">Narrow (1.27cm)</option>
        <option value="wide">Wide (5cm)</option>
      </select>
    </div>
    <div class="sb-spacer"></div>
    <div class="action-row">
      <button class="btn btn-ghost btn-sm" onclick="convertAll()" id="convertBtn2">⚡ Convert All</button>
      <button class="btn btn-ghost btn-sm" onclick="document.getElementById('fileInput').click()">+ Add More</button>
    </div>
  </div>

  <!-- OVERALL PROGRESS -->
  <div class="overall-progress" id="overallProgress">
    <div class="op-header">
      <span class="op-title" id="opTitle">Converting files…</span>
      <span class="op-count" id="opCount">0 / 0</span>
    </div>
    <div class="op-bar-wrap"><div class="op-bar-fill" id="opFill"></div></div>
    <div class="op-sub" id="opSub">Processing…</div>
  </div>

  <!-- RESULTS SUMMARY -->
  <div class="results-summary" id="resultsSummary">
    <div class="rs-stats">
      <div class="rs-stat"><div class="rs-val accent" id="rsDone">0</div><div class="rs-label">Converted</div></div>
      <div class="rs-stat"><div class="rs-val red" id="rsError">0</div><div class="rs-label">Failed</div></div>
      <div class="rs-stat"><div class="rs-val green" id="rsTotal">0</div><div class="rs-label">Total Files</div></div>
    </div>
    <button class="btn btn-green" onclick="downloadAll()" id="downloadAllBtn">⬇ Download All PDFs</button>
  </div>

  <!-- FILE LIST -->
  <div class="file-list" id="fileList"></div>

  <!-- FEATURES + HOW-TO -->
  <div id="landingContent">
    <div class="features-section fade-up du-2">
      <div class="feat-title">Why DocShift?</div>
      <div class="features-grid">
        <div class="feat-card">
          <div class="feat-icon">🔒</div>
          <h3>100% Private</h3>
          <p>Files never leave your browser. All conversion happens locally using JavaScript — no uploads to any server.</p>
        </div>
        <div class="feat-card">
          <div class="feat-icon">⚡</div>
          <h3>Instant Bulk Convert</h3>
          <p>Drop multiple WPS files at once and convert them all simultaneously. Download individually or as a batch.</p>
        </div>
        <div class="feat-card">
          <div class="feat-icon">🎛</div>
          <h3>Custom PDF Settings</h3>
          <p>Control page size (A4/Letter/A3), orientation, font size, and margin settings before converting.</p>
        </div>
        <div class="feat-card">
          <div class="feat-icon">📝</div>
          <h3>Smart Text Extraction</h3>
          <p>Intelligently parses WPS binary format to extract text content, headings, paragraphs, and basic structure.</p>
        </div>
        <div class="feat-card">
          <div class="feat-icon">👁</div>
          <h3>Preview Before Download</h3>
          <p>Preview the extracted text content and generated PDF before downloading. Edit filename and re-convert anytime.</p>
        </div>
        <div class="feat-card">
          <div class="feat-icon">📦</div>
          <h3>Batch Download</h3>
          <p>Convert all files and download individually or use "Download All" to get every PDF at once.</p>
        </div>
      </div>
    </div>

    <div class="how-section fade-up du-3">
      <div class="how-title">🚀 How to Convert</div>
      <div class="how-steps">
        <div class="how-step">
          <div class="how-num">1</div>
          <h4>Upload WPS Files</h4>
          <p>Drag & drop or click to select one or more WPS files</p>
        </div>
        <div class="how-step">
          <div class="how-num">2</div>
          <h4>Set Options</h4>
          <p>Choose page size, orientation, font size and margins</p>
        </div>
        <div class="how-step">
          <div class="how-num">3</div>
          <h4>Convert</h4>
          <p>Click Convert All or convert files individually</p>
        </div>
        <div class="how-step">
          <div class="how-num">4</div>
          <h4>Download PDF</h4>
          <p>Download each PDF or grab all at once</p>
        </div>
      </div>
    </div>

  
  </div>

<!-- PREVIEW MODAL -->
<div class="modal-overlay" id="previewModal">
  <div class="modal">
    <div class="modal-header">
      <span class="modal-title" id="previewTitle">File Preview</span>
      <button class="modal-close" onclick="closeModal()">✕</button>
    </div>
    <div class="modal-body">
      <div style="font-size:.72rem;color:var(--ink3);margin-bottom:10px;font-family:var(--mono)" id="previewMeta"></div>
      <div class="preview-content" id="previewContent"></div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost btn-sm" onclick="closeModal()">Close</button>
      <button class="btn btn-primary btn-sm" id="previewConvertBtn">⚡ Convert to PDF</button>
    </div>
  </div>
</div>

<div class="toast" id="toast"></div>
</div>
    <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/148.js');
echo $js_content;
?>
</script>
   
    </main> 
  <?php
// Get tool content from database
$tool_slug = 'wps-to-pdf';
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