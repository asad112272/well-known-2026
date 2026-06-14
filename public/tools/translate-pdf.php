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
   
   

<style>
  .search-title {
    display: none;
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
/* Uploader Section */
#uploader {
   text-align: center;
            padding: 40px;
            border: 0px dashed #dc2626; 
            border-radius: 12px;
            background-color: #f5f5fa;
            transition: all 0.3s ease;
            margin-bottom: 24px;
}

#uploader:hover {
    border-color: #3b82f6;
    background-color: #f8faff;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
}

#uploader.ondragover {
    border-color: #3b82f6;
    background-color: #eff6ff;
    border-width: 3px;
}

#uploader.hidden {
    display: none;
}

/* Upload Icon */
#uploader svg {
    width: 48px;
    height: 48px;
    color: #9ca3af;
    margin-bottom: 1rem;
    transition: all 0.3s ease;
}

#uploader:hover svg {
    color: #3b82f6;
    transform: scale(1.05);
}

/* Upload Button */
.upload-btn {
    display: inline-block;
    padding: 15px 25px;
    background: #dc2626;
    color: white;
    border: 0px double white;
    border-radius: 11px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;
    box-shadow: 0 4px 15px rgba(139, 0, 0, 0.3);
    position: relative;
    overflow: hidden;
    margin-top:11px;
}

.upload-btn:hover {
    background: linear-gradient(135deg, #2563eb, #1d4ed8);
    transform: translateY(-1px);
    box-shadow: 0 4px 8px rgba(59, 130, 246, 0.3);
}

.upload-btn:active {
    transform: translateY(0);
}

/* Text Styling */
#uploader p:first-of-type {
    font-size: 1.25rem;
    font-weight: 600;
    color: #1f2937;
    margin: 0.5rem 0;
}

#uploader p:last-of-type {
    font-size: 0.875rem;
    color: #6b7280;
    margin: 0;
}

/* Language Selection */
#options-container {
    background: white;
    padding: 1.5rem;
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    border: 1px solid #e5e7eb;
    animation: fadeInUp 0.5s ease-out;
}

#options-container.hidden {
    display: none;
}

#options-container label {
    display: block;
    font-size: 1rem;
    font-weight: 500;
    color: #374151;
    margin-bottom: 0.75rem;
}

/* Select Input */
#lang {
    width: 100%;
    max-width: 300px;
    padding: 0.75rem 1rem;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font-size: 0.875rem;
    background-color: white;
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
    background-position: right 0.5rem center;
    background-repeat: no-repeat;
    background-size: 16px;
    appearance: none;
    transition: all 0.2s ease;
}

#lang:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* Start Button */
#startButton {
    padding: 0.875rem 2rem;
    background: linear-gradient(135deg, #10b981, #059669);
    color: white;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.3s ease;
    margin-top: 1rem;
    box-shadow: 0 2px 4px rgba(16, 185, 129, 0.2);
}

#startButton:hover {
    background: linear-gradient(135deg, #059669, #047857);
    transform: translateY(-1px);
    box-shadow: 0 4px 8px rgba(16, 185, 129, 0.3);
}

#startButton:active {
    transform: translateY(0);
}

#startButton:disabled {
    background: #9ca3af;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
}

/* Processing Section */
#processing {
    background: white;
    padding: 2rem;
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    border: 1px solid #e5e7eb;
    animation: fadeInUp 0.5s ease-out;
}

#processing.hidden {
    display: none;
}

#status {
    font-size: 1rem;
    font-weight: 500;
    color: #374151;
    margin-bottom: 1.5rem;
}

/* Progress Bar */
.progress-bar-container {
    width: 100%;
    height: 8px;
    background-color: #e5e7eb;
    border-radius: 4px;
    overflow: hidden;
    margin: 1rem 0;
}

#progressBar {
    height: 100%;
    background: linear-gradient(90deg, #3b82f6, #60a5fa);
    border-radius: 4px;
    transition: width 0.4s ease;
    width: 0%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 0.75rem;
    font-weight: 600;
    position: relative;
}

/* Results Section */
#results {
    background: white;
    padding: 2rem;
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    border: 1px solid #e5e7eb;
    animation: fadeInUp 0.5s ease-out;
}

#results.hidden {
    display: none;
}

#results h2 {
    font-size: 1.5rem;
    font-weight: 600;
    color: #1f2937;
    margin-bottom: 1.5rem;
}

/* Textarea */
#resultText {
    width: 100%;
    height: 300px;
    padding: 1rem;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font-family: 'Monaco', 'Menlo', 'Consolas', monospace;
    font-size: 0.875rem;
    line-height: 1.5;
    background-color: #f9fafb;
    resize: vertical;
    transition: all 0.2s ease;
}

#resultText:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    background-color: white;
}

/* Copy Button */
#copyButton {
    position: absolute;
    top: 0.75rem;
    right: 0.75rem;
    padding: 0.5rem 1rem;
    background: #f3f4f6;
    color: #374151;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 0.75rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
}

#copyButton:hover {
    background: #e5e7eb;
    color: #1f2937;
}

#copyButton:active {
    transform: scale(0.98);
}

/* Action Buttons */
#downloadTxt, #downloadDocx, #startOver {
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.3s ease;
    flex: 1;
    min-width: 140px;
}

#downloadTxt {
    background: linear-gradient(135deg, #059669, #047857);
    color: white;
}

#downloadTxt:hover {
    background: linear-gradient(135deg, #047857, #065f46);
    transform: translateY(-1px);
}

#downloadDocx {
    background: linear-gradient(135deg, #3b82f6, #2563eb);
    color: white;
}

#downloadDocx:hover {
    background: linear-gradient(135deg, #2563eb, #1d4ed8);
    transform: translateY(-1px);
}

#startOver {
    background: #6b7280;
    color: white;
}

#startOver:hover {
    background: #4b5563;
    transform: translateY(-1px);
}

/* Error Message */
#error-message {
    padding: 1rem;
    background: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 8px;
    color: #dc2626;
    font-size: 0.875rem;
    text-align: center;
    animation: shake 0.5s ease-in-out;
}

#error-message.hidden {
    display: none;
}

/* Animations */
@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-5px); }
    75% { transform: translateX(5px); }
}

/* Responsive Design */
@media (max-width: 768px) {
    #uploader {
        padding: 2rem 1rem;
    }
    
    #uploader p:first-of-type {
        font-size: 1.125rem;
    }
    
    .upload-btn, #startButton, #downloadTxt, #downloadDocx, #startOver {
        width: 100%;
        justify-content: center;
    }
    
    #options-container, #processing, #results {
        padding: 1.5rem 1rem;
    }
    
    .flex-col.sm\\:flex-row {
        flex-direction: column;
        gap: 0.75rem;
    }
    
    .flex-col.sm\\:flex-row > * {
        width: 100%;
    }
}

/* File Input Fix */
#fileInput {
    position: absolute;
    width: 0;
    height: 0;
    opacity: 0;
    pointer-events: none;
}

/* Text Selection */
::selection {
    background-color: #dbeafe;
    color: #1e40af;
}

/* Scrollbar Styling */
#resultText::-webkit-scrollbar {
    width: 6px;
}

#resultText::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 3px;
}

#resultText::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 3px;
}

#resultText::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
}
.headert{
    text-align:center;
    
}
</style>


    <div class="card">
     
  
 <!-- Uploader -->
            <!-- Uploader -->
<div id="uploader" class="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer">
    <input type="file" id="fileInput" class="hidden" accept="application/pdf">
    <label for="fileInput" class="cursor-pointer block">
        <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <p class="mt-4 text-xl font-semibold text-gray-900">Choose a PDF file or drag it here</p>
        <p class="mt-2 text-sm text-gray-500">100% Free & Secure. Files are processed in your browser.</p>
        <button class="upload-btn mt-4">
            
            Choose PDF File
        </button>
    </label>
</div>
            <!-- Language Selection -->
            <div id="options-container" class="mt-6 text-center hidden">
                <label for="lang" class="block text-lg font-medium text-gray-700 mb-2">Select Document Language:</label>
                <select id="lang" class="mx-auto max-w-xs block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                    <option value="eng" selected>English</option>
                    <option value="hin">Hindi (हिन्दी)</option>
                    <option value="spa">Spanish</option>
                    <option value="fra">French</option>
                    <option value="deu">German</option>
                    <option value="ara">Arabic</option>
                    <option value="chi_sim">Chinese (Simplified)</option>
                    <option value="rus">Russian</option>
                    <!-- Add more languages as needed -->
                </select>
                <button id="startButton" class="mt-4 px-8 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                    Start OCR
                </button>
            </div>

            <!-- Processing View -->
            <div id="processing" class="hidden mt-8 text-center">
                <p id="status" class="text-lg font-semibold text-gray-700 mb-4">Initializing...</p>
                <div class="progress-bar-container">
                    <div id="progressBar" class="progress-bar">0%</div>
                </div>
            </div>

            <!-- Results View -->
            <div id="results" class="hidden mt-8">
                <h2 class="text-2xl font-bold text-gray-800 mb-4 text-center">OCR Result</h2>
                <div class="relative">
                    <textarea id="resultText" class="w-full h-96 p-4 border border-gray-300 rounded-md font-mono text-sm bg-gray-50" readonly></textarea>
                    <button id="copyButton" class="absolute top-2 right-2 px-3 py-1 bg-gray-200 text-gray-700 text-sm font-semibold rounded hover:bg-gray-300">Copy</button>
                </div>
                <div class="mt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
                    <button id="downloadTxt" class="w-full sm:w-auto px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700">Download</button>
                    
                   
                </div>
            </div>
             <div id="error-message" class="hidden mt-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center"></div>
        </div>
  <!-- JavaScript Libraries (Free & Client-Side) -->
    <script src="https://cdn.jsdelivr.net/npm/pdfjs-dist@3.4.120/build/pdf.min.js"></script>
    <script src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js' defer></script>
    <script src="https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/flowbite@2.5.1/dist/flowbite.min.js"></script>

   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/118.js');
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
$tool_slug = 'translate-pdf';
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