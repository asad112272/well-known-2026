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


    <script type="module" crossorigin src="/assets/digital-sign-pdf-CqvbgZ5d.js"></script>
    <link rel="modulepreload" crossorigin href="/assets/chunk-BfBIA3LW.js">
    <link rel="modulepreload" crossorigin href="/assets/style-BPDwOBPD.js">
    <link rel="modulepreload" crossorigin href="/assets/preload-helper-CqFqBgT5.js">
    <link rel="modulepreload" crossorigin href="/assets/purify.es-BcKCGqCv.js">
    <link rel="modulepreload" crossorigin href="/assets/dist-CDM1Jl88.js">
    <link rel="modulepreload" crossorigin href="/assets/dist-26LPzFBf.js">
    <link rel="modulepreload" crossorigin href="/assets/__vite-browser-external-DaEGry9y.js">
    <link rel="modulepreload" crossorigin href="/assets/main-Ca07xrGz.js">
    <link rel="modulepreload" crossorigin href="/assets/es-BNvYj30v.js">
    <link rel="modulepreload" crossorigin href="/assets/stream-browserify-Cdw5otFz.js">
    <link rel="modulepreload" crossorigin href="/assets/lib-DBBwPNng.js">
    <link rel="modulepreload" crossorigin href="/assets/digital-sign-pdf-C-PnJdlP.js">
    <link rel="modulepreload" crossorigin href="/assets/mobileMenu-BU92ZdYD.js">
    <link rel="modulepreload" crossorigin href="/assets/simple-mode-footer-SrGCPeHt.js">
    <link rel="modulepreload" crossorigin href="/assets/lucide-init-D3bIaZs9.js">
    <link rel="modulepreload" crossorigin href="/assets/wasm-provider-r31YVz_6.js">
    <link rel="modulepreload" crossorigin href="/assets/cpdf-helper-hc8B-uJi.js">
    <link rel="modulepreload" crossorigin href="/assets/pymupdf-loader-BBuVEKZ0.js">
    <link rel="modulepreload" crossorigin href="/assets/pdf-decrypt-B6YmJCyW.js">
    <link rel="modulepreload" crossorigin href="/assets/password-prompt-CBYFKEjq.js">
    <link rel="stylesheet" crossorigin href="/assets/style-DIzGRkdF.css">
 
 <div class="ben">
    <div
      id="uploader"
      class="min-h-screen flex flex-col items-center justify-start py-12 p-4 bg-gray-100"
    >
      <div
        id="tool-uploader"
        class="bg-gray-800 rounded-xl shadow-xl px-4 py-8 md:p-8 max-w-2xl w-full text-gray-100 border border-gray-700"
      >
        

       <center> <h1>
        
          Digital Signature PDF
        </h1></center>
        

        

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
                >Click to select a file</span
              >
              <span data-i18n="upload.orDragAndDrop">or drag and drop</span>
            </p>
            <p
              class="text-xs text-gray-500"
              data-i18n="upload.hints.pdfDocuments"
            >
              PDF Documents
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
          />
        </div>

        <div id="file-display-area" class="mt-4 space-y-2"></div>

        <div id="certificate-section" class="hidden mt-6 space-y-4">
          <h2 class="text-lg font-semibold text-white">Certificate</h2>

          <div
            id="cert-drop-zone"
            class="relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-600 rounded-xl cursor-pointer bg-gray-900 hover:bg-gray-700 transition-colors duration-300"
          >
            <div class="flex flex-col items-center justify-center py-4">
              <i data-lucide="key" class="w-8 h-8 mb-2 text-gray-400"></i>
              <p class="text-sm text-gray-400">
                Upload certificate (.pfx, .p12, .pem)
              </p>
            </div>
            <input
              id="cert-input"
              type="file"
              class="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
              accept=".pfx,.p12,.pem"
            />
          </div>

          <div id="cert-display-area" class="space-y-2"></div>

          <div id="cert-password-section" class="hidden">
            <label
              for="cert-password"
              class="block text-sm font-medium text-gray-300 mb-2"
              >Certificate Password</label
            >
            <input
              type="password"
              id="cert-password"
              class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter certificate password"
            />
          </div>

          <div id="cert-info" class="hidden bg-gray-700 rounded-lg p-4">
            <h3 class="text-sm font-semibold text-white mb-2">
              Certificate Information
            </h3>
            <div class="text-sm text-gray-300 space-y-1">
              <p>
                <span class="text-gray-400">Subject:</span>
                <span id="cert-subject">-</span>
              </p>
              <p>
                <span class="text-gray-400">Issuer:</span>
                <span id="cert-issuer">-</span>
              </p>
              <p>
                <span class="text-gray-400">Valid:</span>
                <span id="cert-validity">-</span>
              </p>
            </div>
          </div>
        </div>

        <div id="signature-options" class="hidden mt-6 space-y-4">
          <h2 class="text-lg font-semibold text-white">
            Signature Details (Optional)
          </h2>

          <div>
            <label
              for="sign-reason"
              class="block text-sm font-medium text-gray-300 mb-2"
              >Reason</label
            >
            <input
              type="text"
              id="sign-reason"
              class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., I approve this document"
            />
          </div>

          <div>
            <label
              for="sign-location"
              class="block text-sm font-medium text-gray-300 mb-2"
              >Location</label
            >
            <input
              type="text"
              id="sign-location"
              class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., New York, USA"
            />
          </div>

          <div>
            <label
              for="sign-contact"
              class="block text-sm font-medium text-gray-300 mb-2"
              >Contact Info</label
            >
            <input
              type="text"
              id="sign-contact"
              class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., email@example.com"
            />
          </div>
        </div>

        <div id="visible-signature-section" class="hidden mt-6 space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-white">Visible Signature</h2>
            <label class="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                id="enable-visible-sig"
                class="sr-only peer"
              />
              <div
                class="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"
              ></div>
            </label>
          </div>
          <p class="text-xs text-gray-500">
            When enabled, a visible signature box appears on the PDF. You can
            upload an image/logo or add text. If neither is provided, the
            signer's name from the certificate will be shown automatically.
          </p>

          <div id="visible-sig-options" class="hidden space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2"
                >Signature Image/Logo (Optional)</label
              >
              <div
                id="sig-image-drop-zone"
                class="relative flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-600 rounded-xl cursor-pointer bg-gray-900 hover:bg-gray-700 transition-colors duration-300"
              >
                <div class="flex flex-col items-center justify-center py-2">
                  <i data-lucide="image" class="w-6 h-6 mb-1 text-gray-400"></i>
                  <p class="text-xs text-gray-400">
                    Upload image (PNG, JPG, WebP)
                  </p>
                </div>
                <input
                  id="sig-image-input"
                  type="file"
                  class="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
                  accept="image/png,image/jpeg,image/webp"
                />
              </div>
              <div
                id="sig-image-preview"
                class="hidden mt-2 flex items-center gap-2"
              >
                <img
                  id="sig-image-thumb"
                  class="h-12 w-auto rounded border border-gray-600"
                  alt="Signature preview"
                />
                <button
                  id="remove-sig-image"
                  class="text-red-400 hover:text-red-300 text-sm"
                >
                  Remove
                </button>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label
                  for="sig-page"
                  class="block text-sm font-medium text-gray-300 mb-2"
                  >Page</label
                >
                <select
                  id="sig-page"
                  class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="0">First page</option>
                  <option value="last">Last page</option>
                  <option value="all">All pages</option>
                  <option value="custom">Custom page #</option>
                </select>
              </div>
              <div id="custom-page-wrapper" class="hidden">
                <label
                  for="sig-custom-page"
                  class="block text-sm font-medium text-gray-300 mb-2"
                  >Page #</label
                >
                <input
                  type="number"
                  id="sig-custom-page"
                  min="1"
                  value="1"
                  class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label
                  for="sig-x"
                  class="block text-sm font-medium text-gray-300 mb-2"
                  >X Position (left)</label
                >
                <input
                  type="number"
                  id="sig-x"
                  min="0"
                  value="25"
                  class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div>
                <label
                  for="sig-y"
                  class="block text-sm font-medium text-gray-300 mb-2"
                  >Y Position (top)</label
                >
                <input
                  type="number"
                  id="sig-y"
                  min="0"
                  value="700"
                  class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label
                  for="sig-width"
                  class="block text-sm font-medium text-gray-300 mb-2"
                  >Width</label
                >
                <input
                  type="number"
                  id="sig-width"
                  min="20"
                  value="150"
                  class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div>
                <label
                  for="sig-height"
                  class="block text-sm font-medium text-gray-300 mb-2"
                  >Height</label
                >
                <input
                  type="number"
                  id="sig-height"
                  min="20"
                  value="70"
                  class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            <div class="border-t border-gray-700 pt-4">
              <label class="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  id="enable-sig-text"
                  class="w-4 h-4 text-indigo-600 bg-gray-700 border-gray-600 rounded focus:ring-indigo-500"
                />
                <span class="text-sm font-medium text-gray-300"
                  >Add text overlay</span
                >
              </label>
            </div>

            <div id="sig-text-options" class="hidden space-y-4">
              <div>
                <label
                  for="sig-text"
                  class="block text-sm font-medium text-gray-300 mb-2"
                  >Text</label
                >
                <input
                  type="text"
                  id="sig-text"
                  class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="e.g., Digitally signed by John Doe"
                />
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label
                    for="sig-text-color"
                    class="block text-sm font-medium text-gray-300 mb-2"
                    >Text Color</label
                  >
                  <input type="color" id="sig-text-color" value="#000000" />
                </div>
                <div>
                  <label
                    for="sig-text-size"
                    class="block text-sm font-medium text-gray-300 mb-2"
                    >Font Size</label
                  >
                  <input
                    type="number"
                    id="sig-text-size"
                    min="6"
                    max="72"
                    value="12"
                    class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          id="process-btn"
          class="btn-gradient w-full mt-6"
          style="display: none"
        >
          Apply Digital Signature
        </button>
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
$tool_slug = 'digital-sign-pdf';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php';
?>