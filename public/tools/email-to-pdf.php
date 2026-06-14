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

    <script type="module" crossorigin src="/assets/email-to-pdf-BFcFZ22u.js"></script>
    <link rel="modulepreload" crossorigin href="/assets/chunk-BfBIA3LW.js">
    <link rel="modulepreload" crossorigin href="/assets/style-BPDwOBPD.js">
    <link rel="modulepreload" crossorigin href="/assets/preload-helper-CqFqBgT5.js">
    <link rel="modulepreload" crossorigin href="/assets/purify.es-BcKCGqCv.js">
    <link rel="modulepreload" crossorigin href="/assets/dist-CDM1Jl88.js">
    <link rel="modulepreload" crossorigin href="/assets/dist-26LPzFBf.js">
    <link rel="modulepreload" crossorigin href="/assets/__vite-browser-external-DaEGry9y.js">
    <link rel="modulepreload" crossorigin href="/assets/main-Ca07xrGz.js">
    <link rel="modulepreload" crossorigin href="/assets/stream-browserify-Cdw5otFz.js">
    <link rel="modulepreload" crossorigin href="/assets/email-to-pdf-BFnhkO8y.js">
    <link rel="modulepreload" crossorigin href="/assets/mobileMenu-BU92ZdYD.js">
    <link rel="modulepreload" crossorigin href="/assets/simple-mode-footer-SrGCPeHt.js">
    <link rel="modulepreload" crossorigin href="/assets/lucide-init-D3bIaZs9.js">
    <link rel="modulepreload" crossorigin href="/assets/wasm-provider-r31YVz_6.js">
    <link rel="modulepreload" crossorigin href="/assets/pymupdf-loader-BBuVEKZ0.js">
    <link rel="stylesheet" crossorigin href="/assets/style-DIzGRkdF.css">
 <div class="ben">
            
<center>
       <h1 style="color: #dc2626 !important;">
  Email to PDF
</h1>
       </center>
    <div
      id="uploader"
      class="min-h-screen flex flex-col items-center justify-start py-12 p-4 bg-gray-100"
    >
      <div
        id="tool-uploader"
        class="bg-gray-100 rounded-xl shadow-xl px-4 py-8 md:p-8 max-w-2xl w-full text-gray-0 border border-gray-0"
      >


        <div
          id="drop-zone"
          class="relative flex flex-col items-center justify-center w-full h-48 md:h-64 border-2 border-dashed border-gray-600 rounded-xl cursor-pointer bg-gray-100 hover:bg-gray-100 transition-colors duration-300"
        >
          <div class="flex flex-col items-center justify-center pt-5 pb-6">
            <i
              data-lucide="upload-cloud"
              class="w-10 h-10 mb-3 text-gray-400"
            ></i>
            <p class="mb-2 text-sm text-gray-400">
              <span class="font-semibold" data-i18n="upload.clickToSelect"
                >Click to select files</span
              >
              <span data-i18n="upload.orDragAndDrop">or drag and drop</span>
            </p>
            <p
              class="text-xs text-gray-500"
              data-i18n="tools:emailToPdf.acceptedFormats"
            >
              EML, MSG files
            </p>
            <p class="text-xs text-gray-500" data-i18n="upload.filesNeverLeave">
              Your files never leave your device.
            </p>
          </div>
          <input
            id="file-input"
            type="file"
            class="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
            accept=".eml,.msg,message/rfc822,application/vnd.ms-outlook"
            multiple
          />
        </div>

        <div id="file-controls" class="hidden mt-4 flex gap-3">
          <button
            id="add-more-btn"
            class="btn bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-lg flex items-center gap-2"
          >
            <i data-lucide="plus"></i>
            <span data-i18n="upload.addMore">Add More Files</span>
          </button>
          <button
            id="clear-files-btn"
            class="btn bg-gray-700 hover:bg-gray-600 text-white font-semibold px-4 py-2 rounded-lg flex items-center gap-2"
          >
            <i data-lucide="trash-2"></i>
            <span data-i18n="upload.clearAll">Clear All</span>
          </button>
        </div>

        <div id="file-display-area" class="mt-4 space-y-2"></div>

        <div id="convert-options" class="hidden mt-6 space-y-4">
          <!-- Options Panel -->
          <div class="bg-gray-700/50 rounded-lg p-4 space-y-4">
            <h3
              class="text-sm font-semibold text-gray-300 uppercase tracking-wide"
            >
              Conversion Options
            </h3>

            <!-- Page Size -->
            <div class="flex items-center justify-between">
              <label for="page-size" class="text-gray-300 text-sm"
                >Page Size</label
              >
              <select
                id="page-size"
                class="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-gray-200 text-sm focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="a4" selected>A4</option>
                <option value="letter">Letter</option>
                <option value="legal">Legal</option>
              </select>
            </div>

            <!-- Include CC/BCC -->
            <div class="flex items-center">
              <input
                type="checkbox"
                id="include-cc-bcc"
                checked
                class="w-4 h-4 text-indigo-600 bg-gray-700 border-gray-600 rounded focus:ring-indigo-500"
              />
              <label for="include-cc-bcc" class="ml-3 text-gray-300 text-sm"
                >Include CC and BCC recipients in header</label
              >
            </div>

            <!-- Include Attachments List -->
            <div class="flex items-center">
              <input
                type="checkbox"
                id="include-attachments"
                checked
                class="w-4 h-4 text-indigo-600 bg-gray-700 border-gray-600 rounded focus:ring-indigo-500"
              />
              <label
                for="include-attachments"
                class="ml-3 text-gray-300 text-sm"
                >Include email attachments list</label
              >
            </div>
          </div>

          <button
            id="process-btn"
            class="btn-gradient w-full"
            data-i18n="tools:emailToPdf.convertButton"
          >
            Convert to PDF
          </button>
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
$tool_slug = 'email-to-pdf';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php';
?>