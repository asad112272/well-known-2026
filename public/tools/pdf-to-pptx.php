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
<script src="https://cdn.jsdelivr.net/npm/sortablejs@latest/Sortable.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js"></script>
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
.files-section{flex:2;min-width:300px}
.settings-section{flex:1.3;min-width:280px;background:#fef2f2;border-radius:1.5rem;padding:1.8rem;height:fit-content;position:sticky;top:1rem}
.section-title{font-weight:700;font-size:1.35rem;color:#dc2626;margin-bottom:1.2rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:12px}
.file-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:1rem;max-height:500px;overflow-y:auto;padding:.5rem}
.file-card{background:white;border-radius:1rem;box-shadow:0 6px 12px rgba(0,0,0,.08);overflow:hidden;border:1px solid #fecaca;cursor:grab;position:relative;transition:all .2s}
.file-card:hover{transform:translateY(-3px);box-shadow:0 10px 20px rgba(0,0,0,.12)}
.preview-area{height:160px;background:#fef2f2;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}
.preview-img{max-width:100%;max-height:100%;object-fit:contain}
.delete-btn{position:absolute;top:8px;right:8px;background:#fee2e2;color:#dc2626;border:none;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:.9rem;display:flex;align-items:center;justify-content:center;transition:all .2s}
.delete-btn:hover{background:#dc2626;color:white}
.page-number{padding:8px;text-align:center;font-size:.75rem;color:#334155;background:white}
.setting-group{margin-bottom:1.2rem}
.setting-group label{font-weight:600;display:block;margin-bottom:.5rem;color:#1f2937;font-size:.85rem}
select{width:100%;padding:.7rem;border-radius:12px;border:1px solid #fecaca;background:white;font-size:.9rem;cursor:pointer}
input[type=text]{width:100%;padding:.7rem;border-radius:12px;border:1px solid #fecaca;background:white;font-size:.9rem}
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
.converted-section{margin-top:1.5rem}
.converted-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:1.2rem;flex-wrap:wrap;gap:10px}
.converted-title{font-weight:700;font-size:1.35rem;color:#dc2626;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:12px}
.action-buttons{display:flex;gap:10px;flex-wrap:wrap}
.result-card{background:white;border-radius:1.5rem;box-shadow:0 6px 12px rgba(0,0,0,.08);overflow:hidden;border:1px solid #fecaca;padding:1.5rem;display:flex;gap:1.5rem;align-items:flex-start;flex-wrap:wrap}
.pptx-icon-wrap{flex-shrink:0;width:130px;height:130px;background:#fef2f2;border-radius:1.2rem;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid #fecaca;gap:8px}
.pptx-icon-wrap i{font-size:48px;color:#dc2626}
.pptx-icon-wrap span{font-size:.75rem;font-weight:700;color:#dc2626;letter-spacing:.5px}
.slide-thumbs{display:flex;flex-wrap:wrap;gap:6px;margin-top:1rem}
.slide-thumb{width:80px;height:50px;object-fit:cover;border-radius:6px;border:1px solid #fecaca}
.result-meta{flex:1;min-width:200px}
.result-meta h3{font-size:1rem;font-weight:700;color:#1f2937;margin-bottom:.8rem}
.meta-row{display:flex;justify-content:space-between;font-size:.8rem;color:#6b7280;padding:5px 0;border-bottom:1px solid #f3f4f6}
.meta-row span:last-child{font-weight:600;color:#1f2937}
.download-big{display:inline-flex;align-items:center;gap:8px;background:#dc2626;color:white;padding:10px 20px;border-radius:30px;font-size:.85rem;font-weight:600;cursor:pointer;transition:all .2s;margin-top:1rem;border:none}
.download-big:hover{background:#b91c1c}
.stats-bar{background:#fee2e2;padding:10px 15px;border-radius:10px;margin-bottom:15px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.stats-item{font-size:.85rem;color:#b91c1c;font-weight:500}
.stats-item i{margin-right:6px}
.notice{border-radius:10px;padding:10px 14px;font-size:.78rem;margin-bottom:1.2rem;display:flex;align-items:flex-start;gap:8px}
.notice i{margin-top:2px;flex-shrink:0}
.notice-info{background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af}
@media(max-width:780px){.editor-layout{flex-direction:column}.main-content{padding:1.2rem}.header h1{font-size:1.4rem}.converted-header{flex-direction:column;align-items:flex-start}.action-buttons{width:100%;justify-content:flex-start}.result-card{flex-direction:column}.pptx-icon-wrap{width:100%;height:90px;flex-direction:row;gap:12px}}
</style>

<div class="card">
  <div class="headert">
    <h1><i class="fas fa-file-pdf"></i> PDF to PPTX Converter</h1>
    <p>Convert PDF pages into editable PowerPoint slides • Each page becomes one slide</p>
    
  </div>

  <div class="main-content">
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-arrow-right" style="font-size:24px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-file-powerpoint" style="font-size:36px;color:#dc2626"></i></div>
        </div>
        <h3>Drop PDF files here</h3>
        <p>Supports .pdf files • Each page becomes a full-bleed PowerPoint slide</p>
        <button id="selectFilesBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Choose PDF File</button>
        <div class="badges-container">
          <div class="badge-item"><i class="fas fa-bolt"></i> Fast</div>
          <div class="badge-item"><i class="fas fa-lock"></i> Secure</div>
          <div class="badge-item"><i class="fas fa-gem"></i> 100% Free</div>
        </div>
        <input type="file" id="fileInput" accept=".pdf" style="display:none">
      </div>
    </div>

    <div id="editorPanel" class="hidden">
      <div class="stats-bar">
        <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
        <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> slides</span>
        <span class="stats-item"><i class="fas fa-ruler-combined"></i> <span id="layoutDisplay">16:9</span></span>
      </div>

      <div class="editor-layout">
        <div class="files-section">
          <div class="section-title"><i class="fas fa-images"></i> PDF Pages / Slides (Drag to reorder)</div>
          <div id="pageGrid" class="file-grid"></div>
        </div>

        <div class="settings-section">
          <div class="section-title"><i class="fas fa-sliders-h"></i> PPTX Settings</div>

          <div class="notice notice-info">
            <i class="fas fa-info-circle"></i>
            <span>Each PDF page is rendered as a full-bleed image slide. The slide dimensions auto-match your PDF's aspect ratio. Open in PowerPoint or Google Slides to add text and edit freely.</span>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-ruler-combined"></i> Slide Layout</label>
            <select id="layoutSelect">
              <option value="auto" selected>Auto (match PDF aspect ratio)</option>
              <option value="LAYOUT_16x9">Widescreen 16:9 (10" × 5.625")</option>
              <option value="LAYOUT_4x3">Standard 4:3 (10" × 7.5")</option>
              <option value="LAYOUT_WIDE">Wide (13.3" × 7.5")</option>
              <option value="LAYOUT_16x10">16:10 (10" × 6.25")</option>
            </select>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-expand"></i> Render Scale</label>
            <select id="scaleSelect">
              <option value="1.5">Standard (1.5x)</option>
              <option value="2" selected>High (2x)</option>
              <option value="3">Ultra (3x)</option>
            </select>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-fill-drip"></i> Background</label>
            <select id="bgSelect">
              <option value="white" selected>White</option>
              <option value="black">Black</option>
            </select>
          </div>

          <div class="setting-group">
            <label><i class="fas fa-tag"></i> Presentation Title</label>
            <input type="text" id="titleInput" placeholder="Enter presentation title..." value="">
          </div>

          <div class="setting-group">
            <label><i class="fas fa-user"></i> Author</label>
            <input type="text" id="authorInput" placeholder="Author name..." value="">
          </div>

          <button id="convertBtn" class="btn-convert">
            <i class="fas fa-file-powerpoint"></i> Convert to PPTX
          </button>

          <div id="progressArea" class="progress-wrapper hidden">
            <div class="progress-circle">
              <svg width="60" height="60">
                <circle class="bg" cx="30" cy="30" r="26"/>
                <circle class="fill" cx="30" cy="30" r="26"/>
              </svg>
              <div id="progressPercent" class="progress-text-circle">0%</div>
            </div>
            <div id="progressMsg" class="progress-text">Ready to convert</div>
          </div>
        </div>
      </div>

      <div id="convertedSection" class="hidden">
        <div class="converted-header">
          <div class="converted-title"><i class="fas fa-check-circle"></i> PowerPoint Ready</div>
          <div class="action-buttons">
            <button id="convertAnotherBtn" class="btn-secondary">
              <i class="fas fa-plus"></i> Convert Another
            </button>
          </div>
        </div>
        <div id="resultArea"></div>
      </div>
    </div>
  </div>
</div>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/50.js');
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
$tool_slug = 'pdf-to-pptx';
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