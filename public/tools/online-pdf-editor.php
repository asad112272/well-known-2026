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
    

<!-- Tool Content Section (Editable from Admin) -->
<?php
$tool_slug = 'online-pdf-editor';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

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


       
    <script type="module" crossorigin src="/assets/edit-pdf-4gi4-hUM.js"></script>
    <link rel="modulepreload" crossorigin href="/assets/chunk-BfBIA3LW.js">
    <link rel="modulepreload" crossorigin href="/assets/style-BPDwOBPD.js">
    <link rel="modulepreload" crossorigin href="/assets/preload-helper-CqFqBgT5.js">
    <link rel="modulepreload" crossorigin href="/assets/purify.es-BcKCGqCv.js">
    <link rel="modulepreload" crossorigin href="/assets/dist-CDM1Jl88.js">
    <link rel="modulepreload" crossorigin href="/assets/dist-26LPzFBf.js">
    <link rel="modulepreload" crossorigin href="/assets/__vite-browser-external-DaEGry9y.js">
    <link rel="modulepreload" crossorigin href="/assets/main-Ca07xrGz.js">
    <link rel="modulepreload" crossorigin href="/assets/mobileMenu-BU92ZdYD.js">
    <link rel="modulepreload" crossorigin href="/assets/deduplicate-filename-CwVlUq50.js">
    <link rel="modulepreload" crossorigin href="/assets/simple-mode-footer-SrGCPeHt.js">
    <link rel="modulepreload" crossorigin href="/assets/lucide-init-D3bIaZs9.js">
    <link rel="modulepreload" crossorigin href="/assets/wasm-provider-r31YVz_6.js">
    <link rel="modulepreload" crossorigin href="/assets/cpdf-helper-hc8B-uJi.js">
    <link rel="modulepreload" crossorigin href="/assets/pymupdf-loader-BBuVEKZ0.js">
    <link rel="modulepreload" crossorigin href="/assets/pdf-decrypt-B6YmJCyW.js">
    <link rel="modulepreload" crossorigin href="/assets/password-prompt-CBYFKEjq.js">
    <link rel="stylesheet" crossorigin href="/assets/style-DIzGRkdF.css">
 <style>
     .editor{
         padding:10px;
         background:#101828;
         border-radius:25px;
         border:2px solid #fff;
         max-width:96%;
         width:100%;
         margin:0 auto;
     }
     .py-12{
         padding:10px !important;
         border-radius:25px !important;
         background:#101828 !important;
     }
  .mt-4, .bg-gray-700{
      padding:0 10px !important;


      background:#1E2939 !important;
  }
  .btn-gradient, button, .btn{
      margin:10px auto !important;
  }
 </style>
 
 <div class="ben">
   <center>
       <h1 style="color: #dc2626 !important;">
  Online PDF Editor
</h1>
   </center>
    <div
      id="uploader"
      class="min-h-screen flex flex-col items-center justify-start py-12 p-4 bg-gray-0"
    >
      <div
        id="tool-uploader"
        class="bg-gray-800 rounded-xl shadow-xl px-4 py-8 md:p-8 max-w-2xl w-full text-blue-400 border border-gray-0"
      >
       
      

        <div
          id="drop-zone"
          class="relative flex flex-col items-center justify-center w-full h-48 md:h-64 border-2 border-dashed border-gray-600 rounded-xl cursor-pointer bg-gray-0 hover:bg-gray-0 transition-colors duration-300"
        >
          <div class="flex flex-col items-center justify-center pt-5 pb-6">
            <i
              data-lucide="upload-cloud"
              class="w-10 h-10 mb-3 text-gray-400"
            ></i>
            <p class="mb-2 text-sm text-gray-400">
              <span class="font-semibold" data-i18n="upload.clickToSelect"
                >Click to select a file</span
              >
              <span data-i18n="upload.orDragAndDrop">or drag and drop</span>
            </p>
            <p class="text-xs text-gray-500" data-i18n="upload.hints.pdfFile">
              PDF file
            </p>
            <p class="text-xs text-gray-500" data-i18n="upload.filesNeverLeave">
              Your files never leave your device.
            </p>
          </div>
          <input
            id="file-input"
            type="file"
            class="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
            accept="application/pdf"
            multiple
          />
        </div>

        <div id="file-display-area" class="mt-4 space-y-12"></div>

        <div id="embed-pdf-wrapper" class="hidden mt-6">
          <div
            id="embed-pdf-container"
            class="w-full h-[75vh] border border-gray-600 rounded-lg"
          ></div>
        </div>
      </div>
    </div>

    <div
      id="loader-modal"
      class="hidden fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
    >
      <div
        class="bg-gray-800 p-8 rounded-lg flex flex-col items-center gap-4 border border-gray-700 shadow-xl"
      >
        <div class="solid-spinner"></div>
        <p id="loader-text" class="text-white text-lg font-medium">
          Processing...
        </p>
      </div>
    </div>

    <div
      id="alert-modal"
      class="fixed inset-0 bg-gray-900 bg-opacity-90 flex items-center justify-center z-50 hidden"
    >
      <div
        class="bg-gray-800 rounded-lg shadow-xl p-6 max-w-sm w-full border border-gray-700"
      >
        <h3
          id="alert-title"
          class="text-xl font-bold text-white mb-2"
          data-i18n="alert.title"
          data-i18n="alert.title"
        >
          Alert
        </h3>
        <p id="alert-message" class="text-gray-300 mb-6"></p>
        <button
          id="alert-ok"
          class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
        >
          OK
        </button>
      </div>
    </div>

  
 </div>
    </div>










<!-- Below Tool Ads -->
<?php
$below_tool_ads = getSetting('below_tool_ads', '');
if (!empty($below_tool_ads)) {
    echo '<div class="below-tool-ads" style="text-align: center; margin: 30px 0;">' . $below_tool_ads . '</div>';
}
?>
<?php include_once '../../includes/footer.php'; ?>


