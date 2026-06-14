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
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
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
            padding: 10px;
            text-align: center;
            color: #333;
            margin-bottom:11px;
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
        .badge-group {
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
            justify-content: center;
            margin-top: 6px;
        }

        .badge {
            background: rgba(255,255,255,0.2);
            padding: 2px 8px;
            border-radius: 20px;
            font-size: 0.6rem;
        }

        .main-layout {
            display: flex;
            height: calc(100vh - 130px);
            min-height: 600px;
        }

        /* Sidebar Tools */
        .tools-sidebar {
            width: 280px;
            background: #fef2f2;
            border-right: 1px solid #fecaca;
            display: flex;
            flex-direction: column;
            overflow-y: auto;
        }

        .tool-section {
            padding: 1rem;
            border-bottom: 1px solid #fecaca;
        }

        .tool-title {
            font-weight: 700;
            color: #dc2626;
            margin-bottom: 0.8rem;
            font-size: 0.85rem;
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .tool-buttons {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }

        .tool-btn {
            background: white;
            border: 1px solid #fecaca;
            padding: 8px 12px;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s;
            font-size: 0.75rem;
            display: inline-flex;
            align-items: center;
            gap: 5px;
        }

        .tool-btn:hover {
            background: #fee2e2;
            border-color: #dc2626;
        }

        .color-preview {
            width: 30px;
            height: 30px;
            border-radius: 6px;
            border: 1px solid #fecaca;
            cursor: pointer;
        }

        .image-upload-area {
            border: 1px dashed #dc2626;
            border-radius: 8px;
            padding: 0.8rem;
            text-align: center;
            cursor: pointer;
            background: white;
            margin-top: 8px;
        }

        .image-upload-area:hover {
            background: #fee2e2;
        }

        /* Canvas Area */
        .canvas-area {
            flex: 1;
            background: #f8fafc;
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }

        .canvas-toolbar {
            background: white;
            padding: 0.8rem 1rem;
            border-bottom: 1px solid #e2e8f0;
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            align-items: center;
        }

        .canvas-container {
            flex: 1;
            overflow: auto;
            padding: 1.5rem;
            display: flex;
            justify-content: center;
            background: #e2e8f0;
        }

        .canvas {
            width: 800px;
            min-height: 1000px;
            background: white;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
            position: relative;
            overflow: hidden;
        }

        .element {
            position: absolute;
            cursor: move;
            user-select: none;
        }

        .element.selected {
            outline: 2px solid #dc2626;
            outline-offset: 2px;
        }

        .element-text {
            padding: 5px;
            background: transparent;
            white-space: pre-wrap;
            word-break: break-word;
        }

        .element-image {
            background-size: contain;
            background-repeat: no-repeat;
            background-position: center;
        }

        .resize-handle {
            position: absolute;
            bottom: 0;
            right: 0;
            width: 10px;
            height: 10px;
            background: #dc2626;
            cursor: nw-resize;
            border-radius: 50%;
        }

        /* Properties Panel */
        .properties-panel {
            width: 280px;
            background: #fef2f2;
            border-left: 1px solid #fecaca;
            padding: 1rem;
            overflow-y: auto;
        }

        .prop-group {
            margin-bottom: 1rem;
        }

        .prop-label {
            font-size: 0.7rem;
            font-weight: 600;
            color: #b91c1c;
            margin-bottom: 5px;
        }

        .prop-input {
            width: 100%;
            padding: 6px 8px;
            border: 1px solid #fecaca;
            border-radius: 6px;
            font-size: 0.8rem;
        }

        .btn {
            padding: 8px 16px;
            border: none;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 0.8rem;
        }

        .btn-primary {
            background: #dc2626;
            color: white;
        }
        .btn-primary:hover { background: #b91c1c; }
        .btn-secondary {
            background: #fef2f2;
            color: #dc2626;
            border: 1px solid #fecaca;
        }
        .btn-secondary:hover { background: #fee2e2; }

        .toast-container {
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 1000;
        }
        .toast {
            background: #1f2937;
            color: white;
            padding: 10px 18px;
            border-radius: 40px;
            margin-top: 8px;
            display: flex;
            align-items: center;
            gap: 8px;
            animation: slideIn 0.3s ease;
            font-size: 0.85rem;
        }
        .toast.success { background: #10b981; }
        @keyframes slideIn {
            from { opacity: 0; transform: translateX(100px); }
            to { opacity: 1; transform: translateX(0); }
        }

        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 2000;
        }
        .loading-card {
            background: white;
            padding: 25px;
            border-radius: 20px;
            text-align: center;
        }
        .spinner {
            width: 40px;
            height: 40px;
            border: 4px solid #fecaca;
            border-top-color: #dc2626;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 12px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
    </style>

<div class="card">
   <div class="headert">
        <h1><i class="fas fa-palette"></i> PDF Builder Studio</h1>
        <p>Like Canva for PDF - Drag & drop elements, add images, text, shapes, then export as PDF</p>
        
    </div>

    <div class="main-layout">
        <!-- Left Tools -->
        <div class="tools-sidebar">
            <div class="tool-section">
                <div class="tool-title"><i class="fas fa-font"></i> Add Text</div>
                <div class="tool-buttons">
                    <button class="tool-btn" onclick="addTextElement('Heading Text', 24, '#dc2626')"><i class="fas fa-heading"></i> Heading</button>
                    <button class="tool-btn" onclick="addTextElement('Body text goes here. Double-click to edit.', 14, '#333333')"><i class="fas fa-paragraph"></i> Paragraph</button>
                    <button class="tool-btn" onclick="addTextElement('Title', 32, '#dc2626')"><i class="fas fa-tag"></i> Title</button>
                </div>
            </div>

            <div class="tool-section">
                <div class="tool-title"><i class="fas fa-shapes"></i> Add Shapes</div>
                <div class="tool-buttons">
                    <button class="tool-btn" onclick="addShapeElement('rectangle', '#dc2626')"><i class="fas fa-square"></i> Rectangle</button>
                    <button class="tool-btn" onclick="addShapeElement('circle', '#dc2626')"><i class="fas fa-circle"></i> Circle</button>
                    <button class="tool-btn" onclick="addShapeElement('rounded', '#10b981')"><i class="fas fa-border-all"></i> Rounded Box</button>
                </div>
            </div>

            <div class="tool-section">
                <div class="tool-title"><i class="fas fa-image"></i> Add Image</div>
                <div class="image-upload-area" id="imageUploadArea">
                    <i class="fas fa-cloud-upload-alt"></i> Click to upload image
                    <input type="file" id="imageInput" accept="image/*" hidden>
                </div>
            </div>

            <div class="tool-section">
                <div class="tool-title"><i class="fas fa-palette"></i> Background Color</div>
                <input type="color" id="bgColor" value="#ffffff" style="width: 100%; height: 40px; border: 1px solid #fecaca; border-radius: 8px; cursor: pointer;">
            </div>

            <div class="tool-section">
                <div class="tool-title"><i class="fas fa-layer-group"></i> Page Settings</div>
                <button class="tool-btn" onclick="addNewPage()" style="width: 100%; justify-content: center;"><i class="fas fa-plus"></i> Add New Page</button>
                <div style="margin-top: 8px; display: flex; gap: 5px; flex-wrap: wrap;" id="pageTabs"></div>
            </div>
        </div>

        <!-- Canvas Area -->
        <div class="canvas-area">
            <div class="canvas-toolbar">
                <button class="btn btn-secondary" onclick="deleteSelected()"><i class="fas fa-trash"></i> Delete Selected</button>
                <button class="btn btn-secondary" onclick="bringToFront()"><i class="fas fa-arrow-up"></i> Bring to Front</button>
                <button class="btn btn-secondary" onclick="sendToBack()"><i class="fas fa-arrow-down"></i> Send to Back</button>
                <button class="btn btn-primary" onclick="exportToPDF()"><i class="fas fa-file-pdf"></i> Export as PDF</button>
                <button class="btn btn-secondary" onclick="clearCanvas()"><i class="fas fa-trash-alt"></i> Clear Page</button>
            </div>
            <div class="canvas-container" id="canvasContainer">
                <div id="canvas" class="canvas" style="background: white;"></div>
            </div>
        </div>

        <!-- Right Properties -->
        <div class="properties-panel">
            <div class="prop-group">
                <div class="prop-label">Selected Element Properties</div>
                <div id="noSelectionMsg" style="font-size: 0.7rem; color: #6b7280; text-align: center; padding: 10px;">No element selected</div>
                <div id="propControls" style="display: none;">
                    <div class="prop-group">
                        <div class="prop-label">X Position</div>
                        <input type="number" id="propX" class="prop-input" step="1">
                    </div>
                    <div class="prop-group">
                        <div class="prop-label">Y Position</div>
                        <input type="number" id="propY" class="prop-input" step="1">
                    </div>
                    <div class="prop-group">
                        <div class="prop-label">Width</div>
                        <input type="number" id="propW" class="prop-input" step="1">
                    </div>
                    <div class="prop-group">
                        <div class="prop-label">Height</div>
                        <input type="number" id="propH" class="prop-input" step="1">
                    </div>
                    <div class="prop-group">
                        <div class="prop-label">Font Size (text)</div>
                        <input type="number" id="propFontSize" class="prop-input" step="1">
                    </div>
                    <div class="prop-group">
                        <div class="prop-label">Color</div>
                        <input type="color" id="propColor" class="prop-input">
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<div class="toast-container" id="toastContainer"></div>
<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card"><div class="spinner"></div><p>Generating PDF...</p></div>
</div>
   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/90.js');
echo $js_content;
?>
</script>
    </main> 
    <?php 

<!-- Tool Content Section (Editable from Admin) -->
<?php
$tool_slug = 'pdf-builder';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php'; ?>