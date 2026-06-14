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
  
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
    <style>
       
        .containert {
            max-width: 90%;
            margin: 0 auto;
        }

        .headert {
            text-align: center;
            color: #333;
            margin-bottom: 2rem;
        }

        .headert h1 {
            font-size: 2.2rem;
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
        }

        .headert p {
            opacity: 0.9;
            font-size: 1rem;
        }

        .badges {
            display: flex;
            justify-content: center;
            gap: 12px;
            margin-top: 1rem;
            flex-wrap: wrap;
        }

        .badge {
            background: rgba(255,255,255,0.2);
            padding: 5px 12px;
            border-radius: 20px;
            font-size: 0.75rem;
        }

        .main-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1.5rem;
        }

        @media (max-width: 900px) {
            .main-grid {
                grid-template-columns: 1fr;
            }
        }

        .card {
            background: white;
            border-radius: 1.5rem;
            overflow: hidden;
            box-shadow: 0 20px 40px rgba(0,0,0,0.15);
        }

        .card-header {
            background: #f8fafc;
            padding: 1.2rem 1.5rem;
            border-bottom: 2px solid #e2e8f0;
            font-weight: 600;
            font-size: 1.1rem;
            display: flex;
            align-items: center;
            gap: 10px;
            color: #1e293b;
        }

        .card-body {
            padding: 1.5rem;
        }

        .upload-area {
            border: 3px dashed #cbd5e1;
            border-radius: 1rem;
            padding: 2.5rem;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s;
            background: #f8fafc;
        }

        .upload-area.drag-over {
            border-color: #667eea;
            background: #eef2ff;
        }

        .upload-icon {
            font-size: 3rem;
            color: #667eea;
            margin-bottom: 1rem;
        }

        .btn-primary {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border: none;
            padding: 0.7rem 1.5rem;
            border-radius: 50px;
            font-size: 0.9rem;
            font-weight: 600;
            color: white;
            cursor: pointer;
            margin-top: 1rem;
            transition: transform 0.2s;
        }

        .btn-primary:hover {
            transform: translateY(-2px);
        }

        .btn-secondary {
            background: #f1f5f9;
            border: 1px solid #e2e8f0;
            padding: 0.6rem 1.2rem;
            border-radius: 50px;
            font-size: 0.85rem;
            font-weight: 500;
            color: #475569;
            cursor: pointer;
            transition: all 0.2s;
        }

        .btn-secondary:hover {
            background: #e2e8f0;
        }

        .file-info {
            background: #f0fdf4;
            border-radius: 1rem;
            padding: 1rem;
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .file-info i {
            font-size: 2rem;
            color: #10b981;
        }

        .settings-group {
            margin-bottom: 1.2rem;
        }

        .settings-group label {
            display: block;
            font-weight: 600;
            margin-bottom: 0.5rem;
            color: #1e293b;
            font-size: 0.85rem;
        }

        select, input {
            width: 100%;
            padding: 0.7rem;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
            background: white;
            font-size: 0.9rem;
        }

        .json-output {
            background: #1e293b;
            color: #e2e8f0;
            padding: 1rem;
            border-radius: 1rem;
            font-family: 'Monaco', 'Menlo', monospace;
            font-size: 0.8rem;
            max-height: 500px;
            overflow-y: auto;
            white-space: pre-wrap;
            word-wrap: break-word;
        }

        .action-buttons {
            display: flex;
            gap: 0.8rem;
            margin-top: 1rem;
            flex-wrap: wrap;
        }

        .progress-bar {
            height: 4px;
            background: #e2e8f0;
            border-radius: 2px;
            overflow: hidden;
            margin: 1rem 0;
        }

        .progress-fill {
            height: 100%;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            width: 0%;
            transition: width 0.3s;
        }

        .toast {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: #1e293b;
            color: white;
            padding: 12px 24px;
            border-radius: 50px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        }

        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateX(100px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }

        .stats {
            display: flex;
            gap: 1rem;
            margin-top: 1rem;
            padding: 0.8rem;
            background: #f1f5f9;
            border-radius: 0.8rem;
            font-size: 0.8rem;
        }

        .stat {
            flex: 1;
            text-align: center;
        }

        .stat-value {
            font-weight: bold;
            color: #667eea;
            font-size: 1.2rem;
        }

        .loading {
            display: none;
            text-align: center;
            padding: 1rem;
        }

        .loading.show {
            display: block;
        }

        .spinner {
            width: 40px;
            height: 40px;
            border: 3px solid #e2e8f0;
            border-top-color: #667eea;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        .hidden {
            display: none;
        }

        .footer {
            text-align: center;
            margin-top: 2rem;
            color: rgba(255,255,255,0.7);
            font-size: 0.75rem;
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-file-pdf"></i> PDF to LlamaIndex JSON</h1>
        <p>Extract PDF content as structured JSON for RAG/LLM pipelines</p>
       
    </div>

    <div class="main-grid">
        <!-- Left Panel - Input -->
        <div class="card">
            <div class="card-header">
                <i class="fas fa-cloud-upload-alt"></i> Input PDF
            </div>
            <div class="card-body">
                <div id="dropZone" class="upload-area">
                    <div class="upload-icon"><i class="fas fa-file-pdf"></i></div>
                    <h3>Drop PDF file here</h3>
                    <p>or click to select</p>
                    <button id="selectFileBtn" class="btn-primary">Choose PDF File</button>
                    <input type="file" id="fileInput" accept=".pdf" style="display: none;">
                </div>

                <div id="fileInfo" class="hidden">
                    <div class="file-info">
                        <i class="fas fa-file-pdf"></i>
                        <div>
                            <div><strong id="fileName"></strong></div>
                            <div id="fileSize" style="font-size: 0.75rem; color: #64748b;"></div>
                        </div>
                    </div>
                </div>

                <div class="settings-group">
                    <label><i class="fas fa-sliders-h"></i> Chunk Size (characters)</label>
                    <input type="number" id="chunkSize" value="1024" min="256" max="4096">
                </div>

                <div class="settings-group">
                    <label><i class="fas fa-layer-group"></i> Chunk Overlap</label>
                    <input type="number" id="chunkOverlap" value="200" min="0" max="1000">
                </div>

                <div class="settings-group">
                    <label><i class="fas fa-info-circle"></i> Include Metadata</label>
                    <select id="includeMetadata">
                        <option value="true">Yes - Include PDF metadata</option>
                        <option value="false">No - Minimal metadata</option>
                    </select>
                </div>

                <div id="progressContainer" class="hidden">
                    <div class="progress-bar">
                        <div id="progressFill" class="progress-fill"></div>
                    </div>
                    <div id="progressText" style="text-align: center; font-size: 0.8rem;">Extracting text...</div>
                </div>

                <div id="statsPanel" class="stats hidden">
                    <div class="stat">
                        <div class="stat-value" id="pageCount">0</div>
                        <div>Pages</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value" id="charCount">0</div>
                        <div>Characters</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value" id="chunkCount">0</div>
                        <div>Chunks</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Right Panel - Output -->
        <div class="card">
            <div class="card-header">
                <i class="fas fa-code"></i> LlamaIndex JSON Output
            </div>
            <div class="card-body">
                <div id="loadingIndicator" class="loading">
                    <div class="spinner"></div>
                    <p style="margin-top: 10px;">Processing PDF...</p>
                </div>
                <div id="jsonOutput" class="json-output">
                    <i class="fas fa-info-circle"></i> Upload a PDF to extract content as LlamaIndex JSON format
                </div>
                <div class="action-buttons">
                    <button id="copyJsonBtn" class="btn-secondary" disabled>
                        <i class="fas fa-copy"></i> Copy JSON
                    </button>
                    <button id="downloadJsonBtn" class="btn-secondary" disabled>
                        <i class="fas fa-download"></i> Download JSON
                    </button>
                    <button id="copyRagFormatBtn" class="btn-secondary" disabled>
                        <i class="fas fa-paste"></i> Copy RAG Format
                    </button>
                </div>
            </div>
        </div>
    </div>

   
</div>

    <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/146.js');
echo $js_content;
?>
</script>
   
    </main> 
   <?php 

<!-- Tool Content Section (Editable from Admin) -->
<?php
$tool_slug = 'pdf-to-llamaIndex-json-converter';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php'; ?>