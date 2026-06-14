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
   
<style>
  .card {
            border-radius: 10px;
            box-shadow: 0 20px 40px rgba(220, 38, 38, 0.15);
            overflow: hidden;
            padding:20px !important;
            max-width:94%;
            margin:0 auto 10px auto;
        }
  
  .app { display: grid; grid-template-columns: 340px 1fr; min-height: 100vh; gap: 0; }
  
  .sidebar {
    background: var(--color-background-secondary);
    border-right: 0.5px solid var(--color-border-tertiary);
    overflow-y: auto;
    max-height: 100vh;
    position: sticky;
    top: 0;
  }
  
  .sidebar-header {
    padding: 16px 20px 12px;
    border-bottom: 0.5px solid var(--color-border-tertiary);
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  .sidebar-logo {
    width: 28px; height: 28px;
    background: #1a1a2e;
    border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  
  .sidebar-logo svg { width: 16px; height: 16px; fill: #e8d5b7; }
  
  .sidebar-title { font-size: 13px; font-weight: 500; color: var(--color-text-primary); }
  .sidebar-sub { font-size: 11px; color: var(--color-text-secondary); margin-top: 1px; }
  
  .section { border-bottom: 0.5px solid var(--color-border-tertiary); }
  
 
  .section-head:hover { background: var(--color-background-primary); }
  .section-body { padding: 0 20px 14px; }
  .section-body.collapsed { display: none; }
  
  .field { margin-bottom: 10px; }
  .field label { font-size: 12px; color: var(--color-text-secondary); display: block; margin-bottom: 4px; }
  .field input, .field textarea, .field select {
    width: 100%; font-size: 13px;
    padding: 6px 8px;
    border: 0.5px solid var(--color-border-secondary);
    border-radius: var(--border-radius-md);
    background: var(--color-background-primary);
    color: var(--color-text-primary);
    font-family: var(--font-sans);
  }
  .field textarea { resize: vertical; min-height: 56px; }
  .field input:focus, .field textarea:focus, .field select:focus {
    outline: none; border-color: #1a1a2e;
  }
  
  .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  
  .color-row { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 4px; }
  .color-swatch {
    width: 24px; height: 24px; border-radius: 50%; cursor: pointer;
    border: 2px solid transparent; transition: transform 0.1s;
    flex-shrink: 0;
  }
  .color-swatch:hover { transform: scale(1.15); }
  .color-swatch.active { border-color: var(--color-text-primary); }
  
  .template-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .template-card {
    border: 0.5px solid var(--color-border-secondary);
    border-radius: var(--border-radius-md);
    padding: 8px;
    cursor: pointer;
    background: var(--color-background-primary);
    text-align: center;
    transition: border-color 0.15s;
  }
  .template-card:hover { border-color: var(--color-border-primary); }
  .template-card.active { border: 1.5px solid #1a1a2e; }
  .template-card .tname { font-size: 11px; font-weight: 500; margin-top: 4px; color: var(--color-text-primary); }
  .template-preview {
    height: 48px; border-radius: 4px; overflow: hidden; background: #f5f5f0;
    display: flex; flex-direction: column; gap: 2px; padding: 4px;
  }
  .tp-bar { height: 5px; border-radius: 2px; }
  .tp-line { height: 2px; border-radius: 1px; background: #ccc; }
  
  .items-table { width: 100%; border-collapse: collapse; margin-top: 4px; }
  .items-table th { font-size: 11px; color: var(--color-text-secondary); text-align: left; padding: 4px 0; border-bottom: 0.5px solid var(--color-border-tertiary); }
  .items-table td { padding: 4px 0; vertical-align: top; }
  .items-table input { border: none; background: transparent; font-size: 12px; width: 100%; color: var(--color-text-primary); font-family: var(--font-sans); padding: 2px; border-bottom: 0.5px solid var(--color-border-tertiary); }
  .items-table input:focus { outline: none; border-bottom-color: #1a1a2e; }
  .item-del { background: none; border: none; cursor: pointer; font-size: 14px; color: var(--color-text-secondary); padding: 2px 4px; }
  .item-del:hover { color: #c0392b; }
  
  .add-item-btn {
    font-size: 12px; color: #1a1a2e; border: 0.5px dashed var(--color-border-secondary);
    background: none; cursor: pointer; padding: 6px 10px; border-radius: var(--border-radius-md);
    width: 100%; margin-top: 8px; font-family: var(--font-sans);
  }
  .add-item-btn:hover { background: var(--color-background-primary); }
  
  .preview-panel {
    background: #e8e6e0;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 24px 20px;
    min-height: 100vh;
  }
  
  .preview-toolbar {
    display: flex; gap: 8px; margin-bottom: 20px; width: 100%; max-width: 680px;
    align-items: center; justify-content: space-between; flex-wrap: wrap;
  }
  
  .preview-toolbar-left { display: flex; gap: 6px; align-items: center; }
  
  .btn-primary {
    background: #1a1a2e; color: #e8d5b7; border: none; border-radius: var(--border-radius-md);
    padding: 8px 16px; font-size: 13px; cursor: pointer; font-family: var(--font-sans);
    font-weight: 500; display: flex; align-items: center; gap: 6px;
  }
  .btn-primary:hover { background: #2d2d4e; }
  
  .btn-secondary {
    background: var(--color-background-primary); color: var(--color-text-primary);
    border: 0.5px solid var(--color-border-secondary); border-radius: var(--border-radius-md);
    padding: 8px 14px; font-size: 13px; cursor: pointer; font-family: var(--font-sans);
  }
  .btn-secondary:hover { background: var(--color-background-secondary); }
  
  .scale-label { font-size: 12px; color: var(--color-text-secondary); }
  
  .invoice-wrap {
    width: 100%; max-width: 680px;
    background: white;
    box-shadow: 0 4px 32px rgba(0,0,0,0.12);
    border-radius: 4px;
    overflow: hidden;
  }
  
  #invoice-canvas {
    width: 100%;
    min-height: 900px;
    font-family: 'Georgia', serif;
    color: #1a1a1a;
    background: white;
  }
  
  .toggle-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
  .toggle-label { font-size: 12px; color: var(--color-text-secondary); }
  .toggle {
    position: relative; width: 34px; height: 18px; flex-shrink: 0;
  }
  .toggle input { opacity: 0; width: 0; height: 0; }
  .toggle-slider {
    position: absolute; inset: 0; background: var(--color-border-secondary);
    border-radius: 10px; cursor: pointer; transition: 0.2s;
  }
  .toggle-slider:before {
    content: ''; position: absolute; width: 14px; height: 14px;
    left: 2px; top: 2px; background: white; border-radius: 50%; transition: 0.2s;
  }
  .toggle input:checked + .toggle-slider { background: #1a1a2e; }
  .toggle input:checked + .toggle-slider:before { transform: translateX(16px); }
  
  .font-btns { display: flex; gap: 6px; flex-wrap: wrap; }
  .font-btn {
    padding: 5px 10px; font-size: 12px; border: 0.5px solid var(--color-border-secondary);
    border-radius: var(--border-radius-md); cursor: pointer; background: var(--color-background-primary);
    color: var(--color-text-primary);
  }
  .font-btn.active { background: #1a1a2e; color: #e8d5b7; border-color: #1a1a2e; }
  
  .chevron { transition: transform 0.2s; font-size: 10px; }
  .chevron.open { transform: rotate(180deg); }
  
  .status-bar {
    width: 100%; max-width: 680px; display: flex; justify-content: space-between;
    margin-top: 12px; font-size: 11px; color: var(--color-text-secondary);
  }
  
  .badge {
    display: inline-block; padding: 2px 8px; border-radius: 10px;
    font-size: 11px; font-weight: 500;
  }
  
  @media (max-width: 900px) {
    .app { grid-template-columns: 1fr; }
    .sidebar { max-height: none; position: static; }
    .preview-panel { padding: 16px 12px; }
  }
</style>
<div class="card">
<h1>PDF Electronic Invoice Generator</h1>

<div class="app">
  <div class="sidebar">
    <div class="sidebar-header">
      <div class="sidebar-logo">
        <svg viewBox="0 0 16 16"><path d="M2 2h8l4 4v8H2V2z"/><path d="M10 2v4h4" fill="#e8d5b7" opacity="0.6"/></svg>
      </div>
      <div>
        <div class="sidebar-title">Invoice Generator</div>
        <div class="sidebar-sub">Professional PDF invoices</div>
      </div>
    </div>

    <div class="section">
      <div class="section-head" onclick="toggleSection(this)">
        Template & Style <span class="chevron open">▼</span>
      </div>
      <div class="section-body">
        <div class="field">
          <label>Template</label>
          <div class="template-grid">
            <div class="template-card active" onclick="setTemplate('classic',this)" data-t="classic">
              <div class="template-preview" style="background:#f8f6f0">
                <div class="tp-bar" style="background:#1a1a2e;width:60%"></div>
                <div class="tp-line" style="width:80%"></div>
                <div class="tp-line" style="width:50%"></div>
                <div class="tp-bar" style="background:#e8d5b7;width:100%;margin-top:auto"></div>
              </div>
              <div class="tname">Classic</div>
            </div>
            <div class="template-card" onclick="setTemplate('modern',this)" data-t="modern">
              <div class="template-preview" style="background:#f0f4ff">
                <div style="display:flex;gap:3px;height:100%;align-items:stretch">
                  <div style="width:4px;background:#2563eb;border-radius:2px;flex-shrink:0"></div>
                  <div style="flex:1;display:flex;flex-direction:column;gap:2px;padding:2px">
                    <div class="tp-bar" style="background:#2563eb;width:70%"></div>
                    <div class="tp-line" style="width:90%"></div>
                    <div class="tp-line" style="width:60%"></div>
                  </div>
                </div>
              </div>
              <div class="tname">Modern</div>
            </div>
            <div class="template-card" onclick="setTemplate('minimal',this)" data-t="minimal">
              <div class="template-preview" style="background:#fff">
                <div class="tp-bar" style="background:#111;width:40%;margin-bottom:auto"></div>
                <div class="tp-line" style="width:80%"></div>
                <div class="tp-line" style="width:60%"></div>
                <div class="tp-line" style="width:70%;margin-top:auto;background:#111"></div>
              </div>
              <div class="tname">Minimal</div>
            </div>
            <div class="template-card" onclick="setTemplate('bold',this)" data-t="bold">
              <div class="template-preview" style="background:#0f172a">
                <div style="background:#f97316;height:12px;border-radius:2px;margin-bottom:4px"></div>
                <div class="tp-line" style="background:#334155;width:80%"></div>
                <div class="tp-line" style="background:#334155;width:60%"></div>
              </div>
              <div class="tname">Bold Dark</div>
            </div>
            <div class="template-card" onclick="setTemplate('elegant',this)" data-t="elegant">
              <div class="template-preview" style="background:#fafaf8">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <div class="tp-bar" style="background:#8b6f47;width:40%"></div>
                  <div style="width:14px;height:14px;border:1.5px solid #8b6f47;border-radius:50%"></div>
                </div>
                <div class="tp-line" style="width:80%;margin-top:4px"></div>
                <div class="tp-line" style="width:55%;margin-top:auto;background:#8b6f47"></div>
              </div>
              <div class="tname">Elegant</div>
            </div>
            <div class="template-card" onclick="setTemplate('startup',this)" data-t="startup">
              <div class="template-preview" style="background:linear-gradient(135deg,#667eea22,#764ba222)">
                <div class="tp-bar" style="background:#667eea;width:80%"></div>
                <div class="tp-line" style="width:70%"></div>
                <div class="tp-line" style="width:50%"></div>
                <div class="tp-bar" style="background:#764ba2;width:40%;margin-top:auto"></div>
              </div>
              <div class="tname">Startup</div>
            </div>
          </div>
        </div>
        
        <div class="field">
          <label>Accent Color</label>
          <div class="color-row" id="color-swatches"></div>
        </div>
        
        <div class="field">
          <label>Font Family</label>
          <div class="font-btns">
            <button class="font-btn active" onclick="setFont('Georgia,serif',this)">Serif</button>
            <button class="font-btn" onclick="setFont('system-ui,sans-serif',this)">Sans</button>
            <button class="font-btn" onclick="setFont('Courier New,monospace',this)">Mono</button>
            <button class="font-btn" onclick="setFont('Palatino Linotype,serif',this)">Palatino</button>
            <button class="font-btn" onclick="setFont('Garamond,serif',this)">Garamond</button>
          </div>
        </div>
        
        <div class="field">
          <label>Font Size</label>
          <select onchange="state.fontSize=this.value;render()">
            <option value="12">Small (12px)</option>
            <option value="13" selected>Medium (13px)</option>
            <option value="14">Large (14px)</option>
            <option value="15">X-Large (15px)</option>
          </select>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-head" onclick="toggleSection(this)">
        Business Info <span class="chevron open">▼</span>
      </div>
      <div class="section-body">
        <div class="field"><label>Business Name</label><input id="biz-name" value="Acme Studio LLC" oninput="state.biz.name=this.value;render()"/></div>
        <div class="field"><label>Tagline / Description</label><input id="biz-tag" value="Creative & Digital Solutions" oninput="state.biz.tag=this.value;render()"/></div>
        <div class="field"><label>Address</label><textarea id="biz-addr" oninput="state.biz.addr=this.value;render()">123 Design Street
New York, NY 10001</textarea></div>
        <div class="row2">
          <div class="field"><label>Phone</label><input id="biz-phone" value="+1 (555) 000-1234" oninput="state.biz.phone=this.value;render()"/></div>
          <div class="field"><label>Email</label><input id="biz-email" value="hello@acme.io" oninput="state.biz.email=this.value;render()"/></div>
        </div>
        <div class="field"><label>Website</label><input id="biz-web" value="www.acme.io" oninput="state.biz.web=this.value;render()"/></div>
        <div class="field"><label>Tax ID / VAT Number</label><input id="biz-tax" value="EIN: 12-3456789" oninput="state.biz.tax=this.value;render()"/></div>
        <div class="field"><label>Logo Text / Monogram</label><input id="biz-mono" value="AS" oninput="state.biz.mono=this.value;render()"/></div>
      </div>
    </div>

    <div class="section">
      <div class="section-head" onclick="toggleSection(this)">
        Invoice Details <span class="chevron open">▼</span>
      </div>
      <div class="section-body">
        <div class="row2">
          <div class="field"><label>Invoice #</label><input id="inv-num" value="INV-2024-0042" oninput="state.inv.num=this.value;render()"/></div>
          <div class="field"><label>Status</label>
            <select onchange="state.inv.status=this.value;render()">
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="draft">Draft</option>
              <option value="partial">Partial</option>
            </select>
          </div>
        </div>
        <div class="row2">
          <div class="field"><label>Issue Date</label><input type="date" id="inv-date" oninput="state.inv.date=this.value;render()"/></div>
          <div class="field"><label>Due Date</label><input type="date" id="inv-due" oninput="state.inv.due=this.value;render()"/></div>
        </div>
        <div class="field"><label>PO Number</label><input id="inv-po" value="PO-88234" oninput="state.inv.po=this.value;render()"/></div>
        <div class="field"><label>Currency</label>
          <select onchange="state.inv.currency=this.value;render()">
            <option value="USD">USD — US Dollar ($)</option>
            <option value="EUR">EUR — Euro (€)</option>
            <option value="GBP">GBP — British Pound (£)</option>
            <option value="PKR">PKR — Pakistani Rupee (₨)</option>
            <option value="AED">AED — UAE Dirham (د.إ)</option>
            <option value="CAD">CAD — Canadian Dollar (CA$)</option>
            <option value="AUD">AUD — Australian Dollar (A$)</option>
            <option value="JPY">JPY — Japanese Yen (¥)</option>
            <option value="INR">INR — Indian Rupee (₹)</option>
            <option value="CHF">CHF — Swiss Franc (Fr)</option>
          </select>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-head" onclick="toggleSection(this)">
        Client Info <span class="chevron open">▼</span>
      </div>
      <div class="section-body">
        <div class="field"><label>Client Name</label><input id="cli-name" value="Global Media Corp." oninput="state.cli.name=this.value;render()"/></div>
        <div class="field"><label>Contact Person</label><input id="cli-contact" value="Attn: Sarah Johnson" oninput="state.cli.contact=this.value;render()"/></div>
        <div class="field"><label>Address</label><textarea id="cli-addr" oninput="state.cli.addr=this.value;render()">456 Commerce Avenue
Los Angeles, CA 90210</textarea></div>
        <div class="row2">
          <div class="field"><label>Phone</label><input id="cli-phone" value="+1 (310) 555-9876" oninput="state.cli.phone=this.value;render()"/></div>
          <div class="field"><label>Email</label><input id="cli-email" value="billing@global.com" oninput="state.cli.email=this.value;render()"/></div>
        </div>
        <div class="field"><label>Client Tax ID</label><input id="cli-tax" value="TAX: 98-7654321" oninput="state.cli.tax=this.value;render()"/></div>
      </div>
    </div>

    <div class="section">
      <div class="section-head" onclick="toggleSection(this)">
        Line Items <span class="chevron open">▼</span>
      </div>
      <div class="section-body">
        <table class="items-table">
          <thead>
            <tr>
              <th style="width:38%">Description</th>
              <th style="width:15%">Qty</th>
              <th style="width:20%">Rate</th>
              <th style="width:20%">Amount</th>
              <th style="width:7%"></th>
            </tr>
          </thead>
          <tbody id="items-tbody"></tbody>
        </table>
        <button class="add-item-btn" onclick="addItem()">+ Add line item</button>
      </div>
    </div>

    <div class="section">
      <div class="section-head" onclick="toggleSection(this)">
        Taxes & Discounts <span class="chevron open">▼</span>
      </div>
      <div class="section-body">
        <div class="toggle-row">
          <span class="toggle-label">Apply Discount</span>
          <label class="toggle"><input type="checkbox" id="tog-discount" onchange="state.opts.discount=this.checked;render()"><span class="toggle-slider"></span></label>
        </div>
        <div class="field" id="discount-field" style="display:none">
          <div class="row2">
            <div class="field"><label>Discount %</label><input type="number" id="discount-pct" value="10" min="0" max="100" oninput="state.opts.discountPct=+this.value;render()"/></div>
            <div class="field"><label>Label</label><input id="discount-label" value="Special Discount" oninput="state.opts.discountLabel=this.value;render()"/></div>
          </div>
        </div>
        <div class="toggle-row">
          <span class="toggle-label">Apply Tax / VAT</span>
          <label class="toggle"><input type="checkbox" id="tog-tax" checked onchange="state.opts.tax=this.checked;render()"><span class="toggle-slider"></span></label>
        </div>
        <div class="field" id="tax-field">
          <div class="row2">
            <div class="field"><label>Tax Rate %</label><input type="number" id="tax-pct" value="8.5" min="0" max="100" oninput="state.opts.taxPct=+this.value;render()"/></div>
            <div class="field"><label>Label</label><input id="tax-label" value="Sales Tax" oninput="state.opts.taxLabel=this.value;render()"/></div>
          </div>
        </div>
        <div class="toggle-row">
          <span class="toggle-label">Shipping / Handling</span>
          <label class="toggle"><input type="checkbox" id="tog-shipping" onchange="state.opts.shipping=this.checked;render()"><span class="toggle-slider"></span></label>
        </div>
        <div class="field" id="shipping-field" style="display:none">
          <div class="row2">
            <div class="field"><label>Amount</label><input type="number" id="shipping-amt" value="25" min="0" oninput="state.opts.shippingAmt=+this.value;render()"/></div>
            <div class="field"><label>Label</label><input id="shipping-label" value="Shipping" oninput="state.opts.shippingLabel=this.value;render()"/></div>
          </div>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-head" onclick="toggleSection(this)">
        Payment & Notes <span class="chevron open">▼</span>
      </div>
      <div class="section-body">
        <div class="field"><label>Payment Terms</label>
          <select onchange="state.pay.terms=this.value;render()">
            <option>Net 30</option>
            <option>Net 15</option>
            <option>Net 60</option>
            <option>Due on Receipt</option>
            <option>2/10 Net 30</option>
            <option>Custom</option>
          </select>
        </div>
        <div class="field"><label>Payment Methods</label><input id="pay-methods" value="Bank Transfer, PayPal, Credit Card" oninput="state.pay.methods=this.value;render()"/></div>
        <div class="field"><label>Bank Details</label><textarea id="pay-bank" oninput="state.pay.bank=this.value;render()">Bank: First National Bank
IBAN: US12 3456 7890 1234
SWIFT: FNBKUS12</textarea></div>
        <div class="field"><label>Notes to Client</label><textarea id="notes" oninput="state.notes=this.value;render()">Thank you for your business! Payment must be received within 30 days. Late payments are subject to a 1.5% monthly fee.</textarea></div>
        <div class="field"><label>Footer / Legal Text</label><textarea id="footer" oninput="state.footer=this.value;render()">All prices are in USD. This invoice is computer-generated and valid without signature.</textarea></div>
      </div>
    </div>

    <div class="section">
      <div class="section-head" onclick="toggleSection(this)">
        Display Options <span class="chevron open">▼</span>
      </div>
      <div class="section-body">
        <div class="toggle-row"><span class="toggle-label">Show Logo/Monogram</span>
          <label class="toggle"><input type="checkbox" checked onchange="state.show.logo=this.checked;render()"><span class="toggle-slider"></span></label></div>
        <div class="toggle-row"><span class="toggle-label">Show Tagline</span>
          <label class="toggle"><input type="checkbox" checked onchange="state.show.tagline=this.checked;render()"><span class="toggle-slider"></span></label></div>
        <div class="toggle-row"><span class="toggle-label">Show Contact Details</span>
          <label class="toggle"><input type="checkbox" checked onchange="state.show.contacts=this.checked;render()"><span class="toggle-slider"></span></label></div>
        <div class="toggle-row"><span class="toggle-label">Show PO Number</span>
          <label class="toggle"><input type="checkbox" checked onchange="state.show.po=this.checked;render()"><span class="toggle-slider"></span></label></div>
        <div class="toggle-row"><span class="toggle-label">Show Bank Details</span>
          <label class="toggle"><input type="checkbox" checked onchange="state.show.bank=this.checked;render()"><span class="toggle-slider"></span></label></div>
        <div class="toggle-row"><span class="toggle-label">Show Status Badge</span>
          <label class="toggle"><input type="checkbox" checked onchange="state.show.status=this.checked;render()"><span class="toggle-slider"></span></label></div>
        <div class="toggle-row"><span class="toggle-label">Alternating Row Colors</span>
          <label class="toggle"><input type="checkbox" checked onchange="state.show.altRows=this.checked;render()"><span class="toggle-slider"></span></label></div>
        <div class="toggle-row"><span class="toggle-label">Show Signature Line</span>
          <label class="toggle"><input type="checkbox" onchange="state.show.sig=this.checked;render()"><span class="toggle-slider"></span></label></div>
      </div>
    </div>
  </div>

  <div class="preview-panel">
    <div class="preview-toolbar">
      <div class="preview-toolbar-left">
        <button class="btn-primary" onclick="downloadPDF()">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M8 12l-5-5 1.4-1.4L7 9.2V1h2v8.2l2.6-3.6L13 7l-5 5zM2 14h12v2H2z"/></svg>
          Download PDF
        </button>
        <button class="btn-secondary" onclick="printInvoice()">Print</button>
        <button class="btn-secondary" onclick="copyHTML()">Copy HTML</button>
      </div>
      <span class="scale-label" id="total-display" style="font-weight:500;color:var(--color-text-primary)"></span>
    </div>
    <div class="invoice-wrap">
      <div id="invoice-canvas"></div>
    </div>
    <div class="status-bar">
      <span id="inv-id-label" style="color:var(--color-text-secondary)"></span>
      <span id="inv-date-label" style="color:var(--color-text-secondary)"></span>
    </div>
  </div>
</div>
</div>
   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/86.js');
echo $js_content;
?>
</script>
    </main> 
   <?php 

<!-- Tool Content Section (Editable from Admin) -->
<?php
$tool_slug = 'generate-electronic-pdf-invoice';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php'; ?>