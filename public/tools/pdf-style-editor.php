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
.upload-icon-wrapper{margin-bottom:1.5rem;display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap}
.btn-upload{background:#dc2626;border:none;padding:.8rem 2rem;border-radius:60px;font-size:1rem;font-weight:600;color:white;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:10px;margin-top:15px}
.btn-upload:hover{background:#b91c1c;transform:translateY(-2px)}
.badges-container{display:flex;justify-content:center;gap:16px;margin-top:22px;flex-wrap:wrap}
.badge-item{display:flex;align-items:center;gap:8px;background:#fee2e2;padding:6px 16px;border-radius:30px;color:#dc2626;font-size:.8rem;font-weight:600}

/* Stats bar */
.stats-bar{background:#fee2e2;padding:10px 15px;border-radius:10px;margin-bottom:1.5rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
.stats-item{font-size:.82rem;color:#b91c1c;font-weight:500;display:flex;align-items:center;gap:5px}

/* Main layout */
.editor-layout{display:flex;gap:1.5rem;align-items:flex-start}
.preview-col{flex:1.4;min-width:0}
.panel-col{width:300px;flex-shrink:0}

/* Section title */
.section-title{font-weight:700;font-size:1.05rem;color:#dc2626;margin-bottom:1rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}

/* Preview canvas area */
.preview-wrap{border:1px solid #fecaca;border-radius:1.2rem;overflow:hidden;background:#f3f4f6}
.preview-topbar{background:#fee2e2;padding:8px 14px;display:flex;align-items:center;gap:8px;border-bottom:1px solid #fecaca;flex-wrap:wrap}
.preview-dots{display:flex;gap:5px}
.preview-dot{width:10px;height:10px;border-radius:50%}
.page-nav{display:flex;align-items:center;gap:6px;font-size:.82rem;font-weight:600;color:#1f2937}
.page-nav button{width:26px;height:26px;border-radius:6px;border:1px solid #fecaca;background:white;color:#dc2626;cursor:pointer;font-size:.78rem;display:flex;align-items:center;justify-content:center;transition:all .2s}
.page-nav button:hover{background:#fee2e2}
.page-nav button:disabled{opacity:.4;cursor:not-allowed}
.zoom-ctrl{display:flex;align-items:center;gap:4px;font-size:.78rem;font-weight:600;color:#6b7280;margin-left:auto}
.zoom-ctrl button{width:22px;height:22px;border-radius:5px;border:1px solid #fecaca;background:white;color:#dc2626;cursor:pointer;font-size:.7rem;display:flex;align-items:center;justify-content:center}
.zoom-ctrl button:hover{background:#fee2e2}
.preview-canvas-scroll{overflow:auto;max-height:580px;display:flex;justify-content:center;padding:16px;background:#e5e7eb}
.preview-canvas-wrap{position:relative;display:inline-block;box-shadow:0 4px 20px rgba(0,0,0,.2)}
.preview-canvas-wrap canvas{display:block}

/* Panel styles */
.panel-section{background:#fef2f2;border:1px solid #fecaca;border-radius:1.2rem;padding:1.2rem;margin-bottom:1rem}
.panel-section-title{font-size:.8rem;font-weight:800;color:#dc2626;text-transform:uppercase;letter-spacing:.06em;margin-bottom:.9rem;display:flex;align-items:center;gap:6px}

/* Theme presets */
.theme-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:1rem}
.theme-card{border-radius:10px;padding:8px 6px;text-align:center;cursor:pointer;border:2px solid transparent;transition:all .2s;user-select:none}
.theme-card:hover{transform:scale(1.04)}
.theme-card.active{border-color:#dc2626}
.theme-swatch{width:100%;height:36px;border-radius:6px;margin-bottom:4px;display:flex;align-items:center;justify-content:center;font-size:.6rem;font-weight:700;overflow:hidden}
.theme-name{font-size:.65rem;font-weight:700;color:#374151}

/* Color pickers */
.color-row{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:.6rem}
.color-swatch{width:22px;height:22px;border-radius:6px;cursor:pointer;border:2px solid transparent;transition:all .2s;flex-shrink:0}
.color-swatch.active{border-color:#1f2937;transform:scale(1.15)}
.color-field-row{display:flex;align-items:center;gap:8px;margin-bottom:.7rem}
.color-field-label{font-size:.75rem;font-weight:600;color:#374151;min-width:90px}
.color-field-wrap{display:flex;align-items:center;gap:6px;flex:1}
.color-preview-box{width:28px;height:28px;border-radius:7px;border:2px solid #fecaca;cursor:pointer;flex-shrink:0;position:relative;overflow:hidden}
.color-preview-box input[type=color]{position:absolute;inset:-4px;width:calc(100%+8px);height:calc(100%+8px);opacity:0;cursor:pointer}
.hex-input{flex:1;padding:.35rem .6rem;border-radius:8px;border:1px solid #fecaca;font-size:.78rem;font-family:monospace;background:white;color:#1f2937}
.hex-input:focus{outline:none;border-color:#dc2626;box-shadow:0 0 0 2px rgba(220,38,38,.1)}

/* Sliders */
.slider-row{display:flex;align-items:center;gap:8px;margin-bottom:.7rem}
.slider-label{font-size:.75rem;font-weight:600;color:#374151;min-width:90px}
.slider-wrap{flex:1;display:flex;align-items:center;gap:6px}
.slider-wrap input[type=range]{flex:1;accent-color:#dc2626;height:4px}
.slider-val{font-size:.72rem;font-weight:700;color:#dc2626;min-width:36px;text-align:right}

/* Select */
.sel-row{display:flex;align-items:center;gap:8px;margin-bottom:.7rem}
.sel-label{font-size:.75rem;font-weight:600;color:#374151;min-width:90px}
select{flex:1;padding:.4rem .7rem;border-radius:8px;border:1px solid #fecaca;background:white;font-size:.8rem;cursor:pointer;color:#1f2937}
select:focus{outline:none;border-color:#dc2626;box-shadow:0 0 0 2px rgba(220,38,38,.1)}

/* Toggle */
.toggle-item{background:white;border:1px solid #fecaca;border-radius:10px;padding:9px 12px;display:flex;align-items:center;justify-content:space-between;margin-bottom:7px;cursor:pointer;transition:all .2s;user-select:none}
.toggle-item:hover{background:#fee2e2}
.toggle-item.on{background:#dcfce7;border-color:#bbf7d0}
.toggle-left{display:flex;align-items:center;gap:8px}
.toggle-icon{font-size:.85rem;color:#dc2626;width:16px;text-align:center}
.toggle-item.on .toggle-icon{color:#16a34a}
.toggle-text{font-size:.78rem;font-weight:600;color:#374151}
.toggle-sub{font-size:.65rem;color:#9ca3af;display:block}
.toggle-switch{width:34px;height:18px;background:#fecaca;border-radius:20px;position:relative;transition:all .2s;flex-shrink:0}
.toggle-switch::after{content:'';position:absolute;top:2px;left:2px;width:14px;height:14px;background:white;border-radius:50%;transition:all .2s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.toggle-item.on .toggle-switch{background:#16a34a}
.toggle-item.on .toggle-switch::after{left:18px}

/* Page range */
.page-range-wrap{display:flex;gap:8px;align-items:center;margin-bottom:.7rem}
.page-range-wrap select{flex:1}
.pg-range-input{flex:1;padding:.4rem .6rem;border-radius:8px;border:1px solid #fecaca;font-size:.78rem;background:white}
.pg-range-input:focus{outline:none;border-color:#dc2626}

/* Action button */
.btn-convert{background:#dc2626;width:100%;padding:.9rem;border:none;border-radius:50px;font-size:1rem;font-weight:bold;color:white;margin-top:.5rem;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:10px}
.btn-convert:hover:not(:disabled){background:#b91c1c;transform:translateY(-2px)}
.btn-convert:disabled{background:#fca5a5;cursor:not-allowed;transform:none}
.btn-preview{background:white;border:2px solid #dc2626;color:#dc2626;width:100%;padding:.75rem;border-radius:50px;font-size:.9rem;font-weight:700;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:.6rem}
.btn-preview:hover{background:#fef2f2}

/* Progress */
.progress-wrapper{margin-top:1rem;background:#fee2e2;border-radius:1rem;padding:1rem;text-align:center}
.progress-circle{width:56px;height:56px;position:relative;margin:10px auto}
.progress-circle svg{transform:rotate(-90deg)}
.progress-circle circle{fill:none;stroke-width:4}
.progress-circle .bg{stroke:#fecaca}
.progress-circle .fill{stroke:#dc2626;stroke-dasharray:163.36;stroke-dashoffset:163.36;transition:stroke-dashoffset .3s ease}
.progress-text-circle{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:.75rem;font-weight:bold;color:#dc2626}
.progress-text{margin-top:8px;font-weight:600;color:#b91c1c;font-size:.82rem}

/* Result */
.result-card{background:white;border:1px solid #fecaca;border-radius:1.5rem;padding:1.5rem;margin-top:1.5rem}
.result-card h3{font-size:1rem;font-weight:700;color:#1f2937;margin-bottom:1rem;display:flex;align-items:center;gap:8px}
.pbadge{padding:5px 12px;border-radius:20px;font-size:.75rem;font-weight:600;display:inline-flex;align-items:center;gap:6px;margin:3px}
.pbadge-green{background:#dcfce7;color:#166534;border:1px solid #bbf7d0}
.pbadge-blue{background:#dbeafe;color:#1e40af;border:1px solid #bfdbfe}
.pbadge-amber{background:#fef3c7;color:#92400e;border:1px solid #fde68a}
.meta-row{display:flex;justify-content:space-between;font-size:.8rem;color:#6b7280;padding:6px 0;border-bottom:1px solid #f3f4f6}
.meta-row span:last-child{font-weight:600;color:#1f2937}
.download-big{display:inline-flex;align-items:center;gap:8px;background:#dc2626;color:white;padding:10px 22px;border-radius:30px;font-size:.88rem;font-weight:600;cursor:pointer;transition:all .2s;margin-top:1rem;border:none}
.download-big:hover{background:#b91c1c}
.btn-secondary{background:#fef2f2;color:#dc2626;padding:.6rem 1.2rem;border:1px solid #fecaca;border-radius:50px;font-size:.83rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:8px;margin-top:1rem;margin-left:10px}
.btn-secondary:hover{background:#fee2e2}

.toast-message{position:fixed;bottom:30px;right:30px;background:#1f2937;color:white;padding:12px 24px;border-radius:60px;z-index:9999;display:flex;align-items:center;gap:10px;font-size:.9rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}
.hidden{display:none!important}
.notice{border-radius:10px;padding:10px 14px;font-size:.78rem;margin-bottom:1rem;display:flex;align-items:flex-start;gap:8px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af}
.notice i{margin-top:2px;flex-shrink:0}
.divider{height:1px;background:#fecaca;margin:.6rem 0}

@media(max-width:860px){
  .editor-layout{flex-direction:column}
  .panel-col{width:100%}
  .theme-grid{grid-template-columns:repeat(4,1fr)}
}
</style>

<div class="card">
  <div class="headert">
    <h1><i class="fas fa-palette"></i> PDF Style Editor</h1>
    <p>Change page background, text color, brightness, contrast, tint &amp; apply design themes — entirely in your browser</p>
   
  </div>

  <div class="main-content">

    <!-- Upload -->
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-palette" style="font-size:32px;color:#dc2626"></i></div>
        </div>
        <h3>Drop your PDF here to style it</h3>
        <p>Change background color, text tint, brightness, contrast and more — no upload, runs in your browser</p>
        <button id="selectFilesBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Choose PDF File</button>
        <div class="badges-container">
          <div class="badge-item"><i class="fas fa-lock"></i> Never uploaded</div>
          <div class="badge-item"><i class="fas fa-bolt"></i> Instant preview</div>
          <div class="badge-item"><i class="fas fa-gem"></i> Free</div>
        </div>
        <input type="file" id="fileInput" accept=".pdf" style="display:none">
      </div>
    </div>

    <!-- Editor -->
    <div id="editorPanel" class="hidden">
      <div class="stats-bar">
        <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="statFile">-</span></span>
        <span class="stats-item"><i class="fas fa-copy"></i> <span id="statPages">-</span> pages</span>
        <span class="stats-item"><i class="fas fa-ruler-combined"></i> <span id="statSize">-</span></span>
        <span class="stats-item"><i class="fas fa-palette"></i> Theme: <span id="statTheme">Custom</span></span>
      </div>

      <div class="editor-layout">

        <!-- Preview -->
        <div class="preview-col">
          <div class="section-title"><i class="fas fa-eye"></i> Live Preview</div>
          <div class="preview-wrap">
            <div class="preview-topbar">
              <div class="preview-dots">
                <div class="preview-dot" style="background:#ef4444"></div>
                <div class="preview-dot" style="background:#f59e0b"></div>
                <div class="preview-dot" style="background:#22c55e"></div>
              </div>
              <div class="page-nav" style="margin-left:10px">
                <button id="prevPage"><i class="fas fa-chevron-left"></i></button>
                <span>Page <span id="curPage">1</span> / <span id="totPages">1</span></span>
                <button id="nextPage"><i class="fas fa-chevron-right"></i></button>
              </div>
              <div class="zoom-ctrl">
                <button id="zoomOut"><i class="fas fa-search-minus"></i></button>
                <span id="zoomLabel">100%</span>
                <button id="zoomIn"><i class="fas fa-search-plus"></i></button>
                <button id="zoomFit" style="padding:0 6px;font-size:.62rem;font-weight:700;width:auto">Fit</button>
              </div>
            </div>
            <div class="preview-canvas-scroll">
              <div class="preview-canvas-wrap">
                <canvas id="pdfCanvas"></canvas>
              </div>
            </div>
          </div>

          <div class="notice" style="margin-top:1rem">
            <i class="fas fa-info-circle"></i>
            <span>Preview reflects your styling in real time. Exporting re-renders every page at high resolution with your chosen settings baked in. Text stays selectable in the original layer.</span>
          </div>
        </div>

        <!-- Settings panel -->
        <div class="panel-col">

          <!-- Themes -->
          <div class="panel-section">
            <div class="panel-section-title"><i class="fas fa-magic"></i> Quick Themes</div>
            <div class="theme-grid" id="themeGrid">
              <!-- Injected by JS -->
            </div>
          </div>

          <!-- Background -->
          <div class="panel-section">
            <div class="panel-section-title"><i class="fas fa-fill-drip"></i> Page Background</div>

            <div class="color-field-row">
              <div class="color-field-label">Background</div>
              <div class="color-field-wrap">
                <div class="color-preview-box" id="bgPreviewBox" style="background:#ffffff">
                  <input type="color" id="bgColorPicker" value="#ffffff">
                </div>
                <input type="text" class="hex-input" id="bgHex" value="#ffffff" maxlength="7" placeholder="#ffffff">
              </div>
            </div>

            <div class="color-row" id="bgSwatches">
              <div class="color-swatch active" style="background:#ffffff;border:1px solid #e5e7eb" data-color="#ffffff"></div>
              <div class="color-swatch" style="background:#1a1a2e" data-color="#1a1a2e"></div>
              <div class="color-swatch" style="background:#0f172a" data-color="#0f172a"></div>
              <div class="color-swatch" style="background:#fef9c3" data-color="#fef9c3"></div>
              <div class="color-swatch" style="background:#f0fdf4" data-color="#f0fdf4"></div>
              <div class="color-swatch" style="background:#f0f4ff" data-color="#f0f4ff"></div>
              <div class="color-swatch" style="background:#fff1f2" data-color="#fff1f2"></div>
              <div class="color-swatch" style="background:#1e1b4b" data-color="#1e1b4b"></div>
              <div class="color-swatch" style="background:#134e4a" data-color="#134e4a"></div>
              <div class="color-swatch" style="background:#451a03" data-color="#451a03"></div>
              <div class="color-swatch" style="background:#f5f5f0" data-color="#f5f5f0"></div>
              <div class="color-swatch" style="background:#e8e0d0" data-color="#e8e0d0"></div>
            </div>

            <div class="slider-row" style="margin-top:.4rem">
              <span class="slider-label">BG Opacity</span>
              <div class="slider-wrap">
                <input type="range" id="bgOpacity" min="0" max="100" value="100">
                <span class="slider-val" id="bgOpacityVal">100%</span>
              </div>
            </div>
          </div>

          <!-- Text / content tint -->
          <div class="panel-section">
            <div class="panel-section-title"><i class="fas fa-font"></i> Content Tint</div>

            <div class="color-field-row">
              <div class="color-field-label">Tint Color</div>
              <div class="color-field-wrap">
                <div class="color-preview-box" id="tintPreviewBox" style="background:#000000">
                  <input type="color" id="tintColorPicker" value="#000000">
                </div>
                <input type="text" class="hex-input" id="tintHex" value="#000000" maxlength="7" placeholder="#000000">
              </div>
            </div>

            <div class="color-row" id="tintSwatches">
              <div class="color-swatch active" style="background:#000000" data-color="#000000"></div>
              <div class="color-swatch" style="background:#ffffff;border:1px solid #e5e7eb" data-color="#ffffff"></div>
              <div class="color-swatch" style="background:#dc2626" data-color="#dc2626"></div>
              <div class="color-swatch" style="background:#1d4ed8" data-color="#1d4ed8"></div>
              <div class="color-swatch" style="background:#15803d" data-color="#15803d"></div>
              <div class="color-swatch" style="background:#7c3aed" data-color="#7c3aed"></div>
              <div class="color-swatch" style="background:#b45309" data-color="#b45309"></div>
              <div class="color-swatch" style="background:#0891b2" data-color="#0891b2"></div>
            </div>

            <div class="slider-row" style="margin-top:.4rem">
              <span class="slider-label">Tint Strength</span>
              <div class="slider-wrap">
                <input type="range" id="tintStrength" min="0" max="100" value="0">
                <span class="slider-val" id="tintStrengthVal">0%</span>
              </div>
            </div>
          </div>

          <!-- Image adjustments -->
          <div class="panel-section">
            <div class="panel-section-title"><i class="fas fa-sliders-h"></i> Image Adjustments</div>

            <div class="slider-row">
              <span class="slider-label">Brightness</span>
              <div class="slider-wrap">
                <input type="range" id="brightness" min="0" max="200" value="100">
                <span class="slider-val" id="brightnessVal">100%</span>
              </div>
            </div>
            <div class="slider-row">
              <span class="slider-label">Contrast</span>
              <div class="slider-wrap">
                <input type="range" id="contrast" min="0" max="200" value="100">
                <span class="slider-val" id="contrastVal">100%</span>
              </div>
            </div>
            <div class="slider-row">
              <span class="slider-label">Saturation</span>
              <div class="slider-wrap">
                <input type="range" id="saturation" min="0" max="300" value="100">
                <span class="slider-val" id="saturationVal">100%</span>
              </div>
            </div>
            <div class="slider-row">
              <span class="slider-label">Hue Rotate</span>
              <div class="slider-wrap">
                <input type="range" id="hueRotate" min="0" max="360" value="0">
                <span class="slider-val" id="hueRotateVal">0°</span>
              </div>
            </div>
            <div class="slider-row">
              <span class="slider-label">Sepia</span>
              <div class="slider-wrap">
                <input type="range" id="sepia" min="0" max="100" value="0">
                <span class="slider-val" id="sepiaVal">0%</span>
              </div>
            </div>

            <div class="divider"></div>
            <div class="toggle-item" id="toggleInvert" data-key="invert">
              <div class="toggle-left">
                <i class="toggle-icon fas fa-adjust"></i>
                <div><span class="toggle-text">Invert Colors</span><span class="toggle-sub">Dark mode / negative</span></div>
              </div>
              <div class="toggle-switch"></div>
            </div>
            <div class="toggle-item" id="toggleGrayscale" data-key="grayscale">
              <div class="toggle-left">
                <i class="toggle-icon fas fa-circle-half-stroke"></i>
                <div><span class="toggle-text">Grayscale</span><span class="toggle-sub">Black & white output</span></div>
              </div>
              <div class="toggle-switch"></div>
            </div>
          </div>

          <!-- Border / frame -->
          <div class="panel-section">
            <div class="panel-section-title"><i class="fas fa-border-all"></i> Page Border / Frame</div>

            <div class="toggle-item on" id="toggleBorder" data-key="border">
              <div class="toggle-left">
                <i class="toggle-icon fas fa-square"></i>
                <div><span class="toggle-text">Show Border</span><span class="toggle-sub">Draw a frame around content</span></div>
              </div>
              <div class="toggle-switch"></div>
            </div>

            <div id="borderOptions">
              <div class="color-field-row" style="margin-top:.6rem">
                <div class="color-field-label">Border Color</div>
                <div class="color-field-wrap">
                  <div class="color-preview-box" id="borderPreviewBox" style="background:#dc2626">
                    <input type="color" id="borderColorPicker" value="#dc2626">
                  </div>
                  <input type="text" class="hex-input" id="borderHex" value="#dc2626" maxlength="7" placeholder="#dc2626">
                </div>
              </div>
              <div class="slider-row">
                <span class="slider-label">Border Width</span>
                <div class="slider-wrap">
                  <input type="range" id="borderWidth" min="1" max="30" value="6">
                  <span class="slider-val" id="borderWidthVal">6px</span>
                </div>
              </div>
              <div class="sel-row">
                <span class="sel-label">Style</span>
                <select id="borderStyle">
                  <option value="solid">Solid</option>
                  <option value="double">Double line</option>
                  <option value="dashed">Dashed</option>
                  <option value="rounded">Rounded corners</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Page range -->
          <div class="panel-section">
            <div class="panel-section-title"><i class="fas fa-list-ol"></i> Apply To</div>
            <div class="page-range-wrap">
              <select id="applyTo" style="flex:none;width:100%">
                <option value="all">All pages</option>
                <option value="current">Current page only</option>
                <option value="odd">Odd pages</option>
                <option value="even">Even pages</option>
                <option value="custom">Custom range…</option>
              </select>
            </div>
            <div id="customRangeWrap" class="hidden" style="margin-top:6px">
              <input class="pg-range-input" id="customRange" type="text" placeholder="e.g. 1,3,5-8" style="width:100%">
            </div>
          </div>

          <!-- Output -->
          <div class="panel-section">
            <div class="panel-section-title"><i class="fas fa-file-export"></i> Output Quality</div>
            <div class="sel-row">
              <span class="sel-label">Resolution</span>
              <select id="renderScale">
                <option value="1.5">Standard (1.5×)</option>
                <option value="2" selected>High (2×)</option>
                <option value="3">Ultra (3×)</option>
              </select>
            </div>
            <div class="sel-row">
              <span class="sel-label">JPEG Quality</span>
              <select id="jpegQuality">
                <option value="0.85">High (85%)</option>
                <option value="0.92" selected>Best (92%)</option>
                <option value="0.98">Near lossless (98%)</option>
              </select>
            </div>
          </div>

          <!-- Actions -->
          <button class="btn-preview" id="previewBtn"><i class="fas fa-eye"></i> Refresh Preview</button>
          <button class="btn-convert" id="exportBtn"><i class="fas fa-download"></i> Export Styled PDF</button>

          <div id="progressArea" class="progress-wrapper hidden">
            <div class="progress-circle">
              <svg width="56" height="56">
                <circle class="bg" cx="28" cy="28" r="24"/>
                <circle class="fill" cx="28" cy="28" r="24"/>
              </svg>
              <div id="progressPercent" class="progress-text-circle">0%</div>
            </div>
            <div id="progressMsg" class="progress-text">Exporting…</div>
          </div>
        </div>
      </div>

      <!-- Result -->
      <div id="resultSection" class="hidden">
        <div class="result-card">
          <h3><i class="fas fa-check-circle" style="color:#16a34a"></i> Styled PDF Ready</h3>
          <div id="resBadges" style="margin-bottom:1rem"></div>
          <div class="meta-row"><span>File</span><span id="resFile">-</span></div>
          <div class="meta-row"><span>Pages exported</span><span id="resPgs">-</span></div>
          <div class="meta-row"><span>Theme applied</span><span id="resTheme">-</span></div>
          <div class="meta-row"><span>Background</span><span id="resBg">-</span></div>
          <div class="meta-row"><span>Adjustments</span><span id="resAdj">-</span></div>
          <div class="meta-row"><span>File size</span><span id="resSize">-</span></div>
          <div>
            <button class="download-big" id="dlBtn"><i class="fas fa-download"></i> Download Styled PDF</button>
            <button class="btn-secondary" id="keepEditingBtn"><i class="fas fa-palette"></i> Keep Editing</button>
            <button class="btn-secondary" id="styleAnotherBtn"><i class="fas fa-plus"></i> Style Another</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script>
   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/105.js');
echo $js_content;
?>
</script>
    </main> 
   <?php 

<!-- Tool Content Section (Editable from Admin) -->
<?php
$tool_slug = 'pdf-style-editor';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php'; ?>