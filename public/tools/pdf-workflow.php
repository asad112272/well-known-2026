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

<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>
/* ── TOKENS ───────────────────────────────────────────────────────────────── */
:root{
  --bg:#0c0e14;
  --bg1:#111420;
  --bg2:#181c2a;
  --bg3:#1e2336;
  --bg4:#252c40;
  --bg5:#2c3450;
  --border:#2a3050;
  --border2:#3a4468;
  --text:#c8ceea;
  --text2:#7a84aa;
  --text3:#434d6e;
  --teal:#00d2b4;
  --teal2:#00a896;
  --tealdim:rgba(0,210,180,.12);
  --amber:#f0a030;
  --amberdim:rgba(240,160,48,.1);
  --red:#e85050;
  --green:#30d490;
  --purple:#9b6cf0;
  --blue:#4a90f0;
  --sidebar:220px;
  --topbar:46px;
  --propbar:260px;
}

/* ── TOPBAR ─────────────────────────────────────────────────────────────── */
.topbar{height:var(--topbar);background:var(--bg1);border-bottom:1px solid var(--border);display:flex;align-items:center;padding:0 14px;gap:10px;flex-shrink:0;z-index:100;position:relative}
.brand{display:flex;align-items:center;gap:8px;padding-right:14px;border-right:1px solid var(--border)}
.brand-logo{width:26px;height:26px;background:linear-gradient(135deg,var(--teal),var(--amber));border-radius:6px;display:flex;align-items:center;justify-content:center;font-family:'IBM Plex Mono',monospace;font-weight:600;font-size:11px;color:#000}
.brand-name{font-family:'IBM Plex Mono',monospace;font-weight:600;font-size:14px;letter-spacing:-.3px}
.brand-name em{color:var(--teal);font-style:normal}
.tb-btn{padding:5px 12px;border-radius:6px;border:1px solid var(--border2);background:var(--bg3);color:var(--text);font-size:12px;font-weight:500;cursor:pointer;font-family:'Inter',sans-serif;display:flex;align-items:center;gap:6px;transition:.15s;white-space:nowrap}
.tb-btn:hover{background:var(--bg4);border-color:var(--text3);color:#fff}
.tb-btn.run{background:var(--teal);border-color:var(--teal);color:#000;font-weight:700}
.tb-btn.run:hover{background:var(--teal2);border-color:var(--teal2)}
.tb-btn.run:disabled{background:var(--bg3);color:var(--text3);border-color:var(--border);cursor:not-allowed}
.tb-btn.danger{border-color:rgba(232,80,80,.3);color:var(--red)}
.tb-btn.danger:hover{background:rgba(232,80,80,.1)}
.tb-sep{width:1px;height:20px;background:var(--border);flex-shrink:0}
.tb-spacer{flex:1}
.status-pill{padding:4px 12px;border-radius:20px;font-size:11px;font-family:'IBM Plex Mono',monospace;font-weight:500;border:1px solid var(--border);background:var(--bg2);color:var(--text2);display:flex;align-items:center;gap:6px}
.status-dot{width:7px;height:7px;border-radius:50%;background:var(--text3)}
.status-pill.ready .status-dot{background:var(--teal);box-shadow:0 0 6px var(--teal)}
.status-pill.running .status-dot{background:var(--amber);box-shadow:0 0 6px var(--amber);animation:pulse .8s infinite}
.status-pill.error .status-dot{background:var(--red);box-shadow:0 0 6px var(--red)}
.status-pill.done .status-dot{background:var(--green);box-shadow:0 0 6px var(--green)}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}

/* ── LAYOUT ──────────────────────────────────────────────────────────────── */
.app-body{display:flex;height:calc(100vh - var(--topbar));overflow:hidden}

/* ── SIDEBAR ─────────────────────────────────────────────────────────────── */
.sidebar{width:var(--sidebar);background:var(--bg1);border-right:1px solid var(--border);display:flex;flex-direction:column;flex-shrink:0;overflow:hidden}
.sb-search{padding:10px;border-bottom:1px solid var(--border);flex-shrink:0}
.sb-search input{width:100%;padding:6px 10px;border-radius:6px;border:1px solid var(--border2);background:var(--bg2);color:var(--text);font-size:12px;outline:none;font-family:'Inter',sans-serif}
.sb-search input::placeholder{color:var(--text3)}
.sb-search input:focus{border-color:var(--teal)}
.sb-body{flex:1;overflow-y:auto;padding:8px}
.sb-body::-webkit-scrollbar{width:3px}
.sb-body::-webkit-scrollbar-thumb{background:var(--bg5);border-radius:3px}
.sb-group-title{font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:var(--text3);padding:6px 4px 5px;display:flex;align-items:center;gap:6px}
.sb-group-title::after{content:'';flex:1;height:1px;background:var(--border)}
.node-chip{padding:6px 8px;border-radius:7px;border:1px solid var(--border);background:var(--bg2);cursor:grab;display:flex;align-items:center;gap:8px;margin-bottom:4px;transition:.15s;user-select:none}
.node-chip:hover{border-color:var(--border2);background:var(--bg3);transform:translateX(2px)}
.node-chip:active{cursor:grabbing;opacity:.7}
.chip-icon{width:22px;height:22px;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:11px;flex-shrink:0}
.chip-label{font-size:11.5px;font-weight:500;color:var(--text);line-height:1.2}
.chip-desc{font-size:9.5px;color:var(--text3);line-height:1.2}

/* ── CANVAS ──────────────────────────────────────────────────────────────── */
.canvas-wrap{flex:1;position:relative;overflow:hidden;background:var(--bg)}
#flowCanvas{width:100%;height:100%;display:block}
.canvas-grid{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(circle,var(--border) 1px,transparent 1px);background-size:24px 24px;opacity:.5}
.canvas-overlay{position:absolute;inset:0;pointer-events:none}

/* Nodes on canvas */
.flow-node{position:absolute;min-width:188px;border-radius:10px;border:1.5px solid var(--border2);background:var(--bg2);cursor:default;user-select:none;box-shadow:0 4px 20px rgba(0,0,0,.4);transition:box-shadow .15s;z-index:2}
.flow-node:hover{box-shadow:0 6px 28px rgba(0,0,0,.5)}
.flow-node.selected{border-color:var(--teal);box-shadow:0 0 0 2px rgba(0,210,180,.2),0 6px 28px rgba(0,0,0,.5)}
.flow-node.running{border-color:var(--amber);box-shadow:0 0 0 2px rgba(240,160,48,.25),0 6px 28px rgba(0,0,0,.5)}
.flow-node.done{border-color:var(--green);box-shadow:0 0 0 2px rgba(48,212,144,.2)}
.flow-node.error{border-color:var(--red);box-shadow:0 0 0 2px rgba(232,80,80,.2)}
.node-header{padding:8px 10px;border-radius:8px 8px 0 0;display:flex;align-items:center;gap:7px;cursor:move;border-bottom:1px solid var(--border)}
.node-header-icon{width:24px;height:24px;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:12px;flex-shrink:0}
.node-header-label{font-size:12px;font-weight:600;color:#fff;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.node-header-close{width:16px;height:16px;border-radius:50%;background:rgba(255,255,255,.08);border:none;color:var(--text3);cursor:pointer;font-size:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:.12s}
.node-header-close:hover{background:var(--red);color:#fff}
.node-body{padding:8px 10px}
.node-status{font-size:10px;font-family:'IBM Plex Mono',monospace;color:var(--text3);margin-bottom:4px;min-height:14px;display:flex;align-items:center;gap:4px}
.node-ports{display:flex;flex-direction:column;gap:3px}
.port-row{display:flex;align-items:center;gap:5px}
.port-row.out{justify-content:flex-end}
.port-dot{width:11px;height:11px;border-radius:50%;border:2px solid var(--border2);background:var(--bg3);cursor:crosshair;transition:.15s;flex-shrink:0;position:relative;z-index:3}
.port-dot:hover,.port-dot.active{background:var(--teal);border-color:var(--teal);box-shadow:0 0 8px var(--teal)}
.port-dot.occupied{background:var(--teal2);border-color:var(--teal)}
.port-dot.out-port{background:var(--amber);border-color:var(--amber);cursor:crosshair}
.port-dot.out-port:hover{box-shadow:0 0 8px var(--amber)}
.port-dot.out-port.occupied{background:var(--amber)}
.port-label{font-size:10px;color:var(--text3);font-family:'IBM Plex Mono',monospace}
.node-tag{display:inline-flex;padding:1px 6px;border-radius:3px;font-size:9px;font-weight:600;font-family:'IBM Plex Mono',monospace;text-transform:uppercase;margin-top:4px}

/* ── PROPERTIES PANEL ────────────────────────────────────────────────────── */
.propbar{width:var(--propbar);background:var(--bg1);border-left:1px solid var(--border);display:flex;flex-direction:column;flex-shrink:0;overflow:hidden}
.prop-header{padding:12px 14px 10px;border-bottom:1px solid var(--border);flex-shrink:0}
.prop-header-title{font-size:12px;font-weight:600;color:#fff;display:flex;align-items:center;gap:8px}
.prop-header-sub{font-size:10px;color:var(--text3);margin-top:2px;font-family:'IBM Plex Mono',monospace}
.prop-body{flex:1;overflow-y:auto;padding:10px 12px}
.prop-body::-webkit-scrollbar{width:3px}
.prop-body::-webkit-scrollbar-thumb{background:var(--bg5);border-radius:3px}
.prop-sec{margin-bottom:14px}
.prop-sec-title{font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:var(--text3);margin-bottom:7px;display:flex;align-items:center;gap:5px}
.prop-sec-title::before{content:'';display:block;width:3px;height:10px;background:var(--teal);border-radius:2px}
.prop-field{margin-bottom:8px}
.prop-label{font-size:10.5px;color:var(--text2);margin-bottom:3px;display:flex;justify-content:space-between;align-items:center}
.prop-val-badge{font-family:'IBM Plex Mono',monospace;font-size:10px;color:var(--amber);background:var(--amberdim);padding:1px 5px;border-radius:3px}
.prop-inp{width:100%;padding:6px 9px;border-radius:6px;border:1px solid var(--border2);background:var(--bg2);color:var(--text);font-size:12px;outline:none;font-family:'Inter',sans-serif;transition:.15s}
.prop-inp:focus{border-color:var(--teal);background:var(--bg3)}
.prop-inp::placeholder{color:var(--text3)}
select.prop-inp{cursor:pointer}
.prop-range{width:100%;-webkit-appearance:none;height:3px;border-radius:2px;background:var(--bg5);outline:none;cursor:pointer;accent-color:var(--teal)}
.prop-range::-webkit-slider-thumb{-webkit-appearance:none;width:13px;height:13px;border-radius:50%;background:var(--teal);cursor:pointer;border:2px solid var(--bg1);box-shadow:0 0 6px rgba(0,210,180,.3)}
.prop-toggle-row{display:flex;gap:5px}
.prop-toggle{flex:1;padding:5px 4px;border-radius:6px;border:1px solid var(--border2);background:var(--bg2);color:var(--text2);font-size:11px;font-weight:500;cursor:pointer;text-align:center;transition:.15s;font-family:'Inter',sans-serif}
.prop-toggle:hover{border-color:var(--border);color:var(--text)}
.prop-toggle.on{background:var(--tealdim);border-color:var(--teal);color:var(--teal)}
.prop-btn{width:100%;padding:7px;border-radius:7px;border:1px solid var(--border2);background:var(--bg3);color:var(--text);font-size:12px;font-weight:500;cursor:pointer;font-family:'Inter',sans-serif;display:flex;align-items:center;justify-content:center;gap:6px;transition:.15s;margin-bottom:5px}
.prop-btn:hover{border-color:var(--teal);background:var(--tealdim);color:var(--teal)}
.prop-btn.primary{background:var(--tealdim);border-color:var(--teal);color:var(--teal);font-weight:600}
.prop-btn.primary:hover{background:var(--teal);color:#000}
.prop-btn.warn{border-color:rgba(240,160,48,.3);color:var(--amber)}
.prop-btn.warn:hover{background:var(--amberdim)}
.no-sel{padding:20px 14px;text-align:center;color:var(--text3);font-size:12px;line-height:1.7}
.no-sel .no-sel-icon{font-size:28px;margin-bottom:8px;opacity:.3}
.log-area{background:var(--bg);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:10.5px;font-family:'IBM Plex Mono',monospace;color:var(--text2);max-height:120px;overflow-y:auto;line-height:1.7}
.log-area::-webkit-scrollbar{width:3px}
.log-area::-webkit-scrollbar-thumb{background:var(--bg5);border-radius:3px}
.log-line{display:flex;gap:6px}
.log-time{color:var(--text3);flex-shrink:0}
.log-ok{color:var(--green)}
.log-warn{color:var(--amber)}
.log-err{color:var(--red)}
.log-info{color:var(--teal)}

/* ── MINI-MAP ────────────────────────────────────────────────────────────── */
.minimap{position:absolute;bottom:14px;right:14px;width:150px;height:90px;background:rgba(17,20,32,.85);border:1px solid var(--border2);border-radius:8px;overflow:hidden;backdrop-filter:blur(4px)}
#minimapCanvas{width:100%;height:100%;display:block}

/* ── EDGE SVG ────────────────────────────────────────────────────────────── */
#edgeSvg{position:absolute;inset:0;pointer-events:none;overflow:visible}
.edge-path{fill:none;stroke:var(--teal);stroke-width:2;opacity:.75;transition:opacity .15s}
.edge-path:hover{opacity:1;stroke-width:2.5}
.edge-path.preview{stroke-dasharray:6 4;opacity:.5;animation:dash .5s linear infinite}
.edge-path.selected{stroke:var(--amber);stroke-width:2.5;opacity:1}
@keyframes dash{to{stroke-dashoffset:-10}}
.edge-arrow{fill:var(--teal)}
.edge-del-btn{cursor:pointer;display:none}
.edge-group:hover .edge-del-btn{display:block}
.edge-group:hover .edge-path{stroke:var(--amber);stroke-width:2.5;opacity:1}

/* ── CONTEXT MENU ────────────────────────────────────────────────────────── */
.ctx-menu{position:fixed;background:var(--bg2);border:1px solid var(--border2);border-radius:8px;padding:4px;z-index:1000;min-width:160px;box-shadow:0 8px 32px rgba(0,0,0,.5);display:none}
.ctx-item{padding:6px 12px;border-radius:5px;cursor:pointer;font-size:12px;color:var(--text);display:flex;align-items:center;gap:8px;transition:.1s}
.ctx-item:hover{background:var(--bg4);color:#fff}
.ctx-item.danger{color:var(--red)}
.ctx-item.danger:hover{background:rgba(232,80,80,.15)}
.ctx-sep{height:1px;background:var(--border);margin:3px 0}

/* ── ZOOM CONTROLS ───────────────────────────────────────────────────────── */
.zoom-controls{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);display:flex;gap:5px;background:rgba(17,20,32,.85);border:1px solid var(--border2);border-radius:8px;padding:5px;backdrop-filter:blur(4px)}
.zc-btn{width:28px;height:28px;border-radius:5px;border:1px solid var(--border);background:var(--bg3);color:var(--text2);cursor:pointer;font-size:14px;display:flex;align-items:center;justify-content:center;transition:.12s;font-family:'IBM Plex Mono',monospace;font-size:12px}
.zc-btn:hover{background:var(--bg4);color:#fff;border-color:var(--teal)}
.zc-lbl{padding:0 8px;display:flex;align-items:center;font-size:11px;font-family:'IBM Plex Mono',monospace;color:var(--amber);min-width:46px;justify-content:center}

/* ── MODAL ───────────────────────────────────────────────────────────────── */
.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:900;display:none;align-items:center;justify-content:center;backdrop-filter:blur(4px)}
.modal-overlay.open{display:flex}
.modal{background:var(--bg2);border:1px solid var(--border2);border-radius:12px;padding:22px;min-width:360px;max-width:500px;width:90%}
.modal h3{font-size:14px;font-weight:600;color:#fff;margin-bottom:6px;display:flex;align-items:center;gap:8px}
.modal p{font-size:12px;color:var(--text2);margin-bottom:14px;line-height:1.6}
.modal input{width:100%;padding:8px 10px;border-radius:7px;border:1px solid var(--border2);background:var(--bg3);color:var(--text);font-size:13px;outline:none;margin-bottom:12px;font-family:'Inter',sans-serif}
.modal input:focus{border-color:var(--teal)}
.modal-btns{display:flex;gap:8px;justify-content:flex-end}
.modal-btn{padding:7px 16px;border-radius:7px;border:1px solid var(--border2);background:var(--bg3);color:var(--text);font-size:12px;font-weight:500;cursor:pointer;font-family:'Inter',sans-serif;transition:.15s}
.modal-btn:hover{background:var(--bg4)}
.modal-btn.primary{background:var(--teal);border-color:var(--teal);color:#000;font-weight:700}
.modal-btn.primary:hover{background:var(--teal2)}
.saved-list{max-height:180px;overflow-y:auto;margin-bottom:10px;display:flex;flex-direction:column;gap:4px}
.saved-item{padding:8px 10px;border-radius:6px;border:1px solid var(--border);background:var(--bg3);display:flex;align-items:center;gap:8px;cursor:pointer;transition:.12s}
.saved-item:hover{border-color:var(--teal);background:var(--bg4)}
.saved-item-name{flex:1;font-size:12px;color:var(--text)}
.saved-item-date{font-size:10px;color:var(--text3);font-family:'IBM Plex Mono',monospace}

/* ── TOAST ────────────────────────────────────────────────────────────────── */
.toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(0);background:var(--bg3);border:1px solid var(--border2);color:var(--text);padding:8px 18px;border-radius:8px;font-size:12px;z-index:9999;font-family:'IBM Plex Mono',monospace;pointer-events:none;animation:tUp .2s ease;box-shadow:0 4px 20px rgba(0,0,0,.4)}
@keyframes tUp{from{opacity:0;transform:translateX(-50%) translateY(6px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
.hidden{display:none!important}
</style>

<!-- ════ TOPBAR ════════════════════════════════════════════════════════════ -->
<div class="topbar">
  <div class="brand">
    <div class="brand-logo">PF</div>
    <div class="brand-name">PDF<em>Flow</em></div>
  </div>
  <button class="tb-btn run" id="runBtn" onclick="runWorkflow()">▶ Run</button>
  <div class="tb-sep"></div>
  <button class="tb-btn" onclick="clearCanvas()">✕ Clear</button>
  <button class="tb-btn" onclick="showSaveModal()">💾 Save</button>
  <button class="tb-btn" onclick="showLoadModal()">📂 Load</button>
  <div class="tb-sep"></div>
  <button class="tb-btn" onclick="exportWorkflow()">⬆ Export JSON</button>
  <label class="tb-btn" style="cursor:pointer">⬇ Import JSON<input type="file" accept=".json" style="display:none" onchange="importWorkflow(this)"></label>
  <div class="tb-sep"></div>
  <button class="tb-btn" onclick="autoLayout()">⊞ Auto Layout</button>
  <div class="tb-spacer"></div>
  <div class="status-pill" id="statusPill">
    <span class="status-dot"></span>
    <span id="statusText">Ready — <span id="nodeCountLabel">0 nodes</span></span>
  </div>
</div>

<!-- ════ BODY ══════════════════════════════════════════════════════════════ -->
<div class="app-body">

<!-- ── SIDEBAR ── -->
<div class="sidebar">
  <div class="sb-search">
    <input type="text" id="nodeSearch" placeholder="Search nodes…" oninput="filterNodes(this.value)">
  </div>
  <div class="sb-body" id="sidebarBody"></div>
</div>

<!-- ── CANVAS ── -->
<div class="canvas-wrap" id="canvasWrap">
  <div class="canvas-grid" id="canvasGrid"></div>
  <svg id="edgeSvg" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="arrowTeal" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
        <path d="M0,0 L0,6 L8,3 z" fill="var(--teal)" opacity=".75"/>
      </marker>
      <marker id="arrowAmber" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
        <path d="M0,0 L0,6 L8,3 z" fill="var(--amber)"/>
      </marker>
    </defs>
  </svg>
  <div id="nodesContainer"></div>
  <div class="zoom-controls">
    <button class="zc-btn" onclick="zoomCanvas(-0.15)">−</button>
    <span class="zc-lbl" id="zoomLabel">100%</span>
    <button class="zc-btn" onclick="zoomCanvas(0.15)">+</button>
    <button class="zc-btn" onclick="fitView()" title="Fit View">⊡</button>
    <button class="zc-btn" onclick="resetView()" title="Reset">↺</button>
  </div>
  <div class="minimap"><canvas id="minimapCanvas"></canvas></div>
</div>

<!-- ── PROPERTIES ── -->
<div class="propbar">
  <div class="prop-header">
    <div class="prop-header-title" id="propTitle">
      <span id="propTitleIcon" style="font-size:16px"></span>
      <span id="propTitleText">Properties</span>
    </div>
    <div class="prop-header-sub" id="propSubtitle">Select a node to configure it</div>
  </div>
  <div class="prop-body" id="propBody">
    <div class="no-sel">
      <div class="no-sel-icon">⬡</div>
      <div>Drag a node from the left panel onto the canvas, then connect them to build your PDF pipeline.</div>
      <div style="margin-top:12px;font-size:11px;color:var(--text3)">Tip: Right-click on the canvas or a node for context options.</div>
    </div>
  </div>
</div>

</div><!-- end .app-body -->

<!-- ════ MODALS ════════════════════════════════════════════════════════════ -->
<div class="modal-overlay" id="saveModal">
  <div class="modal">
    <h3>💾 Save Workflow</h3>
    <p>Give your workflow a name to save it locally in this browser.</p>
    <input type="text" id="saveNameInp" placeholder="e.g. Monthly Report Pipeline" maxlength="60">
    <div class="modal-btns">
      <button class="modal-btn" onclick="closeSaveModal()">Cancel</button>
      <button class="modal-btn primary" onclick="saveWorkflow()">Save</button>
    </div>
  </div>
</div>
<div class="modal-overlay" id="loadModal">
  <div class="modal">
    <h3>📂 Load Workflow</h3>
    <p>Choose a previously saved workflow to restore.</p>
    <div class="saved-list" id="savedList"></div>
    <div class="modal-btns">
      <button class="modal-btn" onclick="closeLoadModal()">Cancel</button>
    </div>
  </div>
</div>
<div class="ctx-menu" id="ctxMenu"></div>

<script>
'use strict';
/* ════════════════════════════════════════════════════════════════════════════
   NODE DEFINITIONS
════════════════════════════════════════════════════════════════════════════ */
const NODE_DEFS = [
  // ── INPUT ──
  { group:'Input / Output', id:'input_pdf', label:'PDF Input', icon:'📄', color:'#4a90f0', colorDim:'rgba(74,144,240,.12)',
    desc:'Upload or reference PDF file(s)',
    ports:{ in:[], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'files',type:'file',label:'PDF File(s)',accept:'.pdf'},
      {key:'mode',type:'select',label:'Mode',options:['single','multiple'],default:'single'},
    ]
  },
  { group:'Input / Output', id:'output_pdf', label:'PDF Output', icon:'📥', color:'#30d490', colorDim:'rgba(48,212,144,.12)',
    desc:'Download or save the processed PDF',
    ports:{ in:[{id:'in',label:'PDF'}], out:[] },
    config:[
      {key:'filename',type:'text',label:'Filename',default:'output.pdf'},
      {key:'auto_download',type:'bool',label:'Auto-download',default:true},
    ]
  },
  // ── ORGANIZE ──
  { group:'Organize', id:'merge_pdf', label:'Merge PDFs', icon:'⊕', color:'#9b6cf0', colorDim:'rgba(155,108,240,.12)',
    desc:'Combine multiple PDFs into one',
    ports:{ in:[{id:'in1',label:'PDF 1'},{id:'in2',label:'PDF 2'},{id:'in3',label:'PDF 3'}], out:[{id:'out',label:'Merged PDF'}] },
    config:[
      {key:'order',type:'select',label:'Order',options:['input order','reverse'],default:'input order'},
    ]
  },
  { group:'Organize', id:'split_pdf', label:'Split PDF', icon:'⊘', color:'#9b6cf0', colorDim:'rgba(155,108,240,.12)',
    desc:'Split PDF into multiple files',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'Output Files'}] },
    config:[
      {key:'mode',type:'select',label:'Split by',options:['every page','page ranges','every N pages','file size'],default:'every page'},
      {key:'n',type:'number',label:'N (pages)',default:1},
      {key:'ranges',type:'text',label:'Page ranges',default:'1-3, 5, 7-9'},
    ]
  },
  { group:'Organize', id:'extract_pages', label:'Extract Pages', icon:'📑', color:'#9b6cf0', colorDim:'rgba(155,108,240,.12)',
    desc:'Extract specific pages to new PDF',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'pages',type:'text',label:'Page selection',default:'1,3,5-8'},
    ]
  },
  { group:'Organize', id:'delete_pages', label:'Delete Pages', icon:'🗑', color:'#e85050', colorDim:'rgba(232,80,80,.1)',
    desc:'Remove specific pages',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'pages',type:'text',label:'Pages to delete',default:'2,4'},
    ]
  },
  { group:'Organize', id:'reorder_pages', label:'Reorder Pages', icon:'↕', color:'#9b6cf0', colorDim:'rgba(155,108,240,.12)',
    desc:'Rearrange page order',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'order',type:'text',label:'New order (e.g. 3,1,2)',default:''},
    ]
  },
  { group:'Organize', id:'reverse_pages', label:'Reverse Pages', icon:'⇄', color:'#9b6cf0', colorDim:'rgba(155,108,240,.12)',
    desc:'Reverse the page order',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[]
  },
  { group:'Organize', id:'rotate_pdf', label:'Rotate Pages', icon:'↻', color:'#9b6cf0', colorDim:'rgba(155,108,240,.12)',
    desc:'Rotate pages by degrees',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'degrees',type:'select',label:'Rotation',options:['90','180','270','-90'],default:'90'},
      {key:'pages',type:'text',label:'Apply to pages',default:'all'},
    ]
  },
  { group:'Organize', id:'add_blank', label:'Add Blank Page', icon:'➕', color:'#9b6cf0', colorDim:'rgba(155,108,240,.12)',
    desc:'Insert blank page(s)',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'position',type:'select',label:'Position',options:['start','end','after page'],default:'end'},
      {key:'page',type:'number',label:'After page #',default:1},
      {key:'count',type:'number',label:'Count',default:1},
    ]
  },
  // ── EDIT ──
  { group:'Edit & Annotate', id:'watermark', label:'Add Watermark', icon:'🔏', color:'#f0a030', colorDim:'rgba(240,160,48,.1)',
    desc:'Stamp text/image watermark',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'text',type:'text',label:'Watermark text',default:'CONFIDENTIAL'},
      {key:'opacity',type:'range',label:'Opacity',min:5,max:100,default:30},
      {key:'position',type:'select',label:'Position',options:['center','diagonal','top-right','bottom-left'],default:'diagonal'},
      {key:'color',type:'color',label:'Color',default:'#ff0000'},
      {key:'font_size',type:'number',label:'Font size',default:48},
      {key:'pages',type:'text',label:'Apply to pages',default:'all'},
    ]
  },
  { group:'Edit & Annotate', id:'header_footer', label:'Header & Footer', icon:'≡', color:'#f0a030', colorDim:'rgba(240,160,48,.1)',
    desc:'Add text header/footer to pages',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'header',type:'text',label:'Header text',default:''},
      {key:'footer',type:'text',label:'Footer text',default:'Page {n} of {total}'},
      {key:'font_size',type:'number',label:'Font size',default:10},
      {key:'margin',type:'number',label:'Margin (px)',default:20},
      {key:'pages',type:'text',label:'Apply to pages',default:'all'},
    ]
  },
  { group:'Edit & Annotate', id:'page_numbers', label:'Page Numbers', icon:'#', color:'#f0a030', colorDim:'rgba(240,160,48,.1)',
    desc:'Insert page numbers',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'position',type:'select',label:'Position',options:['bottom-center','bottom-right','bottom-left','top-center','top-right'],default:'bottom-center'},
      {key:'start',type:'number',label:'Start number',default:1},
      {key:'format',type:'select',label:'Format',options:['1, 2, 3','i, ii, iii','a, b, c'],default:'1, 2, 3'},
      {key:'font_size',type:'number',label:'Font size',default:10},
    ]
  },
  { group:'Edit & Annotate', id:'crop_pdf', label:'Crop PDF', icon:'⊠', color:'#f0a030', colorDim:'rgba(240,160,48,.1)',
    desc:'Crop/trim page margins',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'top',type:'number',label:'Top margin (pt)',default:0},
      {key:'right',type:'number',label:'Right margin (pt)',default:0},
      {key:'bottom',type:'number',label:'Bottom margin (pt)',default:0},
      {key:'left',type:'number',label:'Left margin (pt)',default:0},
      {key:'unit',type:'select',label:'Unit',options:['pt','mm','px'],default:'pt'},
    ]
  },
  { group:'Edit & Annotate', id:'remove_annotations', label:'Remove Annotations', icon:'🚫', color:'#f0a030', colorDim:'rgba(240,160,48,.1)',
    desc:'Strip all annotations/comments',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'types',type:'select',label:'Remove',options:['all','highlights only','comments only','links only'],default:'all'},
    ]
  },
  { group:'Edit & Annotate', id:'bates_numbering', label:'Bates Numbering', icon:'1₂₃', color:'#f0a030', colorDim:'rgba(240,160,48,.1)',
    desc:'Add sequential Bates numbers',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'prefix',type:'text',label:'Prefix',default:'DOC-'},
      {key:'suffix',type:'text',label:'Suffix',default:''},
      {key:'start',type:'number',label:'Start number',default:1},
      {key:'padding',type:'number',label:'Zero-padding',default:5},
      {key:'position',type:'select',label:'Position',options:['bottom-right','bottom-left','top-right','top-left'],default:'bottom-right'},
    ]
  },
  // ── OPTIMIZE ──
  { group:'Optimize & Repair', id:'compress', label:'Compress PDF', icon:'⬌', color:'#00d2b4', colorDim:'rgba(0,210,180,.1)',
    desc:'Reduce file size',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'quality',type:'select',label:'Quality',options:['low (max compression)','medium','high','lossless'],default:'medium'},
      {key:'downsample_images',type:'bool',label:'Downsample images',default:true},
      {key:'target_dpi',type:'number',label:'Image DPI target',default:144},
    ]
  },
  { group:'Optimize & Repair', id:'repair', label:'Repair PDF', icon:'🔧', color:'#00d2b4', colorDim:'rgba(0,210,180,.1)',
    desc:'Fix corrupted/broken PDFs',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'aggressive',type:'bool',label:'Aggressive repair',default:false},
    ]
  },
  { group:'Optimize & Repair', id:'flatten', label:'Flatten PDF', icon:'▬', color:'#00d2b4', colorDim:'rgba(0,210,180,.1)',
    desc:'Flatten form fields and annotations',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'what',type:'select',label:'Flatten',options:['forms + annotations','forms only','annotations only'],default:'forms + annotations'},
    ]
  },
  { group:'Optimize & Repair', id:'fix_page_size', label:'Fix Page Size', icon:'⊡', color:'#00d2b4', colorDim:'rgba(0,210,180,.1)',
    desc:'Standardize all pages to one size',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'size',type:'select',label:'Target size',options:['A4','Letter','Legal','A3','A5'],default:'A4'},
      {key:'orientation',type:'select',label:'Orientation',options:['portrait','landscape','auto'],default:'auto'},
    ]
  },
  // ── CONVERT ──
  { group:'Convert', id:'pdf_to_jpg', label:'PDF → Images', icon:'🖼', color:'#4a90f0', colorDim:'rgba(74,144,240,.12)',
    desc:'Convert pages to image files',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'Images'}] },
    config:[
      {key:'format',type:'select',label:'Format',options:['JPG','PNG','WebP'],default:'JPG'},
      {key:'dpi',type:'number',label:'DPI',default:150},
      {key:'pages',type:'text',label:'Pages',default:'all'},
    ]
  },
  { group:'Convert', id:'pdf_to_text', label:'PDF → Text', icon:'📝', color:'#4a90f0', colorDim:'rgba(74,144,240,.12)',
    desc:'Extract text from PDF',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'Text'}] },
    config:[
      {key:'format',type:'select',label:'Output',options:['plain text','markdown','JSON'],default:'plain text'},
      {key:'pages',type:'text',label:'Pages',default:'all'},
    ]
  },
  { group:'Convert', id:'pdf_greyscale', label:'PDF → Greyscale', icon:'◐', color:'#4a90f0', colorDim:'rgba(74,144,240,.12)',
    desc:'Convert all colors to black & white',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'method',type:'select',label:'Method',options:['luminance','average','desaturate'],default:'luminance'},
    ]
  },
  { group:'Convert', id:'image_to_pdf', label:'Images → PDF', icon:'📸', color:'#4a90f0', colorDim:'rgba(74,144,240,.12)',
    desc:'Convert image files to PDF',
    ports:{ in:[{id:'in',label:'Images'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'page_size',type:'select',label:'Page size',options:['match image','A4','Letter','A3'],default:'match image'},
      {key:'margin',type:'number',label:'Margin (pt)',default:0},
    ]
  },
  // ── SECURITY ──
  { group:'Security', id:'encrypt', label:'Encrypt PDF', icon:'🔒', color:'#e85050', colorDim:'rgba(232,80,80,.1)',
    desc:'Password-protect a PDF',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'user_password',type:'text',label:'Open password',default:''},
      {key:'owner_password',type:'text',label:'Owner password',default:''},
      {key:'encryption',type:'select',label:'Encryption',options:['AES-128','AES-256','RC4-40'],default:'AES-256'},
      {key:'allow_print',type:'bool',label:'Allow printing',default:true},
      {key:'allow_copy',type:'bool',label:'Allow copying',default:false},
    ]
  },
  { group:'Security', id:'decrypt', label:'Decrypt PDF', icon:'🔓', color:'#e85050', colorDim:'rgba(232,80,80,.1)',
    desc:'Remove password protection',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'password',type:'text',label:'Password',default:''},
    ]
  },
  { group:'Security', id:'remove_metadata', label:'Remove Metadata', icon:'🛡', color:'#e85050', colorDim:'rgba(232,80,80,.1)',
    desc:'Strip all hidden metadata',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'what',type:'select',label:'Remove',options:['all metadata','author only','creation date','custom fields'],default:'all metadata'},
    ]
  },
  // ── LOGIC ──
  { group:'Logic & Control', id:'branch', label:'Branch / If', icon:'⑂', color:'#9b6cf0', colorDim:'rgba(155,108,240,.12)',
    desc:'Conditional routing based on PDF properties',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'true',label:'True'},{id:'false',label:'False'}] },
    config:[
      {key:'condition',type:'select',label:'Condition',options:['page count >','page count <','file size >','has annotations','has forms','is encrypted'],default:'page count >'},
      {key:'value',type:'number',label:'Value',default:10},
    ]
  },
  { group:'Logic & Control', id:'loop', label:'For Each Page', icon:'↻', color:'#9b6cf0', colorDim:'rgba(155,108,240,.12)',
    desc:'Process each page individually',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'page',label:'Page (PDF)'},{id:'done',label:'Done'}] },
    config:[
      {key:'pages',type:'text',label:'Page filter',default:'all'},
    ]
  },
  { group:'Logic & Control', id:'delay', label:'Delay / Wait', icon:'⏳', color:'#9b6cf0', colorDim:'rgba(155,108,240,.12)',
    desc:'Add a processing delay (for rate limiting)',
    ports:{ in:[{id:'in',label:'Any'}], out:[{id:'out',label:'Pass-through'}] },
    config:[
      {key:'ms',type:'number',label:'Delay (ms)',default:500},
    ]
  },
  { group:'Logic & Control', id:'merge_branch', label:'Merge Branches', icon:'⊕', color:'#9b6cf0', colorDim:'rgba(155,108,240,.12)',
    desc:'Combine outputs from multiple branches',
    ports:{ in:[{id:'in1',label:'Branch 1'},{id:'in2',label:'Branch 2'}], out:[{id:'out',label:'Combined'}] },
    config:[
      {key:'strategy',type:'select',label:'Strategy',options:['collect all','first ready','round-robin'],default:'collect all'},
    ]
  },
  // ── METADATA ──
  { group:'Metadata', id:'edit_metadata', label:'Edit Metadata', icon:'✏', color:'#f0a030', colorDim:'rgba(240,160,48,.1)',
    desc:'Set title, author, subject, keywords',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'PDF'}] },
    config:[
      {key:'title',type:'text',label:'Title',default:''},
      {key:'author',type:'text',label:'Author',default:''},
      {key:'subject',type:'text',label:'Subject',default:''},
      {key:'keywords',type:'text',label:'Keywords',default:''},
      {key:'creator',type:'text',label:'Creator',default:'PDFFlow'},
    ]
  },
  { group:'Metadata', id:'view_metadata', label:'Read Metadata', icon:'🔍', color:'#f0a030', colorDim:'rgba(240,160,48,.1)',
    desc:'Output metadata as JSON/text',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'pdf',label:'PDF (pass)'},{id:'meta',label:'Metadata'}] },
    config:[
      {key:'output_format',type:'select',label:'Format',options:['JSON','plain text'],default:'JSON'},
    ]
  },
  // ── OCR ──
  { group:'OCR & Accessibility', id:'ocr', label:'OCR PDF', icon:'👁', color:'#00d2b4', colorDim:'rgba(0,210,180,.1)',
    desc:'Make PDF searchable via OCR',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'Searchable PDF'}] },
    config:[
      {key:'language',type:'select',label:'Language',options:['English','Arabic','French','German','Spanish','Chinese','Japanese','Auto-detect'],default:'English'},
      {key:'mode',type:'select',label:'Mode',options:['add text layer','replace pages','text only'],default:'add text layer'},
      {key:'dpi',type:'number',label:'Scan DPI',default:300},
    ]
  },
  { group:'OCR & Accessibility', id:'extract_text', label:'Extract Tables', icon:'⊞', color:'#00d2b4', colorDim:'rgba(0,210,180,.1)',
    desc:'Extract tables as CSV/JSON',
    ports:{ in:[{id:'in',label:'PDF'}], out:[{id:'out',label:'Data'}] },
    config:[
      {key:'format',type:'select',label:'Format',options:['CSV','JSON','Markdown'],default:'CSV'},
      {key:'pages',type:'text',label:'Pages',default:'all'},
    ]
  },
];

/* ════════════════════════════════════════════════════════════════════════════
   STATE
════════════════════════════════════════════════════════════════════════════ */
let nodes = []; // {id, defId, label, x, y, config, status, visible}
let edges = []; // {id, fromNodeId, fromPort, toNodeId, toPort}
let nodeCounter = 0, edgeCounter = 0;
let selectedNodeId = null, selectedEdgeId = null;
let canvasTransform = {x:0, y:0, scale:1};
let isDraggingNode = false, dragNodeId = null, dragOffset = {x:0, y:0};
let isPanning = false, panStart = {x:0, y:0}, panOrigin = {x:0, y:0};
let connectingFrom = null; // {nodeId, portId, portType, el}
let previewEdgePath = null;
let runLog = [];

/* ════════════════════════════════════════════════════════════════════════════
   CANVAS SETUP
════════════════════════════════════════════════════════════════════════════ */
const canvasWrap = document.getElementById('canvasWrap');
const nodesContainer = document.getElementById('nodesContainer');
const edgeSvg = document.getElementById('edgeSvg');
nodesContainer.style.cssText = 'position:absolute;top:0;left:0;transform-origin:0 0';
edgeSvg.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;overflow:visible;transform-origin:0 0';

function applyTransform(){
  const t = `translate(${canvasTransform.x}px, ${canvasTransform.y}px) scale(${canvasTransform.scale})`;
  nodesContainer.style.transform = t;
  edgeSvg.style.transform = t;
  document.getElementById('zoomLabel').textContent = Math.round(canvasTransform.scale*100)+'%';
  updateMinimap();
}

function zoomCanvas(delta, cx, cy){
  const wrap = canvasWrap.getBoundingClientRect();
  const ox = cx ?? wrap.width/2, oy = cy ?? wrap.height/2;
  const before = canvasTransform.scale;
  canvasTransform.scale = Math.min(2.5, Math.max(0.15, canvasTransform.scale + delta));
  const ratio = canvasTransform.scale / before;
  canvasTransform.x = ox - ratio*(ox - canvasTransform.x);
  canvasTransform.y = oy - ratio*(oy - canvasTransform.y);
  applyTransform();
}
function resetView(){ canvasTransform={x:60,y:60,scale:1}; applyTransform(); }
function fitView(){
  if(!nodes.length){ resetView(); return; }
  const xs=nodes.map(n=>n.x), ys=nodes.map(n=>n.y);
  const minX=Math.min(...xs)-30, minY=Math.min(...ys)-30;
  const maxX=Math.max(...xs)+220, maxY=Math.max(...ys)+120;
  const wrap=canvasWrap.getBoundingClientRect();
  const s=Math.min(wrap.width/(maxX-minX),wrap.height/(maxY-minY),1.2)*0.85;
  canvasTransform.scale=s;
  canvasTransform.x=wrap.width/2 - (minX+maxX)/2*s;
  canvasTransform.y=wrap.height/2 - (minY+maxY)/2*s;
  applyTransform();
}

/* Mouse events on canvas */
canvasWrap.addEventListener('mousedown', e => {
  if(e.target === canvasWrap || e.target.id==='canvasGrid' || e.target===nodesContainer || e.target===edgeSvg){
    isPanning=true; panStart={x:e.clientX,y:e.clientY}; panOrigin={x:canvasTransform.x,y:canvasTransform.y};
    canvasWrap.style.cursor='grabbing';
    deselectAll();
    if(connectingFrom){ cancelConnection(); }
    e.preventDefault();
  }
});
document.addEventListener('mousemove', e => {
  if(isPanning){
    canvasTransform.x = panOrigin.x+(e.clientX-panStart.x);
    canvasTransform.y = panOrigin.y+(e.clientY-panStart.y);
    applyTransform();
  }
  if(isDraggingNode && dragNodeId){
    const nd = nodes.find(n=>n.id===dragNodeId);
    if(nd){
      nd.x = (e.clientX - canvasTransform.x)/canvasTransform.scale - dragOffset.x;
      nd.y = (e.clientY - canvasTransform.y)/canvasTransform.scale - dragOffset.y;
      const dom = document.getElementById('node_'+dragNodeId);
      if(dom){ dom.style.left=nd.x+'px'; dom.style.top=nd.y+'px'; }
      redrawEdges();
      updateMinimap();
    }
  }
  if(connectingFrom && previewEdgePath){
    const wp=canvasWrap.getBoundingClientRect();
    const mx=(e.clientX-wp.left-canvasTransform.x)/canvasTransform.scale;
    const my=(e.clientY-wp.top-canvasTransform.y)/canvasTransform.scale;
    const fromPos=getPortCenter(connectingFrom.nodeId, connectingFrom.portId, connectingFrom.portType);
    if(fromPos) previewEdgePath.setAttribute('d', bezier(fromPos.x,fromPos.y,mx,my));
  }
});
document.addEventListener('mouseup', e => {
  isPanning=false; isDraggingNode=false; dragNodeId=null;
  canvasWrap.style.cursor='default';
});
canvasWrap.addEventListener('wheel', e => {
  e.preventDefault();
  const wrap=canvasWrap.getBoundingClientRect();
  zoomCanvas(e.deltaY<0?0.08:-0.08, e.clientX-wrap.left, e.clientY-wrap.top);
},{passive:false});

/* Canvas right-click */
canvasWrap.addEventListener('contextmenu', e => {
  if(e.target===canvasWrap||e.target.id==='canvasGrid'||e.target===nodesContainer){
    e.preventDefault();
    showCtxMenu(e.clientX,e.clientY,[
      {label:'⊞ Auto Layout', fn:autoLayout},
      {label:'🔍 Fit View', fn:fitView},
      {sep:true},
      {label:'✕ Clear All', fn:clearCanvas, danger:true},
    ]);
  }
});

/* Drag from sidebar */
canvasWrap.addEventListener('dragover', e=>e.preventDefault());
canvasWrap.addEventListener('drop', e=>{
  e.preventDefault();
  const defId = e.dataTransfer.getData('nodeDefId');
  if(!defId) return;
  const wrap=canvasWrap.getBoundingClientRect();
  const x=(e.clientX-wrap.left-canvasTransform.x)/canvasTransform.scale - 90;
  const y=(e.clientY-wrap.top-canvasTransform.y)/canvasTransform.scale - 30;
  addNode(defId, x, y);
});

/* ════════════════════════════════════════════════════════════════════════════
   SIDEBAR
════════════════════════════════════════════════════════════════════════════ */
function buildSidebar(){
  const body = document.getElementById('sidebarBody');
  const groups = [...new Set(NODE_DEFS.map(d=>d.group))];
  groups.forEach(g=>{
    const title = document.createElement('div');
    title.className='sb-group-title';
    title.textContent=g;
    body.appendChild(title);
    NODE_DEFS.filter(d=>d.group===g).forEach(def=>{
      const chip = document.createElement('div');
      chip.className='node-chip'; chip.draggable=true; chip.dataset.defId=def.id;
      chip.innerHTML=`<div class="chip-icon" style="background:${def.colorDim};color:${def.color}">${def.icon}</div>
        <div><div class="chip-label">${def.label}</div><div class="chip-desc">${def.desc}</div></div>`;
      chip.addEventListener('dragstart',e=>{e.dataTransfer.setData('nodeDefId',def.id);});
      chip.addEventListener('click',()=>addNode(def.id));
      body.appendChild(chip);
    });
  });
}
function filterNodes(q){
  document.querySelectorAll('.node-chip').forEach(c=>{
    const label=c.querySelector('.chip-label').textContent.toLowerCase();
    const desc=c.querySelector('.chip-desc').textContent.toLowerCase();
    c.style.display=(q===''||label.includes(q.toLowerCase())||desc.includes(q.toLowerCase()))?'flex':'none';
  });
  document.querySelectorAll('.sb-group-title').forEach(t=>{
    let next=t.nextElementSibling, hasVisible=false;
    while(next&&next.classList.contains('node-chip')){ if(next.style.display!=='none') hasVisible=true; next=next.nextElementSibling; }
    t.style.display=hasVisible?'':'none';
  });
}

/* ════════════════════════════════════════════════════════════════════════════
   NODES
════════════════════════════════════════════════════════════════════════════ */
function addNode(defId, x, y){
  const def = NODE_DEFS.find(d=>d.id===defId); if(!def) return;
  const id = 'n'+(++nodeCounter);
  const cfg = {};
  def.config.forEach(c=>{ cfg[c.key]=c.default??''; });
  const snap = nodes.map(n=>({...n}));
  const nd = {id, defId, label:def.label, x:x??80+nodes.length*30, y:y??80+nodes.length*20, config:cfg, status:'idle', visible:true};
  nodes.push(nd);
  renderNode(nd);
  updateNodeCount();
  updateMinimap();
  setStatus('ready');
  return id;
}
function renderNode(nd){
  const def=NODE_DEFS.find(d=>d.id===nd.defId); if(!def) return;
  const dom=document.createElement('div');
  dom.className='flow-node';
  dom.id='node_'+nd.id;
  dom.style.cssText=`left:${nd.x}px;top:${nd.y}px`;
  // Status class
  if(nd.status==='running') dom.classList.add('running');
  if(nd.status==='done') dom.classList.add('done');
  if(nd.status==='error') dom.classList.add('error');
  if(selectedNodeId===nd.id) dom.classList.add('selected');

  // Header
  const hdr=document.createElement('div');
  hdr.className='node-header';
  hdr.style.background=def.colorDim;
  hdr.innerHTML=`<div class="node-header-icon" style="background:${def.colorDim};color:${def.color}">${def.icon}</div>
    <div class="node-header-label" style="color:${def.color}">${nd.label}</div>
    <button class="node-header-close" title="Remove" onclick="removeNode('${nd.id}');event.stopPropagation()">✕</button>`;
  hdr.addEventListener('mousedown', e=>{
    if(e.target.classList.contains('node-header-close'))return;
    e.stopPropagation();
    selectNode(nd.id);
    isDraggingNode=true; dragNodeId=nd.id;
    const r=dom.getBoundingClientRect();
    dragOffset={x:(e.clientX-r.left)/canvasTransform.scale, y:(e.clientY-r.top)/canvasTransform.scale};
  });
  dom.appendChild(hdr);

  // Body
  const body=document.createElement('div');
  body.className='node-body';

  // Status line
  const statusLine=document.createElement('div');
  statusLine.className='node-status'; statusLine.id='nst_'+nd.id;
  statusLine.textContent=nd.status==='idle'?'': nd.status==='done'?'✓ Done':nd.status==='error'?'✗ Error':'⟳ Running…';
  body.appendChild(statusLine);

  // Ports
  const portsDiv=document.createElement('div'); portsDiv.className='node-ports';
  // Ins
  def.ports.in.forEach(p=>{
    const row=document.createElement('div'); row.className='port-row';
    const dot=document.createElement('div');
    dot.className='port-dot'; dot.dataset.node=nd.id; dot.dataset.port=p.id; dot.dataset.type='in';
    const occ=edges.some(e=>e.toNodeId===nd.id&&e.toPort===p.id);
    if(occ) dot.classList.add('occupied');
    dot.addEventListener('mousedown', e=>{e.stopPropagation(); handlePortMouseDown(nd.id,p.id,'in',dot,e);});
    dot.addEventListener('mouseup', e=>{e.stopPropagation(); handlePortMouseUp(nd.id,p.id,'in',e);});
    const lbl=document.createElement('span'); lbl.className='port-label'; lbl.textContent=p.label;
    row.appendChild(dot); row.appendChild(lbl);
    portsDiv.appendChild(row);
  });
  // Outs
  def.ports.out.forEach(p=>{
    const row=document.createElement('div'); row.className='port-row out';
    const lbl=document.createElement('span'); lbl.className='port-label'; lbl.textContent=p.label;
    const dot=document.createElement('div');
    dot.className='port-dot out-port'; dot.dataset.node=nd.id; dot.dataset.port=p.id; dot.dataset.type='out';
    const occ=edges.some(e=>e.fromNodeId===nd.id&&e.fromPort===p.id);
    if(occ) dot.classList.add('occupied');
    dot.addEventListener('mousedown', e=>{e.stopPropagation(); handlePortMouseDown(nd.id,p.id,'out',dot,e);});
    dot.addEventListener('mouseup', e=>{e.stopPropagation(); handlePortMouseUp(nd.id,p.id,'out',e);});
    row.appendChild(lbl); row.appendChild(dot);
    portsDiv.appendChild(row);
  });
  body.appendChild(portsDiv);

  // Tag
  const tag=document.createElement('div'); tag.className='node-tag';
  tag.style.cssText=`background:${def.colorDim};color:${def.color};margin-top:4px`;
  tag.textContent=def.group.split(' ')[0].toUpperCase();
  body.appendChild(tag);
  dom.appendChild(body);

  // Node right-click
  dom.addEventListener('contextmenu',e=>{
    e.preventDefault(); e.stopPropagation();
    showCtxMenu(e.clientX,e.clientY,[
      {label:'⧉ Duplicate', fn:()=>duplicateNode(nd.id)},
      {label:'✏ Rename', fn:()=>renameNode(nd.id)},
      {sep:true},
      {label:'⇈ Bring to Front', fn:()=>bringToFront(nd.id)},
      {sep:true},
      {label:'✕ Remove', fn:()=>removeNode(nd.id), danger:true},
    ]);
  });
  dom.addEventListener('mousedown',e=>{if(!e.target.classList.contains('port-dot'))selectNode(nd.id);});
  nodesContainer.appendChild(dom);
}
function rerenderNode(id){
  const old=document.getElementById('node_'+id); if(old)old.remove();
  const nd=nodes.find(n=>n.id===id); if(nd)renderNode(nd);
}
function removeNode(id){
  nodes=nodes.filter(n=>n.id!==id);
  edges=edges.filter(e=>e.fromNodeId!==id&&e.toNodeId!==id);
  const dom=document.getElementById('node_'+id); if(dom)dom.remove();
  if(selectedNodeId===id){selectedNodeId=null; renderPropsPanel(null);}
  redrawEdges(); updateNodeCount(); updateMinimap();
}
function selectNode(id){
  selectedNodeId=id; selectedEdgeId=null;
  document.querySelectorAll('.flow-node').forEach(d=>d.classList.toggle('selected',d.id==='node_'+id));
  renderPropsPanel(id);
}
function deselectAll(){
  selectedNodeId=null; selectedEdgeId=null;
  document.querySelectorAll('.flow-node').forEach(d=>d.classList.remove('selected'));
  renderPropsPanel(null);
  edgeSvg.querySelectorAll('.edge-path').forEach(p=>{p.classList.remove('selected');p.setAttribute('marker-end','url(#arrowTeal)');});
}
function duplicateNode(id){
  const nd=nodes.find(n=>n.id===id); if(!nd)return;
  const newId=addNode(nd.defId, nd.x+40, nd.y+40);
  const newNd=nodes.find(n=>n.id===newId); if(newNd) newNd.config={...nd.config};
  rerenderNode(newId);
}
function renameNode(id){
  const nd=nodes.find(n=>n.id===id); if(!nd)return;
  const name=prompt('Rename node:', nd.label); if(name&&name.trim()) nd.label=name.trim();
  rerenderNode(id);
}
function bringToFront(id){
  const dom=document.getElementById('node_'+id); if(dom){ dom.style.zIndex=10; setTimeout(()=>dom.style.zIndex=2,1000); }
}
function updateNodeCount(){
  document.getElementById('nodeCountLabel').textContent=`${nodes.length} node${nodes.length!==1?'s':''}`;
}

/* ════════════════════════════════════════════════════════════════════════════
   PORTS & CONNECTIONS
════════════════════════════════════════════════════════════════════════════ */
function handlePortMouseDown(nodeId, portId, portType, dotEl, e){
  e.preventDefault();
  if(connectingFrom){
    // Complete connection if types compatible
    if(connectingFrom.portType !== portType){
      const from = portType==='in' ? connectingFrom : {nodeId,portId,portType};
      const to = portType==='in' ? {nodeId,portId} : {nodeId:connectingFrom.nodeId,portId:connectingFrom.portId};
      createEdge(from.nodeId, from.portId, to.nodeId, to.portId);
    }
    cancelConnection();
    return;
  }
  if(portType==='out'){
    connectingFrom={nodeId,portId,portType};
    dotEl.classList.add('active');
    // Create preview path
    const existing=edgeSvg.querySelector('.edge-preview-group');
    if(existing)existing.remove();
    const g=document.createElementNS('http://www.w3.org/2000/svg','g');
    g.classList.add('edge-preview-group');
    previewEdgePath=document.createElementNS('http://www.w3.org/2000/svg','path');
    previewEdgePath.classList.add('edge-path','preview');
    g.appendChild(previewEdgePath);
    edgeSvg.appendChild(g);
  }
}
function handlePortMouseUp(nodeId, portId, portType, e){
  if(!connectingFrom) return;
  if(connectingFrom.portType !== portType && connectingFrom.nodeId !== nodeId){
    const from = connectingFrom.portType==='out' ? connectingFrom : {nodeId,portId};
    const to = connectingFrom.portType==='out' ? {nodeId,portId} : connectingFrom;
    createEdge(from.nodeId, from.portId, to.nodeId, to.portId);
  }
  cancelConnection();
}
function cancelConnection(){
  connectingFrom=null; previewEdgePath=null;
  const g=edgeSvg.querySelector('.edge-preview-group'); if(g)g.remove();
  document.querySelectorAll('.port-dot.active').forEach(d=>d.classList.remove('active'));
}
function createEdge(fromNodeId, fromPort, toNodeId, toPort){
  // Prevent duplicates & self-loops
  if(fromNodeId===toNodeId) return;
  if(edges.some(e=>e.fromNodeId===fromNodeId&&e.fromPort===fromPort&&e.toNodeId===toNodeId&&e.toPort===toPort)) return;
  const id='e'+(++edgeCounter);
  edges.push({id,fromNodeId,fromPort,toNodeId,toPort});
  redrawEdges();
  rerenderNode(fromNodeId); rerenderNode(toNodeId);
  setStatus('ready');
  toast('✓ Connected');
}
function getPortCenter(nodeId, portId, portType){
  const dot=document.querySelector(`.port-dot[data-node="${nodeId}"][data-port="${portId}"][data-type="${portType}"]`);
  if(!dot) return null;
  const nodeWrap=canvasWrap.getBoundingClientRect();
  const r=dot.getBoundingClientRect();
  return {
    x:(r.left+r.width/2-nodeWrap.left-canvasTransform.x)/canvasTransform.scale,
    y:(r.top+r.height/2-nodeWrap.top-canvasTransform.y)/canvasTransform.scale,
  };
}
function bezier(x1,y1,x2,y2){
  const dx=Math.abs(x2-x1)*0.6;
  return `M${x1},${y1} C${x1+dx},${y1} ${x2-dx},${y2} ${x2},${y2}`;
}
function redrawEdges(){
  edgeSvg.querySelectorAll('.edge-group').forEach(g=>g.remove());
  edges.forEach(e=>{
    const from=getPortCenter(e.fromNodeId,e.fromPort,'out');
    const to=getPortCenter(e.toNodeId,e.toPort,'in');
    if(!from||!to) return;
    const g=document.createElementNS('http://www.w3.org/2000/svg','g');
    g.classList.add('edge-group'); g.dataset.edgeId=e.id;
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.classList.add('edge-path');
    path.setAttribute('d',bezier(from.x,from.y,to.x,to.y));
    path.setAttribute('marker-end',selectedEdgeId===e.id?'url(#arrowAmber)':'url(#arrowTeal)');
    if(selectedEdgeId===e.id) path.classList.add('selected');
    // Invisible wider hit area
    const hitPath=document.createElementNS('http://www.w3.org/2000/svg','path');
    hitPath.setAttribute('d',bezier(from.x,from.y,to.x,to.y));
    hitPath.setAttribute('stroke','transparent'); hitPath.setAttribute('stroke-width','14');
    hitPath.setAttribute('fill','none'); hitPath.style.pointerEvents='all'; hitPath.style.cursor='pointer';
    hitPath.addEventListener('click',ev=>{ev.stopPropagation();selectedEdgeId=e.id;deselectAll();selectedEdgeId=e.id;redrawEdges();showEdgeProps(e);});
    hitPath.addEventListener('contextmenu',ev=>{ev.preventDefault();ev.stopPropagation();showCtxMenu(ev.clientX,ev.clientY,[{label:'✕ Delete Edge',fn:()=>deleteEdge(e.id),danger:true}]);});
    // Midpoint delete button
    const mx=(from.x+to.x)/2, my=(from.y+to.y)/2;
    const delBtn=document.createElementNS('http://www.w3.org/2000/svg','g');
    delBtn.classList.add('edge-del-btn'); delBtn.style.pointerEvents='all'; delBtn.style.cursor='pointer';
    delBtn.innerHTML=`<circle cx="${mx}" cy="${my}" r="8" fill="var(--red)" stroke="var(--bg1)" stroke-width="2"/><text x="${mx}" y="${my+4}" text-anchor="middle" font-size="10" fill="white" font-family="sans-serif" pointer-events="none">✕</text>`;
    delBtn.addEventListener('click',ev=>{ev.stopPropagation();deleteEdge(e.id);});
    g.appendChild(hitPath); g.appendChild(path); g.appendChild(delBtn);
    edgeSvg.appendChild(g);
  });
}
function deleteEdge(id){
  const e=edges.find(ed=>ed.id===id); if(!e)return;
  edges=edges.filter(ed=>ed.id!==id);
  rerenderNode(e.fromNodeId); rerenderNode(e.toNodeId);
  redrawEdges(); if(selectedEdgeId===id){selectedEdgeId=null; renderPropsPanel(null);}
}
function showEdgeProps(e){
  const def1=NODE_DEFS.find(d=>d.id===nodes.find(n=>n.id===e.fromNodeId)?.defId);
  const def2=NODE_DEFS.find(d=>d.id===nodes.find(n=>n.id===e.toNodeId)?.defId);
  document.getElementById('propTitle').innerHTML=`<span>⟶</span> <span>Connection</span>`;
  document.getElementById('propSubtitle').textContent=`${def1?.label||'?'} → ${def2?.label||'?'}`;
  document.getElementById('propBody').innerHTML=`
    <div class="prop-sec"><div class="prop-sec-title">Edge Info</div>
      <div style="font-size:11px;color:var(--text2);line-height:1.8;font-family:'IBM Plex Mono',monospace">
        <div>From: <span style="color:var(--teal)">${def1?.label||'?'}</span> [${e.fromPort}]</div>
        <div>To: <span style="color:var(--amber)">${def2?.label||'?'}</span> [${e.toPort}]</div>
        <div>ID: <span style="color:var(--text3)">${e.id}</span></div>
      </div>
    </div>
    <button class="prop-btn" style="border-color:rgba(232,80,80,.3);color:var(--red)" onclick="deleteEdge('${e.id}')">✕ Delete Connection</button>`;
}

/* ════════════════════════════════════════════════════════════════════════════
   PROPERTIES PANEL
════════════════════════════════════════════════════════════════════════════ */
function renderPropsPanel(nodeId){
  const nd = nodes.find(n=>n.id===nodeId);
  const propBody = document.getElementById('propBody');
  if(!nd){
    document.getElementById('propTitleIcon').textContent='';
    document.getElementById('propTitleText').textContent='Properties';
    document.getElementById('propSubtitle').textContent='Select a node to configure it';
    propBody.innerHTML=`<div class="no-sel"><div class="no-sel-icon">⬡</div><div>Drag a node from the left panel onto the canvas, then connect them to build your PDF pipeline.</div></div>`;
    return;
  }
  const def=NODE_DEFS.find(d=>d.id===nd.defId);
  document.getElementById('propTitleIcon').textContent=def.icon;
  document.getElementById('propTitleText').textContent=nd.label;
  document.getElementById('propSubtitle').textContent=def.desc;

  let html=`<div class="prop-sec"><div class="prop-sec-title">Configuration</div>`;
  if(!def.config.length) html+=`<div style="font-size:11px;color:var(--text3)">No configuration needed.</div>`;
  def.config.forEach(c=>{
    html+=`<div class="prop-field"><div class="prop-label">${c.label}`;
    if(c.type==='range') html+=`<span class="prop-val-badge" id="rv_${nd.id}_${c.key}">${nd.config[c.key]}</span>`;
    html+=`</div>`;
    const val=nd.config[c.key]??c.default??'';
    if(c.type==='text'||c.type==='file')
      html+=`<input class="prop-inp" type="${c.type==='file'?'text':'text'}" value="${val}" placeholder="${c.label}" oninput="updateNodeConfig('${nd.id}','${c.key}',this.value)">`;
    else if(c.type==='number')
      html+=`<input class="prop-inp" type="number" value="${val}" oninput="updateNodeConfig('${nd.id}','${c.key}',+this.value)">`;
    else if(c.type==='select')
      html+=`<select class="prop-inp" onchange="updateNodeConfig('${nd.id}','${c.key}',this.value)">${c.options.map(o=>`<option value="${o}"${o===val?' selected':''}>${o}</option>`).join('')}</select>`;
    else if(c.type==='range')
      html+=`<input class="prop-range" type="range" min="${c.min}" max="${c.max}" value="${val}" oninput="updateNodeConfig('${nd.id}','${c.key}',+this.value);document.getElementById('rv_${nd.id}_${c.key}').textContent=this.value">`;
    else if(c.type==='bool')
      html+=`<div class="prop-toggle-row"><button class="prop-toggle${val?'':' on'}" onclick="updateNodeConfig('${nd.id}','${c.key}',false);renderPropsPanel('${nd.id}')">Off</button><button class="prop-toggle${val?' on':''}" onclick="updateNodeConfig('${nd.id}','${c.key}',true);renderPropsPanel('${nd.id}')">On</button></div>`;
    else if(c.type==='color')
      html+=`<input class="prop-inp" type="color" value="${val}" oninput="updateNodeConfig('${nd.id}','${c.key}',this.value)" style="height:32px;cursor:pointer">`;
    html+=`</div>`;
  });
  html+=`</div>`;

  // Node actions
  html+=`<div class="prop-sec"><div class="prop-sec-title">Node</div>
    <button class="prop-btn" onclick="renameNode('${nd.id}')">✏ Rename</button>
    <button class="prop-btn" onclick="duplicateNode('${nd.id}')">⧉ Duplicate</button>
    <button class="prop-btn" style="border-color:rgba(232,80,80,.3);color:var(--red);margin-top:2px" onclick="removeNode('${nd.id}')">✕ Remove Node</button>
  </div>`;

  // Connected edges
  const connIn=edges.filter(e=>e.toNodeId===nd.id);
  const connOut=edges.filter(e=>e.fromNodeId===nd.id);
  if(connIn.length||connOut.length){
    html+=`<div class="prop-sec"><div class="prop-sec-title">Connections</div>`;
    connIn.forEach(e=>{const src=nodes.find(n=>n.id===e.fromNodeId);html+=`<div style="font-size:10.5px;color:var(--text3);margin-bottom:3px;font-family:'IBM Plex Mono',monospace">↓ ${src?.label||'?'} [${e.fromPort}→${e.toPort}]</div>`;});
    connOut.forEach(e=>{const dst=nodes.find(n=>n.id===e.toNodeId);html+=`<div style="font-size:10.5px;color:var(--text3);margin-bottom:3px;font-family:'IBM Plex Mono',monospace">↑ ${dst?.label||'?'} [${e.fromPort}→${e.toPort}]</div>`;});
    html+=`</div>`;
  }

  // Run log
  if(nd.log?.length){
    html+=`<div class="prop-sec"><div class="prop-sec-title">Run Log</div><div class="log-area">`;
    nd.log.forEach(l=>{ html+=`<div class="log-line"><span class="log-time">${l.t}</span><span class="log-${l.type}">${l.msg}</span></div>`; });
    html+=`</div></div>`;
  }

  propBody.innerHTML=html;
}
function updateNodeConfig(nodeId, key, val){
  const nd=nodes.find(n=>n.id===nodeId); if(nd) nd.config[key]=val;
}

/* ════════════════════════════════════════════════════════════════════════════
   RUN WORKFLOW
════════════════════════════════════════════════════════════════════════════ */
async function runWorkflow(){
  if(!nodes.length){ toast('Add nodes to run a workflow'); return; }
  setStatus('running');
  document.getElementById('runBtn').disabled=true;
  runLog=[];

  // Reset all node statuses
  nodes.forEach(nd=>{ nd.status='idle'; nd.log=[]; rerenderNode(nd.id); });
  redrawEdges();

  // Topological sort
  const order = topoSort();
  if(!order){
    setStatus('error');
    document.getElementById('runBtn').disabled=false;
    toast('⚠ Cycle detected in workflow');
    return;
  }

  addLog('info','▶ Workflow started');
  addLog('info',`ℹ ${order.length} node(s) in execution order`);

  for(let i=0;i<order.length;i++){
    const nd=nodes.find(n=>n.id===order[i]);
    if(!nd) continue;
    const def=NODE_DEFS.find(d=>d.id===nd.defId);
    nd.status='running'; rerenderNode(nd.id); redrawEdges();
    addLog('info',`→ [${nd.label}] Processing…`);

    await new Promise(r=>setTimeout(r, 300+Math.random()*400));

    // Simulate processing
    const result = simulateNode(nd, def);
    if(result.ok){
      nd.status='done'; nd.log=[{t:ts(),type:'ok',msg:`✓ ${result.msg}`}];
      addLog('ok',`✓ [${nd.label}] ${result.msg}`);
    } else {
      nd.status='error'; nd.log=[{t:ts(),type:'err',msg:`✗ ${result.msg}`}];
      addLog('err',`✗ [${nd.label}] ${result.msg}`);
    }
    rerenderNode(nd.id); redrawEdges();
    if(selectedNodeId===nd.id) renderPropsPanel(nd.id);
  }

  addLog('ok','■ Workflow complete');
  setStatus('done');
  document.getElementById('runBtn').disabled=false;
  updateRunLogPanel();
  toast('✓ Workflow ran successfully');
}
function simulateNode(nd, def){
  const cfg=nd.config;
  switch(nd.defId){
    case 'input_pdf': return {ok:true, msg:`Input: ${cfg.files||'sample.pdf'} (${cfg.mode} mode)`};
    case 'output_pdf': return {ok:true, msg:`Output saved as "${cfg.filename||'output.pdf'}"`};
    case 'merge_pdf': return {ok:true, msg:`Merged PDFs (${cfg.order} order)`};
    case 'split_pdf': return {ok:true, msg:`Split by ${cfg.mode}`};
    case 'compress': return {ok:true, msg:`Compressed (${cfg.quality}) — est. 60% size reduction`};
    case 'watermark': return {ok:true, msg:`Watermark "${cfg.text}" added at ${cfg.opacity}% opacity`};
    case 'rotate_pdf': return {ok:true, msg:`Rotated ${cfg.degrees}° on pages: ${cfg.pages}`};
    case 'encrypt': return {ok:true, msg:`Encrypted with ${cfg.encryption}`};
    case 'decrypt': return {ok:cfg.password?.length>0, msg:cfg.password?.length>0?`Decrypted successfully`:`No password provided`};
    case 'ocr': return {ok:true, msg:`OCR applied (${cfg.language}, ${cfg.dpi}dpi)`};
    case 'edit_metadata': return {ok:true, msg:`Metadata updated: title="${cfg.title}"`};
    case 'header_footer': return {ok:true, msg:`Header: "${cfg.header}" | Footer: "${cfg.footer}"`};
    case 'branch': return {ok:true, msg:`Branch condition: ${cfg.condition} ${cfg.value} → routing`};
    case 'delay': return {ok:true, msg:`Delayed ${cfg.ms}ms`};
    case 'flatten': return {ok:true, msg:`Flattened: ${cfg.what}`};
    case 'fix_page_size': return {ok:true, msg:`Pages normalized to ${cfg.size} ${cfg.orientation}`};
    default: return {ok:true, msg:`${def.label} applied successfully`};
  }
}
function topoSort(){
  const inDeg={}, adj={};
  nodes.forEach(n=>{ inDeg[n.id]=0; adj[n.id]=[]; });
  edges.forEach(e=>{ inDeg[e.toNodeId]=(inDeg[e.toNodeId]||0)+1; adj[e.fromNodeId].push(e.toNodeId); });
  const q=nodes.filter(n=>inDeg[n.id]===0).map(n=>n.id);
  const result=[];
  while(q.length){
    const id=q.shift(); result.push(id);
    (adj[id]||[]).forEach(nbr=>{ inDeg[nbr]--; if(inDeg[nbr]===0)q.push(nbr); });
  }
  return result.length===nodes.length ? result : null;
}
function ts(){return new Date().toTimeString().slice(0,8);}
function addLog(type, msg){ runLog.push({t:ts(),type,msg}); }
function updateRunLogPanel(){ /* shown in props if node selected */ }

/* ════════════════════════════════════════════════════════════════════════════
   STATUS
════════════════════════════════════════════════════════════════════════════ */
function setStatus(s){
  const pill=document.getElementById('statusPill');
  const txt=document.getElementById('statusText');
  pill.className='status-pill '+s;
  const labels={ready:'Ready',running:'Running…',error:'Error',done:'Done'};
  txt.innerHTML=`${labels[s]||s} — <span id="nodeCountLabel">${nodes.length} node${nodes.length!==1?'s':''}</span>`;
}

/* ════════════════════════════════════════════════════════════════════════════
   AUTO LAYOUT (Layered DAG)
════════════════════════════════════════════════════════════════════════════ */
function autoLayout(){
  if(!nodes.length) return;
  const layers={}, visited={};
  function layer(id, d){
    if(visited[id]&&layers[id]>=d) return;
    visited[id]=true; layers[id]=Math.max(layers[id]||0,d);
    edges.filter(e=>e.fromNodeId===id).forEach(e=>layer(e.toNodeId,d+1));
  }
  // Start from nodes with no incoming edges
  nodes.filter(n=>!edges.some(e=>e.toNodeId===n.id)).forEach(n=>layer(n.id,0));
  nodes.forEach(n=>{ if(!visited[n.id]) layer(n.id,0); });
  // Assign positions
  const colCount={}, colH=160, colW=260;
  nodes.forEach(n=>{
    const l=layers[n.id]||0;
    colCount[l]=(colCount[l]||0)+1;
    n.x=80+l*colW; n.y=60+(colCount[l]-1)*colH;
    const dom=document.getElementById('node_'+n.id);
    if(dom){dom.style.left=n.x+'px';dom.style.top=n.y+'px';}
  });
  redrawEdges(); updateMinimap(); fitView();
  toast('⊞ Layout applied');
}

/* ════════════════════════════════════════════════════════════════════════════
   SAVE / LOAD / EXPORT / IMPORT
════════════════════════════════════════════════════════════════════════════ */
function showSaveModal(){ document.getElementById('saveModal').classList.add('open'); document.getElementById('saveNameInp').value=''; document.getElementById('saveNameInp').focus(); }
function closeSaveModal(){ document.getElementById('saveModal').classList.remove('open'); }
function saveWorkflow(){
  const name=document.getElementById('saveNameInp').value.trim(); if(!name){toast('Enter a name');return;}
  const data={name, date:new Date().toLocaleString(), nodes:JSON.parse(JSON.stringify(nodes)), edges:JSON.parse(JSON.stringify(edges)), transform:{...canvasTransform}};
  const key='pdfflow_'+name.replace(/\s+/g,'_');
  localStorage.setItem(key, JSON.stringify(data));
  closeSaveModal(); toast(`✓ Saved: "${name}"`);
}
function showLoadModal(){
  const list=document.getElementById('savedList'); list.innerHTML='';
  const keys=Object.keys(localStorage).filter(k=>k.startsWith('pdfflow_'));
  if(!keys.length){ list.innerHTML='<div style="font-size:12px;color:var(--text3);padding:10px 0">No saved workflows yet.</div>'; }
  keys.forEach(k=>{
    const d=JSON.parse(localStorage.getItem(k));
    const item=document.createElement('div'); item.className='saved-item';
    item.innerHTML=`<div style="font-size:14px">${d.name}</div><div class="saved-item-name">${d.nodes.length} nodes</div><div class="saved-item-date">${d.date}</div><button style="padding:3px 8px;border-radius:4px;border:1px solid var(--red);background:transparent;color:var(--red);font-size:10px;cursor:pointer" onclick="deleteSaved('${k}');event.stopPropagation()">✕</button>`;
    item.addEventListener('click',()=>{ loadWorkflowData(d); closeLoadModal(); toast(`✓ Loaded: "${d.name}"`); });
    list.appendChild(item);
  });
  document.getElementById('loadModal').classList.add('open');
}
function closeLoadModal(){ document.getElementById('loadModal').classList.remove('open'); }
function deleteSaved(k){ localStorage.removeItem(k); showLoadModal(); }
function loadWorkflowData(d){
  nodes=d.nodes||[]; edges=d.edges||[]; canvasTransform=d.transform||{x:60,y:60,scale:1};
  nodesContainer.innerHTML=''; edgeSvg.querySelectorAll('.edge-group').forEach(g=>g.remove());
  nodes.forEach(n=>renderNode(n));
  redrawEdges(); applyTransform(); updateNodeCount(); setStatus('ready');
  renderPropsPanel(null);
}
function clearCanvas(){
  if(nodes.length&&!confirm('Clear all nodes and connections?'))return;
  nodes=[]; edges=[]; selectedNodeId=null; selectedEdgeId=null;
  nodesContainer.innerHTML=''; edgeSvg.querySelectorAll('.edge-group').forEach(g=>g.remove());
  updateNodeCount(); setStatus('ready'); renderPropsPanel(null); updateMinimap();
  toast('Canvas cleared');
}
function exportWorkflow(){
  const data={name:'pdfflow_export',date:new Date().toISOString(),nodes:JSON.parse(JSON.stringify(nodes)),edges:JSON.parse(JSON.stringify(edges))};
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='pdfflow-workflow.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  toast('⬆ Exported as JSON');
}
function importWorkflow(input){
  const f=input.files[0]; if(!f)return;
  const reader=new FileReader();
  reader.onload=e=>{
    try{
      const d=JSON.parse(e.target.result);
      loadWorkflowData(d); toast(`✓ Imported: ${d.name||f.name}`);
    }catch(err){ toast('⚠ Invalid JSON file'); }
  };
  reader.readAsText(f); input.value='';
}

/* ════════════════════════════════════════════════════════════════════════════
   CONTEXT MENU
════════════════════════════════════════════════════════════════════════════ */
function showCtxMenu(x, y, items){
  const menu=document.getElementById('ctxMenu');
  menu.innerHTML='';
  items.forEach(item=>{
    if(item.sep){ const s=document.createElement('div');s.className='ctx-sep';menu.appendChild(s);return;}
    const el=document.createElement('div');el.className='ctx-item'+(item.danger?' danger':'');
    el.textContent=item.label;
    el.addEventListener('click',()=>{ hideCtxMenu(); item.fn(); });
    menu.appendChild(el);
  });
  menu.style.left=x+'px'; menu.style.top=y+'px'; menu.style.display='block';
}
function hideCtxMenu(){ document.getElementById('ctxMenu').style.display='none'; }
document.addEventListener('click',hideCtxMenu);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){hideCtxMenu();cancelConnection();deselectAll();}
  if((e.ctrlKey||e.metaKey)&&e.key==='z'){undoAction();}
  if((e.key==='Delete'||e.key==='Backspace')&&selectedNodeId&&document.activeElement.tagName!=='INPUT'){removeNode(selectedNodeId);}
  if((e.key==='Delete'||e.key==='Backspace')&&selectedEdgeId&&document.activeElement.tagName!=='INPUT'){deleteEdge(selectedEdgeId);}
});

/* ════════════════════════════════════════════════════════════════════════════
   MINIMAP
════════════════════════════════════════════════════════════════════════════ */
function updateMinimap(){
  const c=document.getElementById('minimapCanvas');
  const ctx2=c.getContext('2d');
  const W=c.offsetWidth||150, H=c.offsetHeight||90;
  c.width=W; c.height=H;
  ctx2.clearRect(0,0,W,H);
  if(!nodes.length) return;
  const xs=nodes.map(n=>n.x), ys=nodes.map(n=>n.y);
  const minX=Math.min(...xs)-10, minY=Math.min(...ys)-10;
  const maxX=Math.max(...xs)+200, maxY=Math.max(...ys)+120;
  const scaleX=W/(maxX-minX+1), scaleY=H/(maxY-minY+1);
  const s=Math.min(scaleX,scaleY)*0.9;
  const offX=(W-(maxX-minX)*s)/2, offY=(H-(maxY-minY)*s)/2;
  // Draw edges
  ctx2.strokeStyle='rgba(0,210,180,.4)'; ctx2.lineWidth=1;
  edges.forEach(e=>{
    const from=nodes.find(n=>n.id===e.fromNodeId), to=nodes.find(n=>n.id===e.toNodeId);
    if(!from||!to)return;
    const x1=(from.x-minX)*s+offX, y1=(from.y-minX)*s+offY;
    const x2=(to.x-minX)*s+offX, y2=(to.y-minX)*s+offY;
    ctx2.beginPath();ctx2.moveTo(x1,y1);ctx2.lineTo(x2,y2);ctx2.stroke();
  });
  // Draw nodes
  nodes.forEach(n=>{
    const def=NODE_DEFS.find(d=>d.id===n.defId);
    const x=(n.x-minX)*s+offX, y=(n.y-minY)*s+offY;
    ctx2.fillStyle=n.id===selectedNodeId?'rgba(0,210,180,.8)':def?.colorDim||'rgba(255,255,255,.15)';
    ctx2.strokeStyle=def?.color||'rgba(255,255,255,.3)'; ctx2.lineWidth=1;
    ctx2.beginPath();ctx2.roundRect(x,y,16*s,10*s,2);ctx2.fill();ctx2.stroke();
  });
}

/* ════════════════════════════════════════════════════════════════════════════
   TOAST
════════════════════════════════════════════════════════════════════════════ */
function toast(msg){
  const t=document.createElement('div');t.className='toast';t.textContent=msg;
  document.body.appendChild(t);setTimeout(()=>t.remove(),2200);
}

/* ════════════════════════════════════════════════════════════════════════════
   UNDO (simple snapshot)
════════════════════════════════════════════════════════════════════════════ */
let undoHistory=[], maxHistory=30;
function snapshot(){ undoHistory.push({nodes:JSON.parse(JSON.stringify(nodes)),edges:JSON.parse(JSON.stringify(edges))}); if(undoHistory.length>maxHistory)undoHistory.shift(); }
function undoAction(){ if(!undoHistory.length)return; const s=undoHistory.pop(); loadWorkflowData({...s}); toast('↺ Undo'); }

/* ════════════════════════════════════════════════════════════════════════════
   INIT — load starter workflow
════════════════════════════════════════════════════════════════════════════ */
function init(){
  buildSidebar();
  applyTransform();
  setStatus('ready');
  updateNodeCount();

  // Starter demo workflow
  setTimeout(()=>{
    const n1=addNode('input_pdf',80,100);
    const n2=addNode('compress',340,60);
    const n3=addNode('watermark',340,220);
    const n4=addNode('merge_pdf',600,140);
    const n5=addNode('output_pdf',860,140);
    if(n1&&n2) createEdge(n1,'out',n2,'in');
    if(n1&&n3) createEdge(n1,'out',n3,'in');
    if(n2&&n4) createEdge(n2,'out',n4,'in1');
    if(n3&&n4) createEdge(n3,'out',n4,'in2');
    if(n4&&n5) createEdge(n4,'out',n5,'in');
    setTimeout(()=>{fitView();setStatus('ready');},100);
  },80);
}
init();
</script>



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
$tool_slug = 'pdf-workflow';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php';
?>