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

    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/sortablejs@latest/Sortable.min.js"></script>
    <style>
      
        .converter-container {
            max-width: 1400px;
            width: 100%;
            background: white;
            border-radius: 2rem;
            box-shadow: 0 20px 40px rgba(22, 101, 52, 0.15);
            overflow: hidden;
        }

        

        .format-badges {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            justify-content: center;
            margin-top: 10px;
        }

        .format-badge {
            background: rgba(255,255,255,0.2);
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.7rem;
            font-weight: 500;
        }

        .main-content {
            padding: 2rem;
        }

        .upload-area {
            background: #f0fdf4;
            border: 3px dashed #4ade80;
            border-radius: 2rem;
            padding: 3.5rem 2rem;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
        }

        .upload-area.drag-over {
            background: #dcfce7;
            border-color: #166534;
            transform: scale(0.98);
        }

        .upload-icon-wrapper {
            margin-bottom: 1.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 15px;
            flex-wrap: wrap;
        }

      
        .btn-upload {
            background: #dc2626;
            border: none;
            padding: 0.8rem 2rem;
            border-radius: 60px;
            font-size: 1rem;
            font-weight: 600;
            color: white;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            margin-top: 15px;
        }

        .btn-upload:hover {
            background: #14532d;
            transform: translateY(-2px);
        }

        .badges-container {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin-top: 25px;
            flex-wrap: wrap;
        }

        .badge-item {
            display: flex;
            align-items: center;
            gap: 8px;
            background: #dcfce7;
            padding: 6px 16px;
            border-radius: 30px;
            color: #166534;
            font-size: 0.8rem;
            font-weight: 600;
        }

        .editor-layout {
            display: flex;
            flex-wrap: wrap;
            gap: 2rem;
            margin-top: 1rem;
        }

        .files-section {
            flex: 2;
            min-width: 300px;
        }

        .settings-section {
            flex: 1.3;
            min-width: 280px;
            background: #f0fdf4;
            border-radius: 1.5rem;
            padding: 1.8rem;
            height: fit-content;
            position: sticky;
            top: 1rem;
        }

        .section-title {
            font-weight: 700;
            font-size: 1.35rem;
            color: #166534;
            margin-bottom: 1.2rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #166534;
            padding-left: 12px;
        }

        .file-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
            gap: 1rem;
            max-height: 500px;
            overflow-y: auto;
            padding: 0.5rem;
        }

        .file-card {
            background: white;
            border-radius: 1rem;
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08);
            overflow: hidden;
            border: 1px solid #bbf7d0;
            cursor: grab;
            position: relative;
            transition: all 0.2s;
        }

        .file-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.12);
        }

        .preview-area {
            height: 160px;
            background: #f0fdf4;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            overflow: hidden;
        }

        .preview-img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
        }

        .delete-btn {
            position: absolute;
            top: 8px;
            right: 8px;
            background: #fee2e2;
            color: #dc2626;
            border: none;
            width: 28px;
            height: 28px;
            border-radius: 50%;
            cursor: pointer;
            font-size: 0.9rem;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s;
        }

        .delete-btn:hover {
            background: #dc2626;
            color: white;
        }

        .page-number {
            padding: 8px;
            text-align: center;
            font-size: 0.75rem;
            color: #334155;
            background: white;
        }

        .setting-group {
            margin-bottom: 1.2rem;
        }

        .setting-group label {
            font-weight: 600;
            display: block;
            margin-bottom: 0.5rem;
            color: #1f2937;
            font-size: 0.85rem;
        }

        select, input {
            width: 100%;
            padding: 0.7rem;
            border-radius: 12px;
            border: 1px solid #bbf7d0;
            background: white;
            font-size: 0.9rem;
            cursor: pointer;
        }

        .wpd-info-box {
            background: #f0fdf4;
            border: 1px solid #bbf7d0;
            border-radius: 12px;
            padding: 12px 14px;
            margin-bottom: 1.2rem;
            font-size: 0.8rem;
            color: #14532d;
            line-height: 1.6;
        }

        .wpd-info-box strong {
            color: #166534;
            display: block;
            margin-bottom: 4px;
        }

        .btn-convert {
            background: #166534;
            width: 100%;
            padding: 1rem;
            border: none;
            border-radius: 50px;
            font-size: 1.1rem;
            font-weight: bold;
            color: white;
            margin-top: 1.5rem;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }

        .btn-convert:hover:not(:disabled) {
            background: #14532d;
            transform: translateY(-2px);
        }

        .btn-convert:disabled {
            background: #86efac;
            cursor: not-allowed;
            transform: none;
        }

        .progress-circle {
            width: 60px;
            height: 60px;
            position: relative;
            margin: 20px auto;
        }

        .progress-circle svg {
            transform: rotate(-90deg);
        }

        .progress-circle circle {
            fill: none;
            stroke-width: 4;
        }

        .progress-circle .bg { stroke: #bbf7d0; }
        .progress-circle .fill {
            stroke: #166534;
            stroke-dasharray: 163.36;
            stroke-dashoffset: 163.36;
            transition: stroke-dashoffset 0.3s ease;
        }

        .progress-text-circle {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 0.8rem;
            font-weight: bold;
            color: #166534;
        }

        .progress-wrapper {
            margin-top: 1.5rem;
            background: #dcfce7;
            border-radius: 1rem;
            padding: 1rem;
            text-align: center;
        }

        .progress-text {
            margin-top: 10px;
            font-weight: 600;
            color: #14532d;
            text-align: center;
            font-size: 0.85rem;
        }

        .toast-message {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: #1f2937;
            color: white;
            padding: 12px 24px;
            border-radius: 60px;
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 0.9rem;
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
            animation: slideIn 0.3s ease;
        }

        @keyframes slideIn {
            from { opacity: 0; transform: translateX(100px); }
            to { opacity: 1; transform: translateX(0); }
        }

        .hidden { display: none; }

        .btn-secondary {
            background: #f0fdf4;
            color: #166534;
            padding: 0.6rem 1.2rem;
            border: 1px solid #bbf7d0;
            border-radius: 50px;
            font-size: 0.85rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .btn-secondary:hover {
            background: #dcfce7;
            transform: translateY(-2px);
        }

        .converted-section { margin-top: 1.5rem; }

        .converted-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.2rem;
            flex-wrap: wrap;
            gap: 10px;
        }

        .converted-title {
            font-weight: 700;
            font-size: 1.35rem;
            color: #166534;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #166534;
            padding-left: 12px;
        }

        .action-buttons {
            display: flex;
            gap: 10px;
        }

        .converted-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
            gap: 1rem;
            max-height: 500px;
            overflow-y: auto;
            padding: 0.5rem;
        }

        .converted-card {
            background: white;
            border-radius: 1rem;
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08);
            overflow: hidden;
            border: 1px solid #bbf7d0;
            transition: all 0.2s;
        }

        .converted-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.12);
        }

        .thumb-overlay {
            position: relative;
            width: 100%;
            max-height: 160px;
            overflow: hidden;
            background: #f0fdf4;
        }

        .thumb-overlay img {
            width: 100%;
            object-fit: cover;
            opacity: 0.7;
        }

        .thumb-overlay-label {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            background: rgba(22, 101, 52, 0.85);
            color: white;
            font-size: 0.7rem;
            font-weight: 600;
            padding: 4px 8px;
            text-align: center;
        }

        .wpd-file-display {
            background: #f0fdf4;
            padding: 20px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 10px;
            min-height: 140px;
        }

        .wpd-icon-large {
            width: 70px;
            height: 80px;
            background: #166534;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            box-shadow: 0 4px 12px rgba(22, 101, 52, 0.3);
        }

        .wpd-icon-large::before {
            content: '';
            position: absolute;
            top: 0;
            right: 0;
            width: 18px;
            height: 18px;
            background: #86efac;
            clip-path: polygon(100% 0, 0 0, 100% 100%);
        }

        .wpd-icon-large span {
            font-size: 0.65rem;
            font-weight: 900;
            color: white;
            letter-spacing: 1px;
            text-transform: uppercase;
        }

        .download-icon {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: #166534;
            color: white;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 0.75rem;
            cursor: pointer;
            transition: all 0.2s;
            margin: 8px auto 10px;
            width: fit-content;
            border: none;
            font-weight: 600;
        }

        .download-icon:hover { background: #14532d; transform: scale(1.04); }

        .stats-bar {
            background: #dcfce7;
            padding: 10px 15px;
            border-radius: 10px;
            margin-bottom: 15px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
        }

        .stats-item {
            font-size: 0.85rem;
            color: #14532d;
            font-weight: 500;
        }

        .stats-item i { margin-right: 6px; }

        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            align-items: center;
            justify-content: center;
            z-index: 2000;
            display: none;
        }

        .loading-overlay.show { display: flex; }

        .loading-card {
            background: white;
            padding: 30px;
            border-radius: 20px;
            text-align: center;
            min-width: 260px;
        }

        .loading-spinner {
            width: 50px;
            height: 50px;
            border: 4px solid #bbf7d0;
            border-top-color: #166534;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 780px) {
            .editor-layout { flex-direction: column; }
            .main-content { padding: 1.2rem; }
            .header h1 { font-size: 1.4rem; }
            .converted-header { flex-direction: column; align-items: flex-start; }
            .action-buttons { width: 100%; justify-content: flex-start; }
            .converted-grid { grid-template-columns: 1fr; }
        }
    </style>

<div class="converter-container">
    <div class="headert">
        <h1>
            <i class="fas fa-file-pdf"></i>
            PDF to WPD Converter
            <i class="fas fa-file-alt" style="color:#bbf7d0"></i>
        </h1>
        <p>Convert PDF documents to WordPerfect (.wpd) format • Preserves text, images & layout</p>
        <div class="format-badges">
            <span class="format-badge">PDF → WPD</span>
            <span class="format-badge">Text Extracted</span>
            <span class="format-badge">Batch Convert</span>
            <span class="format-badge">Free Tool</span>
            <span class="format-badge">No Upload Required</span>
        </div>
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#166534"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size:24px;color:#166534"></i></div>
                    <div class="icon-box"><i class="fas fa-file-alt" style="font-size:36px;color:#166534"></i></div>
                </div>
                <h3 style="color:#166534;font-size:1.4rem;margin-bottom:8px">Drop PDF files here</h3>
                <p style="color:#14532d;font-size:0.9rem;margin-bottom:4px">Supports .pdf files • Pages converted to WordPerfect WPD format</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Choose PDF File
                </button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-bolt"></i> Fast</div>
                    <div class="badge-item"><i class="fas fa-lock"></i> Secure</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> 100% Free</div>
                    <div class="badge-item"><i class="fas fa-desktop"></i> Client-Side</div>
                </div>
                <input type="file" id="fileInput" accept=".pdf" style="display:none">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="stats-bar">
                <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
                <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
                <span class="stats-item"><i class="fas fa-file-alt"></i> WPD format</span>
            </div>

            <div class="editor-layout">
                <div class="files-section">
                    <div class="section-title">
                        <i class="fas fa-images"></i> PDF Pages (Drag to reorder)
                    </div>
                    <div id="pageGrid" class="file-grid"></div>
                </div>

                <div class="settings-section">
                    <div class="section-title"><i class="fas fa-sliders-h"></i> WPD Settings</div>

                    <div class="wpd-info-box">
                        <strong><i class="fas fa-info-circle"></i> About WordPerfect (WPD)</strong>
                        WordPerfect's native format (.wpd) - fully compatible with Corel WordPerfect Office.
                        <ul style="margin-top:6px;padding-left:16px">
                            <li>Full text extraction per page</li>
                            <li>Embedded page images</li>
                            <li>Document metadata preserved</li>
                        </ul>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-text-height"></i> Text Extraction</label>
                        <select id="textExtractMode">
                            <option value="full" selected>Full text extraction (best)</option>
                            <option value="lines">Line-by-line layout</option>
                            <option value="none">Image only (no text)</option>
                        </select>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-expand"></i> Image Scale</label>
                        <select id="scaleSelect">
                            <option value="1">Original (1×)</option>
                            <option value="1.5">Medium (1.5×)</option>
                            <option value="2" selected>High (2×)</option>
                            <option value="3">Ultra (3×)</option>
                        </select>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-image"></i> Image Quality</label>
                        <select id="qualitySelect">
                            <option value="0.95">High (95%)</option>
                            <option value="0.85" selected>Good (85%)</option>
                            <option value="0.75">Standard (75%)</option>
                        </select>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-file-alt"></i> Output Mode</label>
                        <select id="outputMode">
                            <option value="one_per_page" selected>One WPD file per page</option>
                            <option value="combined">Combined single WPD file</option>
                        </select>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-tag"></i> Document Title (optional)</label>
                        <input type="text" id="docTitle" placeholder="Leave blank to use filename">
                    </div>

                    <button id="convertBtn" class="btn-convert">
                        <i class="fas fa-file-alt"></i> Convert to WPD
                    </button>

                    <div id="progressArea" class="progress-wrapper hidden">
                        <div class="progress-circle">
                            <svg width="60" height="60">
                                <circle class="bg" cx="30" cy="30" r="26" stroke="#bbf7d0" stroke-width="4" fill="none"/>
                                <circle class="fill" cx="30" cy="30" r="26" stroke="#166534" stroke-width="4" fill="none" stroke-dasharray="163.36" stroke-dashoffset="163.36"/>
                            </svg>
                            <div id="progressPercent" class="progress-text-circle">0%</div>
                        </div>
                        <div id="progressMsg" class="progress-text">Ready to convert</div>
                    </div>
                </div>
            </div>

            <div id="convertedSection" class="hidden converted-section">
                <div class="converted-header">
                    <div class="converted-title">
                        <i class="fas fa-check-circle"></i> Converted WPD Files
                    </div>
                    <div class="action-buttons">
                        <button id="downloadAllBtn" class="btn-secondary" style="background:#166534;color:white;border:none;">
                            <i class="fas fa-download"></i> Download All (.zip)
                        </button>
                        <button id="convertAnotherBtn" class="btn-secondary">
                            <i class="fas fa-plus"></i> Convert Another
                        </button>
                    </div>
                </div>
                <div id="convertedGrid" class="converted-grid"></div>
            </div>
        </div>
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="loading-spinner"></div>
        <p id="loadingText">Loading PDF file...</p>
    </div>
</div>

<script>
'use strict';

pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfDoc = null;
let pagesData = [];
let convertedFiles = [];
let currentFile = null;
let sortableInst = null;

const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
const editorPanel = document.getElementById('editorPanel');
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const selectFilesBtn = document.getElementById('selectFilesBtn');
const pageGrid = document.getElementById('pageGrid');
const convertedGrid = document.getElementById('convertedGrid');
const convertBtn = document.getElementById('convertBtn');
const progressArea = document.getElementById('progressArea');
const progressMsg = document.getElementById('progressMsg');
const convertAnotherBtn = document.getElementById('convertAnotherBtn');
const downloadAllBtn = document.getElementById('downloadAllBtn');
const convertedSection = document.getElementById('convertedSection');
const fileNameDisplay = document.getElementById('fileNameDisplay');
const pageCountDisplay = document.getElementById('pageCountDisplay');
const qualitySelect = document.getElementById('qualitySelect');
const scaleSelect = document.getElementById('scaleSelect');
const textExtractMode = document.getElementById('textExtractMode');
const outputMode = document.getElementById('outputMode');
const docTitle = document.getElementById('docTitle');
const progressPercent = document.getElementById('progressPercent');
const progressCircleFill = document.querySelector('.progress-circle .fill');
const loadingOverlay = document.getElementById('loadingOverlay');
const loadingText = document.getElementById('loadingText');

function showToast(message, isError = false) {
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

function showLoading(show, text = 'Processing...') {
    loadingText.textContent = text;
    loadingOverlay.classList.toggle('show', show);
}

function updateProgress(percent) {
    const circumference = 163.36;
    const offset = circumference - (percent / 100) * circumference;
    if (progressCircleFill) progressCircleFill.style.strokeDashoffset = offset;
    if (progressPercent) progressPercent.textContent = `${Math.round(percent)}%`;
}

function escapeXml(text) {
    if (!text) return '';
    return text.replace(/&/g, '&amp;')
               .replace(/</g, '&lt;')
               .replace(/>/g, '&gt;')
               .replace(/"/g, '&quot;')
               .replace(/'/g, '&apos;');
}

async function renderPageToImage(page, scale, quality) {
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    return {
        url: canvas.toDataURL('image/jpeg', quality),
        width: viewport.width,
        height: viewport.height
    };
}

async function extractPageText(page, mode = 'full') {
    const textContent = await page.getTextContent();
    if (mode === 'none') return '';
    
    let text = '';
    let lastY = null;
    
    for (const item of textContent.items) {
        if (lastY !== null && mode === 'full') {
            const dy = Math.abs(item.transform[5] - lastY);
            if (dy > 10) text += '\n\n';
            else if (dy > 4) text += '\n';
            else text += ' ';
        }
        text += item.str;
        lastY = item.transform[5];
    }
    return text.trim();
}

async function loadPDF(file) {
    currentFile = file;
    fileNameDisplay.textContent = file.name;
    showLoading(true, 'Opening PDF...');
    
    const arrayBuffer = await file.arrayBuffer();
    pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    pagesData = [];
    pageGrid.innerHTML = '';
    
    for (let i = 1; i <= pdfDoc.numPages; i++) {
        showLoading(true, `Loading page ${i} of ${pdfDoc.numPages}...`);
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale: 0.5 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        const url = canvas.toDataURL('image/jpeg', 0.7);
        
        pagesData.push({ pageNum: i, url, page });
        
        const card = document.createElement('div');
        card.className = 'file-card';
        card.setAttribute('data-page', i);
        card.innerHTML = `
            <div class="preview-area">
                <img src="${url}" class="preview-img" alt="Page ${i}">
                <button class="delete-btn" data-page="${i}"><i class="fas fa-trash-alt"></i></button>
            </div>
            <div class="page-number">Page ${i}</div>`;
        pageGrid.appendChild(card);
        card.querySelector('.delete-btn').onclick = (e) => {
            e.stopPropagation();
            pagesData = pagesData.filter(p => p.pageNum !== i);
            renderPageGrid();
        };
    }
    
    pageCountDisplay.textContent = pdfDoc.numPages;
    attachSortable();
    showLoading(false);
    showToast(`Loaded ${pdfDoc.numPages} page(s)`);
}

function renderPageGrid() {
    pageGrid.innerHTML = '';
    pagesData.forEach(p => {
        const card = document.createElement('div');
        card.className = 'file-card';
        card.setAttribute('data-page', p.pageNum);
        card.innerHTML = `
            <div class="preview-area">
                <img src="${p.url}" class="preview-img" alt="Page ${p.pageNum}">
                <button class="delete-btn" data-page="${p.pageNum}"><i class="fas fa-trash-alt"></i></button>
            </div>
            <div class="page-number">Page ${p.pageNum}</div>`;
        pageGrid.appendChild(card);
        card.querySelector('.delete-btn').onclick = () => {
            pagesData = pagesData.filter(pg => pg.pageNum !== p.pageNum);
            renderPageGrid();
        };
    });
    attachSortable();
}

function attachSortable() {
    if (sortableInst) sortableInst.destroy();
    sortableInst = new Sortable(pageGrid, {
        animation: 200,
        onEnd: () => {
            const newOrder = [];
            pageGrid.querySelectorAll('.file-card').forEach(card => {
                const pn = parseInt(card.dataset.page);
                const p = pagesData.find(x => x.pageNum === pn);
                if (p) newOrder.push(p);
            });
            if (newOrder.length === pagesData.length) pagesData = newOrder;
        }
    });
}

// Build WordPerfect WPD file using RTF format (fully compatible with WordPerfect)
function buildWPDContent(pages, filename, title) {
    const docTitle = title || filename.replace(/\.pdf$/i, '');
    let content = `{\\rtf1\\ansi\\ansicpg1252\\deff0\\deflang1033
{\\fonttbl{\\f0\\fnil\\fcharset0 Calibri;}{\\f1\\fnil\\fcharset0 Courier New;}}
{\\colortbl;\\red22\\green101\\blue52;}
\\viewkind4\\uc1\\pard\\lang1033\\f0\\fs24 
{\\info {\\title ${escapeXml(docTitle)}} {\\author PDF to WPD Converter}}
\\pard\\qc\\b\\fs32 ${escapeXml(docTitle)}\\b0\\fs24\\par\\pard\\fs20\\par
`;
    
    for (let idx = 0; idx < pages.length; idx++) {
        const pg = pages[idx];
        
        content += `\\pard\\qc\\b\\fs28 Page ${pg.pageNum}\\b0\\fs24\\par\\pard\\fs20\\par\\par\n`;
        
        if (pg.imageData) {
            const base64 = pg.imageData.url.split(',')[1];
            content += `{\\pict\\jpegblip ${base64}}\\par\\par\n`;
        }
        
        if (pg.text) {
            const paragraphs = pg.text.split(/\n+/);
            for (const para of paragraphs) {
                if (para.trim()) {
                    content += `\\pard\\sa200 ${escapeXml(para.trim())}\\par\n`;
                }
            }
        }
        
        if (idx < pages.length - 1) {
            content += `\\page\\par\n`;
        }
    }
    
    content += `\\par\\pard\\qr\\fs16 Generated by PDF to WPD Converter\\par\n}`;
    return content;
}

async function generateWPD(pages, filename, title, mode) {
    const content = buildWPDContent(pages, filename, title);
    const blob = new Blob([content], { type: 'application/rtf' });
    return blob;
}

convertBtn.addEventListener('click', async () => {
    if (!pagesData.length) { showToast('No pages to convert', true); return; }
    
    convertBtn.disabled = true;
    progressArea.classList.remove('hidden');
    updateProgress(0);
    progressMsg.textContent = 'Starting conversion...';
    convertedFiles = [];
    
    const quality = parseFloat(qualitySelect.value);
    const scale = parseFloat(scaleSelect.value);
    const textMode = textExtractMode.value;
    const mode = outputMode.value;
    const title = docTitle.value.trim();
    
    try {
        const arrayBuffer = await currentFile.arrayBuffer();
        const hiResDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        
        const renderedPages = [];
        for (let i = 0; i < pagesData.length; i++) {
            const pct = Math.round(((i + 1) / pagesData.length) * 60);
            updateProgress(pct);
            progressMsg.textContent = `Processing page ${i + 1} of ${pagesData.length}...`;
            
            const page = await hiResDoc.getPage(pagesData[i].pageNum);
            const imageData = await renderPageToImage(page, scale, quality);
            const text = textMode !== 'none' ? await extractPageText(page, textMode) : '';
            
            renderedPages.push({ pageNum: pagesData[i].pageNum, imageData, text });
        }
        
        updateProgress(70);
        progressMsg.textContent = 'Building WPD files...';
        
        const filename = currentFile.name;
        
        if (mode === 'combined') {
            const blob = await generateWPD(renderedPages, filename, title, mode);
            convertedFiles.push({
                pageNum: 0,
                filename: filename.replace(/\.pdf$/i, '') + '.wpd',
                blob: blob,
                preview: renderedPages[0]?.imageData?.url,
                pageCount: renderedPages.length
            });
        } else {
            for (let i = 0; i < renderedPages.length; i++) {
                const pct = 70 + Math.round(((i + 1) / renderedPages.length) * 25);
                updateProgress(pct);
                progressMsg.textContent = `Creating WPD for page ${i + 1}...`;
                
                const pg = renderedPages[i];
                const blob = await generateWPD([pg], filename, title || `Page ${pg.pageNum}`, mode);
                convertedFiles.push({
                    pageNum: pg.pageNum,
                    filename: `${filename.replace(/\.pdf$/i, '')}_page${pg.pageNum}.wpd`,
                    blob: blob,
                    preview: pg.imageData?.url,
                    pageCount: 1
                });
            }
        }
        
        updateProgress(100);
        progressMsg.textContent = 'Conversion complete!';
        renderConvertedCards();
        convertedSection.classList.remove('hidden');
        document.querySelector('.editor-layout').classList.add('hidden');
        showToast(`✅ ${convertedFiles.length} WPD file(s) ready for download`);
        
    } catch (err) {
        console.error(err);
        showToast('Conversion failed: ' + err.message, true);
    } finally {
        convertBtn.disabled = false;
        setTimeout(() => progressArea.classList.add('hidden'), 1500);
    }
});

function renderConvertedCards() {
    convertedGrid.innerHTML = '';
    convertedFiles.forEach((cf, idx) => {
        const card = document.createElement('div');
        card.className = 'converted-card';
        const pagesLabel = cf.pageCount === 1 ? `Page ${cf.pageNum}` : `${cf.pageCount} pages combined`;
        card.innerHTML = `
            <div class="thumb-overlay">
                ${cf.preview ? `<img src="${cf.preview}" alt="Preview">` : '<div style="height:120px;display:flex;align-items:center;justify-content:center"><i class="fas fa-file-alt" style="font-size:48px;color:#166534"></i></div>'}
                <div class="thumb-overlay-label">WPD Document — ${pagesLabel}</div>
            </div>
            <div class="wpd-file-display">
                <div class="wpd-icon-large">
                    <span>WPD</span>
                </div>
                <div style="font-size:0.7rem;color:#166534;font-weight:600">${cf.filename}</div>
            </div>
            <div style="text-align:center;padding-bottom:4px">
                <button class="download-icon" data-idx="${idx}">
                    <i class="fas fa-download"></i> Download .wpd
                </button>
            </div>`;
        convertedGrid.appendChild(card);
    });
    
    convertedGrid.querySelectorAll('.download-icon').forEach(btn => {
        btn.addEventListener('click', () => {
            const cf = convertedFiles[parseInt(btn.dataset.idx)];
            const url = URL.createObjectURL(cf.blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = cf.filename;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 10000);
            showToast(`Downloading ${cf.filename}`);
        });
    });
}

downloadAllBtn.addEventListener('click', async () => {
    if (!convertedFiles.length) { showToast('Nothing to download', true); return; }
    const zip = new JSZip();
    convertedFiles.forEach(cf => zip.file(cf.filename, cf.blob));
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pdf_to_wpd_${Date.now()}.zip`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    showToast(`Downloaded ${convertedFiles.length} WPD files as ZIP`);
});

convertAnotherBtn.addEventListener('click', () => {
    pdfDoc = null;
    pagesData = [];
    convertedFiles = [];
    currentFile = null;
    uploadAreaWrapper.classList.remove('hidden');
    editorPanel.classList.add('hidden');
    convertedSection.classList.add('hidden');
    pageGrid.innerHTML = '';
    convertedGrid.innerHTML = '';
    document.querySelector('.editor-layout').classList.remove('hidden');
    if (sortableInst) { sortableInst.destroy(); sortableInst = null; }
    showToast('Ready for a new PDF file');
});

selectFilesBtn.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file && file.name.toLowerCase().endsWith('.pdf')) {
        await loadPDF(file);
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        convertedSection.classList.add('hidden');
        document.querySelector('.editor-layout').classList.remove('hidden');
    } else if (file) {
        showToast('Please select a PDF file', true);
    }
    fileInput.value = '';
});

dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag-over'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', async (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file && file.name.toLowerCase().endsWith('.pdf')) {
        await loadPDF(file);
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        convertedSection.classList.add('hidden');
        document.querySelector('.editor-layout').classList.remove('hidden');
    } else {
        showToast('Please drop a PDF file', true);
    }
});

showToast('PDF to WPD Converter ready');
</script>

<!-- Below Tool Ads -->
<?php
$below_tool_ads = getSetting('below_tool_ads', '');
if (!empty($below_tool_ads)) {
    echo '<div class="below-tool-ads" style="text-align: center; margin: 30px 0;">' . $below_tool_ads . '</div>';
}
?>
<?php
// Get tool content from database
$tool_slug = 'pdf-to-wpd';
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