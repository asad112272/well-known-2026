
const COLORS = [
  {name:'Midnight',val:'#1a1a2e'},
  {name:'Ocean',val:'#1e40af'},
  {name:'Forest',val:'#166534'},
  {name:'Crimson',val:'#9b1c1c'},
  {name:'Slate',val:'#334155'},
  {name:'Burnt',val:'#9a3412'},
  {name:'Plum',val:'#6b21a8'},
  {name:'Teal',val:'#0f766e'},
  {name:'Amber',val:'#92400e'},
  {name:'Rose',val:'#9f1239'},
  {name:'Indigo',val:'#3730a3'},
  {name:'Emerald',val:'#065f46'},
];

const CURRENCY_SYMBOLS = {
  USD:'$', EUR:'€', GBP:'£', PKR:'₨', AED:'د.إ',
  CAD:'CA$', AUD:'A$', JPY:'¥', INR:'₹', CHF:'Fr'
};

const state = {
  template: 'classic',
  accentColor: '#1a1a2e',
  font: 'Georgia,serif',
  fontSize: '13',
  biz: {
    name: 'Acme Studio LLC',
    tag: 'Creative & Digital Solutions',
    addr: '123 Design Street\nNew York, NY 10001',
    phone: '+1 (555) 000-1234',
    email: 'hello@acme.io',
    web: 'www.acme.io',
    tax: 'EIN: 12-3456789',
    mono: 'AS',
  },
  inv: {
    num: 'INV-2024-0042',
    status: 'unpaid',
    date: '',
    due: '',
    po: 'PO-88234',
    currency: 'USD',
  },
  cli: {
    name: 'Global Media Corp.',
    contact: 'Attn: Sarah Johnson',
    addr: '456 Commerce Avenue\nLos Angeles, CA 90210',
    phone: '+1 (310) 555-9876',
    email: 'billing@global.com',
    tax: 'TAX: 98-7654321',
  },
  items: [
    {desc:'Brand Identity Design', qty:1, rate:2800},
    {desc:'Website Development (5 pages)', qty:1, rate:4500},
    {desc:'UI/UX Consultation', qty:8, rate:150},
    {desc:'Monthly Maintenance', qty:3, rate:250},
  ],
  opts: {
    discount:false, discountPct:10, discountLabel:'Special Discount',
    tax:true, taxPct:8.5, taxLabel:'Sales Tax',
    shipping:false, shippingAmt:25, shippingLabel:'Shipping',
  },
  pay: {
    terms:'Net 30',
    methods:'Bank Transfer, PayPal, Credit Card',
    bank:'Bank: First National Bank\nIBAN: US12 3456 7890 1234\nSWIFT: FNBKUS12',
  },
  notes: 'Thank you for your business! Payment must be received within 30 days. Late payments are subject to a 1.5% monthly fee.',
  footer: 'All prices are in USD. This invoice is computer-generated and valid without signature.',
  show: {
    logo:true, tagline:true, contacts:true, po:true,
    bank:true, status:true, altRows:true, sig:false
  }
};

function fmt(n) {
  const sym = CURRENCY_SYMBOLS[state.inv.currency] || '$';
  return sym + Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function calcTotals() {
  const sub = state.items.reduce((s,i) => s + (i.qty * i.rate), 0);
  let disc = 0, tax = 0, ship = 0;
  if (state.opts.discount) disc = sub * (state.opts.discountPct / 100);
  const afterDisc = sub - disc;
  if (state.opts.tax) tax = afterDisc * (state.opts.taxPct / 100);
  if (state.opts.shipping) ship = state.opts.shippingAmt;
  const total = afterDisc + tax + ship;
  return {sub, disc, tax, ship, total};
}

function fmtDate(d) {
  if (!d) return '—';
  try {
    return new Date(d + 'T00:00:00').toLocaleDateString('en-US', {year:'numeric',month:'long',day:'numeric'});
  } catch(e) { return d; }
}

function statusBadge(status, ac) {
  const cfg = {
    paid:   {bg:'#d1fae5', color:'#065f46', label:'PAID'},
    unpaid: {bg:'#fef3c7', color:'#92400e', label:'UNPAID'},
    overdue:{bg:'#fee2e2', color:'#991b1b', label:'OVERDUE'},
    draft:  {bg:'#f1f5f9', color:'#475569', label:'DRAFT'},
    partial:{bg:'#ede9fe', color:'#5b21b6', label:'PARTIAL'},
  };
  const c = cfg[status] || cfg.unpaid;
  return `<span style="display:inline-block;padding:3px 12px;border-radius:20px;background:${c.bg};color:${c.color};font-size:10px;font-weight:700;letter-spacing:0.08em">${c.label}</span>`;
}

function renderTemplate() {
  const T = state.template;
  const ac = state.accentColor;
  const ff = state.font;
  const fs = parseInt(state.fontSize);
  const t = calcTotals();
  const sym = CURRENCY_SYMBOLS[state.inv.currency] || '$';

  let html = '';

  if (T === 'classic') {
    html = renderClassic(ac, ff, fs, t, sym);
  } else if (T === 'modern') {
    html = renderModern(ac, ff, fs, t, sym);
  } else if (T === 'minimal') {
    html = renderMinimal(ac, ff, fs, t, sym);
  } else if (T === 'bold') {
    html = renderBold(ac, ff, fs, t, sym);
  } else if (T === 'elegant') {
    html = renderElegant(ac, ff, fs, t, sym);
  } else if (T === 'startup') {
    html = renderStartup(ac, ff, fs, t, sym);
  }

  document.getElementById('invoice-canvas').innerHTML = html;
  document.getElementById('total-display').textContent = 'Total: ' + fmt(t.total);
  document.getElementById('inv-id-label').textContent = state.inv.num;
  document.getElementById('inv-date-label').textContent = 'Due: ' + fmtDate(state.inv.due);
}

function itemsRows(ac, altBg, ff, fs) {
  return state.items.map((item,i) => {
    const bg = state.show.altRows && i%2===0 ? altBg : 'transparent';
    return `<tr style="background:${bg}">
      <td style="padding:8px 10px;font-size:${fs}px;font-family:${ff}">${item.desc}</td>
      <td style="padding:8px 10px;text-align:center;font-size:${fs}px;font-family:${ff}">${item.qty}</td>
      <td style="padding:8px 10px;text-align:right;font-size:${fs}px;font-family:${ff}">${fmt(item.rate)}</td>
      <td style="padding:8px 10px;text-align:right;font-weight:600;font-size:${fs}px;font-family:${ff}">${fmt(item.qty*item.rate)}</td>
    </tr>`;
  }).join('');
}

function totalsBlock(t, ac, ff, fs) {
  let rows = '';
  rows += `<tr><td style="padding:4px 10px;font-size:${fs}px;font-family:${ff};color:#555">Subtotal</td><td style="padding:4px 10px;text-align:right;font-size:${fs}px;font-family:${ff}">${fmt(t.sub)}</td></tr>`;
  if (state.opts.discount) rows += `<tr><td style="padding:4px 10px;font-size:${fs}px;font-family:${ff};color:#555">${state.opts.discountLabel} (${state.opts.discountPct}%)</td><td style="padding:4px 10px;text-align:right;font-size:${fs}px;font-family:${ff};color:#c0392b">−${fmt(t.disc)}</td></tr>`;
  if (state.opts.tax) rows += `<tr><td style="padding:4px 10px;font-size:${fs}px;font-family:${ff};color:#555">${state.opts.taxLabel} (${state.opts.taxPct}%)</td><td style="padding:4px 10px;text-align:right;font-size:${fs}px;font-family:${ff}">${fmt(t.tax)}</td></tr>`;
  if (state.opts.shipping) rows += `<tr><td style="padding:4px 10px;font-size:${fs}px;font-family:${ff};color:#555">${state.opts.shippingLabel}</td><td style="padding:4px 10px;text-align:right;font-size:${fs}px;font-family:${ff}">${fmt(t.ship)}</td></tr>`;
  rows += `<tr style="background:${ac}"><td style="padding:10px 10px;font-size:${fs+1}px;font-family:${ff};color:white;font-weight:700">TOTAL DUE</td><td style="padding:10px 10px;text-align:right;font-size:${fs+1}px;font-family:${ff};color:white;font-weight:700">${fmt(t.total)}</td></tr>`;
  return `<table style="width:340px;border-collapse:collapse;margin-left:auto">${rows}</table>`;
}

function renderClassic(ac, ff, fs, t, sym) {
  return `<div style="font-family:${ff};font-size:${fs}px;color:#1a1a1a;background:white;padding:0">
    <div style="background:${ac};padding:32px 40px 24px;color:white">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div>
          ${state.show.logo ? `<div style="width:48px;height:48px;background:rgba(255,255,255,0.15);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:700;margin-bottom:12px;font-family:${ff}">${state.biz.mono}</div>` : ''}
          <div style="font-size:22px;font-weight:700;font-family:${ff}">${state.biz.name}</div>
          ${state.show.tagline ? `<div style="opacity:0.75;margin-top:4px;font-size:${fs-1}px;font-family:${ff}">${state.biz.tag}</div>` : ''}
        </div>
        <div style="text-align:right">
          <div style="font-size:28px;font-weight:300;letter-spacing:-1px;font-family:${ff}">INVOICE</div>
          <div style="opacity:0.85;margin-top:4px;font-size:${fs}px;font-family:${ff}">${state.inv.num}</div>
          ${state.show.status ? statusBadge(state.inv.status, ac) : ''}
        </div>
      </div>
    </div>
    <div style="padding:28px 40px;background:#f8f6f0;border-bottom:1px solid #e8e4da">
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px">
        <div>
          <div style="font-size:10px;font-weight:700;color:#888;letter-spacing:0.1em;margin-bottom:6px;font-family:${ff}">BILLED TO</div>
          <div style="font-weight:600;font-size:${fs}px;font-family:${ff}">${state.cli.name}</div>
          <div style="font-size:${fs-1}px;color:#555;margin-top:2px;font-family:${ff}">${state.cli.contact}</div>
          <div style="font-size:${fs-1}px;color:#555;white-space:pre-line;margin-top:2px;font-family:${ff}">${state.cli.addr}</div>
          ${state.show.contacts ? `<div style="font-size:${fs-1}px;color:#555;margin-top:4px;font-family:${ff}">${state.cli.email}</div>` : ''}
        </div>
        <div>
          <div style="font-size:10px;font-weight:700;color:#888;letter-spacing:0.1em;margin-bottom:6px;font-family:${ff}">FROM</div>
          <div style="font-size:${fs-1}px;color:#555;white-space:pre-line;font-family:${ff}">${state.biz.addr}</div>
          ${state.show.contacts ? `<div style="font-size:${fs-1}px;color:#555;margin-top:4px;font-family:${ff}">${state.biz.email}</div><div style="font-size:${fs-1}px;color:#555;font-family:${ff}">${state.biz.phone}</div>` : ''}
          <div style="font-size:${fs-1}px;color:#555;font-family:${ff}">${state.biz.tax}</div>
        </div>
        <div>
          <div style="font-size:10px;font-weight:700;color:#888;letter-spacing:0.1em;margin-bottom:6px;font-family:${ff}">DETAILS</div>
          <div style="display:grid;grid-template-columns:auto 1fr;gap:2px 10px">
            <span style="font-size:${fs-1}px;color:#888;font-family:${ff}">Issue Date</span><span style="font-size:${fs-1}px;font-family:${ff}">${fmtDate(state.inv.date)}</span>
            <span style="font-size:${fs-1}px;color:#888;font-family:${ff}">Due Date</span><span style="font-size:${fs-1}px;font-family:${ff};color:${ac};font-weight:600">${fmtDate(state.inv.due)}</span>
            ${state.show.po ? `<span style="font-size:${fs-1}px;color:#888;font-family:${ff}">PO#</span><span style="font-size:${fs-1}px;font-family:${ff}">${state.inv.po}</span>` : ''}
            <span style="font-size:${fs-1}px;color:#888;font-family:${ff}">Terms</span><span style="font-size:${fs-1}px;font-family:${ff}">${state.pay.terms}</span>
          </div>
        </div>
      </div>
    </div>
    <div style="padding:0 40px">
      <table style="width:100%;border-collapse:collapse">
        <thead>
          <tr style="border-bottom:2px solid ${ac}">
            <th style="padding:12px 10px;text-align:left;font-size:11px;color:#888;letter-spacing:0.06em;font-weight:700;font-family:${ff}">DESCRIPTION</th>
            <th style="padding:12px 10px;text-align:center;font-size:11px;color:#888;letter-spacing:0.06em;font-weight:700;font-family:${ff}">QTY</th>
            <th style="padding:12px 10px;text-align:right;font-size:11px;color:#888;letter-spacing:0.06em;font-weight:700;font-family:${ff}">RATE</th>
            <th style="padding:12px 10px;text-align:right;font-size:11px;color:#888;letter-spacing:0.06em;font-weight:700;font-family:${ff}">AMOUNT</th>
          </tr>
        </thead>
        <tbody>${itemsRows(ac, '#f8f6f0', ff, fs)}</tbody>
      </table>
    </div>
    <div style="padding:16px 40px 20px;border-top:1px solid #e8e4da;margin-top:8px">
      ${totalsBlock(t, ac, ff, fs)}
    </div>
    ${state.notes || state.show.bank ? `
    <div style="padding:20px 40px;background:#f8f6f0;display:grid;grid-template-columns:1fr 1fr;gap:24px;border-top:1px solid #e8e4da">
      ${state.notes ? `<div>
        <div style="font-size:10px;font-weight:700;color:#888;letter-spacing:0.1em;margin-bottom:8px;font-family:${ff}">NOTES</div>
        <div style="font-size:${fs-1}px;color:#555;line-height:1.6;font-family:${ff}">${state.notes}</div>
      </div>` : '<div></div>'}
      ${state.show.bank ? `<div>
        <div style="font-size:10px;font-weight:700;color:#888;letter-spacing:0.1em;margin-bottom:8px;font-family:${ff}">PAYMENT INFO</div>
        <div style="font-size:${fs-1}px;color:#555;white-space:pre-line;line-height:1.6;font-family:${ff}">${state.pay.bank}</div>
        <div style="font-size:${fs-1}px;color:#555;margin-top:6px;font-family:${ff}">Methods: ${state.pay.methods}</div>
      </div>` : '<div></div>'}
    </div>` : ''}
    ${state.show.sig ? `<div style="padding:20px 40px;display:flex;gap:40px">
      <div style="flex:1"><div style="border-top:1px solid #ccc;padding-top:6px;font-size:${fs-1}px;color:#888;font-family:${ff}">Authorized Signature</div></div>
      <div style="flex:1"><div style="border-top:1px solid #ccc;padding-top:6px;font-size:${fs-1}px;color:#888;font-family:${ff}">Client Acceptance</div></div>
    </div>` : ''}
    <div style="padding:14px 40px;background:${ac};text-align:center">
      <div style="font-size:${fs-2}px;color:rgba(255,255,255,0.75);font-family:${ff}">${state.footer}</div>
    </div>
  </div>`;
}

function renderModern(ac, ff, fs, t, sym) {
  return `<div style="font-family:${ff};font-size:${fs}px;color:#1a1a1a;background:white;display:flex;min-height:900px">
    <div style="width:8px;background:${ac};flex-shrink:0"></div>
    <div style="flex:1;padding:36px 36px 36px 32px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:28px">
        <div>
          ${state.show.logo ? `<div style="width:52px;height:52px;background:${ac};border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;color:white;margin-bottom:10px;font-family:${ff}">${state.biz.mono}</div>` : ''}
          <div style="font-size:20px;font-weight:700;color:${ac};font-family:${ff}">${state.biz.name}</div>
          ${state.show.tagline ? `<div style="color:#888;font-size:${fs-1}px;margin-top:3px;font-family:${ff}">${state.biz.tag}</div>` : ''}
        </div>
        <div style="text-align:right">
          <div style="font-size:32px;font-weight:700;color:${ac};letter-spacing:-1px;font-family:${ff}">INVOICE</div>
          <div style="color:#555;font-size:${fs}px;font-family:${ff}">${state.inv.num}</div>
          ${state.show.status ? `<div style="margin-top:6px">${statusBadge(state.inv.status, ac)}</div>` : ''}
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;background:#f8faff;border-radius:10px;padding:20px;margin-bottom:24px">
        <div>
          <div style="font-size:10px;font-weight:700;color:${ac};letter-spacing:0.08em;margin-bottom:8px;font-family:${ff}">BILLED TO</div>
          <div style="font-weight:600;font-size:${fs}px;font-family:${ff}">${state.cli.name}</div>
          <div style="color:#666;font-size:${fs-1}px;margin-top:2px;font-family:${ff}">${state.cli.contact}</div>
          <div style="color:#666;font-size:${fs-1}px;white-space:pre-line;margin-top:2px;font-family:${ff}">${state.cli.addr}</div>
          ${state.show.contacts ? `<div style="color:${ac};font-size:${fs-1}px;margin-top:4px;font-family:${ff}">${state.cli.email}</div>` : ''}
        </div>
        <div>
          <div style="font-size:10px;font-weight:700;color:${ac};letter-spacing:0.08em;margin-bottom:8px;font-family:${ff}">INVOICE INFO</div>
          <table style="font-size:${fs-1}px;border-collapse:collapse;font-family:${ff}">
            <tr><td style="color:#888;padding:2px 12px 2px 0;font-family:${ff}">Issue Date</td><td style="font-family:${ff}">${fmtDate(state.inv.date)}</td></tr>
            <tr><td style="color:#888;padding:2px 12px 2px 0;font-family:${ff}">Due Date</td><td style="color:${ac};font-weight:600;font-family:${ff}">${fmtDate(state.inv.due)}</td></tr>
            ${state.show.po ? `<tr><td style="color:#888;padding:2px 12px 2px 0;font-family:${ff}">PO Number</td><td style="font-family:${ff}">${state.inv.po}</td></tr>` : ''}
            <tr><td style="color:#888;padding:2px 12px 2px 0;font-family:${ff}">Terms</td><td style="font-family:${ff}">${state.pay.terms}</td></tr>
            <tr><td style="color:#888;padding:2px 12px 2px 0;font-family:${ff}">Currency</td><td style="font-family:${ff}">${state.inv.currency}</td></tr>
          </table>
        </div>
      </div>
      <table style="width:100%;border-collapse:collapse">
        <thead>
          <tr style="background:${ac};color:white">
            <th style="padding:10px 12px;text-align:left;font-size:11px;letter-spacing:0.06em;font-family:${ff}">DESCRIPTION</th>
            <th style="padding:10px 12px;text-align:center;font-size:11px;letter-spacing:0.06em;font-family:${ff}">QTY</th>
            <th style="padding:10px 12px;text-align:right;font-size:11px;letter-spacing:0.06em;font-family:${ff}">RATE</th>
            <th style="padding:10px 12px;text-align:right;font-size:11px;letter-spacing:0.06em;font-family:${ff}">AMOUNT</th>
          </tr>
        </thead>
        <tbody>${itemsRows(ac, '#f0f5ff', ff, fs)}</tbody>
      </table>
      <div style="margin-top:16px">${totalsBlock(t, ac, ff, fs)}</div>
      ${state.notes || state.show.bank ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px;border-top:1px solid #e8eaf0;padding-top:20px">
        ${state.notes ? `<div><div style="font-size:10px;font-weight:700;color:${ac};letter-spacing:0.08em;margin-bottom:6px;font-family:${ff}">NOTES</div><div style="font-size:${fs-1}px;color:#666;line-height:1.6;font-family:${ff}">${state.notes}</div></div>` : '<div></div>'}
        ${state.show.bank ? `<div><div style="font-size:10px;font-weight:700;color:${ac};letter-spacing:0.08em;margin-bottom:6px;font-family:${ff}">PAYMENT DETAILS</div><div style="font-size:${fs-1}px;color:#666;white-space:pre-line;line-height:1.6;font-family:${ff}">${state.pay.bank}</div></div>` : '<div></div>'}
      </div>` : ''}
      ${state.show.sig ? `<div style="display:flex;gap:40px;margin-top:28px;padding-top:12px;border-top:1px solid #eee">
        <div style="flex:1"><div style="border-top:1.5px solid ${ac};padding-top:6px;font-size:${fs-1}px;color:#888;font-family:${ff}">Authorized Signature</div></div>
        <div style="flex:1"><div style="border-top:1.5px solid ${ac};padding-top:6px;font-size:${fs-1}px;color:#888;font-family:${ff}">Client Acceptance</div></div>
      </div>` : ''}
      <div style="margin-top:20px;text-align:center;font-size:${fs-2}px;color:#aaa;font-family:${ff}">${state.footer}</div>
    </div>
  </div>`;
}

function renderMinimal(ac, ff, fs, t, sym) {
  return `<div style="font-family:${ff};font-size:${fs}px;color:#111;background:white;padding:48px 52px">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:40px">
      <div>
        ${state.show.logo ? `<div style="font-size:24px;font-weight:700;color:${ac};letter-spacing:-0.5px;font-family:${ff}">${state.biz.mono}</div>` : ''}
        <div style="font-size:18px;font-weight:500;margin-top:4px;font-family:${ff}">${state.biz.name}</div>
        ${state.show.tagline ? `<div style="color:#999;font-size:${fs-1}px;margin-top:2px;font-family:${ff}">${state.biz.tag}</div>` : ''}
      </div>
      <div style="text-align:right">
        <div style="font-size:11px;color:#999;letter-spacing:0.12em;font-family:${ff}">INVOICE</div>
        <div style="font-size:${fs}px;font-weight:600;font-family:${ff}">${state.inv.num}</div>
        ${state.show.status ? `<div style="margin-top:6px">${statusBadge(state.inv.status, ac)}</div>` : ''}
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;margin-bottom:36px;padding-bottom:28px;border-bottom:1px solid #eee">
      <div>
        <div style="font-size:10px;color:#bbb;letter-spacing:0.1em;margin-bottom:8px;font-family:${ff}">TO</div>
        <div style="font-weight:600;font-family:${ff}">${state.cli.name}</div>
        <div style="color:#777;font-size:${fs-1}px;white-space:pre-line;margin-top:4px;font-family:${ff}">${state.cli.addr}</div>
        ${state.show.contacts ? `<div style="color:#777;font-size:${fs-1}px;margin-top:4px;font-family:${ff}">${state.cli.email}</div>` : ''}
      </div>
      <div>
        <div style="font-size:10px;color:#bbb;letter-spacing:0.1em;margin-bottom:8px;font-family:${ff}">FROM</div>
        <div style="font-weight:600;font-family:${ff}">${state.biz.name}</div>
        <div style="color:#777;font-size:${fs-1}px;white-space:pre-line;margin-top:4px;font-family:${ff}">${state.biz.addr}</div>
        ${state.show.contacts ? `<div style="color:#777;font-size:${fs-1}px;margin-top:4px;font-family:${ff}">${state.biz.email}</div>` : ''}
      </div>
      <div>
        <div style="font-size:10px;color:#bbb;letter-spacing:0.1em;margin-bottom:8px;font-family:${ff}">DATES</div>
        <div style="font-size:${fs-1}px;color:#555;font-family:${ff}">Issued: ${fmtDate(state.inv.date)}</div>
        <div style="font-size:${fs-1}px;margin-top:4px;font-family:${ff}"><strong>Due: ${fmtDate(state.inv.due)}</strong></div>
        <div style="font-size:${fs-1}px;color:#555;margin-top:4px;font-family:${ff}">Terms: ${state.pay.terms}</div>
      </div>
    </div>
    <table style="width:100%;border-collapse:collapse">
      <thead>
        <tr style="border-bottom:1px solid #111">
          <th style="padding:8px 0;text-align:left;font-size:11px;color:#999;letter-spacing:0.08em;font-weight:400;font-family:${ff}">DESCRIPTION</th>
          <th style="padding:8px 0;text-align:center;font-size:11px;color:#999;letter-spacing:0.08em;font-weight:400;font-family:${ff}">QTY</th>
          <th style="padding:8px 0;text-align:right;font-size:11px;color:#999;letter-spacing:0.08em;font-weight:400;font-family:${ff}">RATE</th>
          <th style="padding:8px 0;text-align:right;font-size:11px;color:#999;letter-spacing:0.08em;font-weight:400;font-family:${ff}">AMOUNT</th>
        </tr>
      </thead>
      <tbody>${itemsRows(ac, '#fafafa', ff, fs)}</tbody>
    </table>
    <div style="margin-top:16px;border-top:1px solid #eee;padding-top:12px">${totalsBlock(t, ac, ff, fs)}</div>
    ${state.notes ? `<div style="margin-top:28px;padding-top:20px;border-top:1px solid #eee"><div style="font-size:10px;color:#bbb;letter-spacing:0.1em;margin-bottom:8px;font-family:${ff}">NOTES</div><div style="font-size:${fs-1}px;color:#777;line-height:1.6;font-family:${ff}">${state.notes}</div></div>` : ''}
    ${state.show.bank ? `<div style="margin-top:16px"><div style="font-size:10px;color:#bbb;letter-spacing:0.1em;margin-bottom:8px;font-family:${ff}">PAYMENT</div><div style="font-size:${fs-1}px;color:#777;white-space:pre-line;font-family:${ff}">${state.pay.bank}</div></div>` : ''}
    ${state.show.sig ? `<div style="display:flex;gap:40px;margin-top:36px"><div style="flex:1;border-top:1px solid #ccc;padding-top:6px;font-size:${fs-1}px;color:#bbb;font-family:${ff}">Signature</div><div style="flex:1;border-top:1px solid #ccc;padding-top:6px;font-size:${fs-1}px;color:#bbb;font-family:${ff}">Client</div></div>` : ''}
    <div style="margin-top:32px;padding-top:16px;border-top:1px solid #eee;font-size:${fs-2}px;color:#ccc;text-align:center;font-family:${ff}">${state.footer}</div>
  </div>`;
}

function renderBold(ac, ff, fs, t, sym) {
  const dark = '#0f172a';
  const accent = ac === '#1a1a2e' ? '#f97316' : ac;
  return `<div style="font-family:${ff};font-size:${fs}px;color:#e2e8f0;background:${dark}">
    <div style="background:${accent};padding:20px 36px;display:flex;justify-content:space-between;align-items:center">
      <div style="font-size:26px;font-weight:900;color:white;letter-spacing:-0.5px;font-family:${ff}">${state.biz.name}</div>
      <div style="text-align:right">
        <div style="font-size:14px;font-weight:700;color:white;letter-spacing:0.15em;font-family:${ff}">INVOICE</div>
        <div style="font-size:${fs-1}px;color:rgba(255,255,255,0.8);font-family:${ff}">${state.inv.num}</div>
        ${state.show.status ? `<div style="margin-top:6px">${statusBadge(state.inv.status, ac)}</div>` : ''}
      </div>
    </div>
    <div style="padding:24px 36px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;border-bottom:1px solid #1e293b">
      <div>
        <div style="font-size:10px;color:${accent};letter-spacing:0.12em;margin-bottom:8px;font-weight:700;font-family:${ff}">BILLED TO</div>
        <div style="font-weight:700;font-size:${fs}px;color:white;font-family:${ff}">${state.cli.name}</div>
        <div style="color:#94a3b8;font-size:${fs-1}px;margin-top:3px;white-space:pre-line;font-family:${ff}">${state.cli.addr}</div>
        ${state.show.contacts ? `<div style="color:#94a3b8;font-size:${fs-1}px;margin-top:4px;font-family:${ff}">${state.cli.email}</div>` : ''}
      </div>
      <div>
        <div style="font-size:10px;color:${accent};letter-spacing:0.12em;margin-bottom:8px;font-weight:700;font-family:${ff}">FROM</div>
        <div style="font-weight:700;font-size:${fs}px;color:white;font-family:${ff}">${state.biz.name}</div>
        <div style="color:#94a3b8;font-size:${fs-1}px;margin-top:3px;white-space:pre-line;font-family:${ff}">${state.biz.addr}</div>
        ${state.show.contacts ? `<div style="color:#94a3b8;font-size:${fs-1}px;margin-top:4px;font-family:${ff}">${state.biz.email}</div>` : ''}
      </div>
      <div>
        <div style="font-size:10px;color:${accent};letter-spacing:0.12em;margin-bottom:8px;font-weight:700;font-family:${ff}">DETAILS</div>
        <table style="font-size:${fs-1}px;font-family:${ff}">
          <tr><td style="color:#64748b;padding-right:12px;padding-bottom:3px;font-family:${ff}">Issue</td><td style="color:#cbd5e1;font-family:${ff}">${fmtDate(state.inv.date)}</td></tr>
          <tr><td style="color:#64748b;padding-right:12px;padding-bottom:3px;font-family:${ff}">Due</td><td style="color:${accent};font-weight:700;font-family:${ff}">${fmtDate(state.inv.due)}</td></tr>
          <tr><td style="color:#64748b;padding-right:12px;font-family:${ff}">Terms</td><td style="color:#cbd5e1;font-family:${ff}">${state.pay.terms}</td></tr>
        </table>
      </div>
    </div>
    <div style="padding:0 36px">
      <table style="width:100%;border-collapse:collapse">
        <thead>
          <tr style="border-bottom:2px solid ${accent}">
            <th style="padding:14px 10px;text-align:left;font-size:11px;color:#64748b;letter-spacing:0.1em;font-weight:700;font-family:${ff}">DESCRIPTION</th>
            <th style="padding:14px 10px;text-align:center;font-size:11px;color:#64748b;letter-spacing:0.1em;font-weight:700;font-family:${ff}">QTY</th>
            <th style="padding:14px 10px;text-align:right;font-size:11px;color:#64748b;letter-spacing:0.1em;font-weight:700;font-family:${ff}">RATE</th>
            <th style="padding:14px 10px;text-align:right;font-size:11px;color:#64748b;letter-spacing:0.1em;font-weight:700;font-family:${ff}">AMOUNT</th>
          </tr>
        </thead>
        <tbody>
          ${state.items.map((item,i) => `<tr style="border-bottom:1px solid #1e293b;background:${state.show.altRows && i%2===0 ? '#0d1420' : 'transparent'}">
            <td style="padding:10px;color:#e2e8f0;font-family:${ff};font-size:${fs}px">${item.desc}</td>
            <td style="padding:10px;text-align:center;color:#94a3b8;font-family:${ff};font-size:${fs}px">${item.qty}</td>
            <td style="padding:10px;text-align:right;color:#94a3b8;font-family:${ff};font-size:${fs}px">${fmt(item.rate)}</td>
            <td style="padding:10px;text-align:right;color:white;font-weight:700;font-family:${ff};font-size:${fs}px">${fmt(item.qty*item.rate)}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div style="padding:16px 36px">
      <table style="width:340px;border-collapse:collapse;margin-left:auto">
        <tr><td style="padding:5px 10px;color:#64748b;font-family:${ff};font-size:${fs}px">Subtotal</td><td style="padding:5px 10px;text-align:right;color:#e2e8f0;font-family:${ff};font-size:${fs}px">${fmt(t.sub)}</td></tr>
        ${state.opts.discount ? `<tr><td style="padding:5px 10px;color:#64748b;font-family:${ff};font-size:${fs}px">${state.opts.discountLabel}</td><td style="padding:5px 10px;text-align:right;color:#f87171;font-family:${ff};font-size:${fs}px">−${fmt(t.disc)}</td></tr>` : ''}
        ${state.opts.tax ? `<tr><td style="padding:5px 10px;color:#64748b;font-family:${ff};font-size:${fs}px">${state.opts.taxLabel}</td><td style="padding:5px 10px;text-align:right;color:#e2e8f0;font-family:${ff};font-size:${fs}px">${fmt(t.tax)}</td></tr>` : ''}
        ${state.opts.shipping ? `<tr><td style="padding:5px 10px;color:#64748b;font-family:${ff};font-size:${fs}px">${state.opts.shippingLabel}</td><td style="padding:5px 10px;text-align:right;color:#e2e8f0;font-family:${ff};font-size:${fs}px">${fmt(t.ship)}</td></tr>` : ''}
        <tr style="background:${accent}"><td style="padding:12px 10px;color:white;font-weight:700;font-size:${fs+1}px;font-family:${ff}">TOTAL DUE</td><td style="padding:12px 10px;text-align:right;color:white;font-weight:700;font-size:${fs+1}px;font-family:${ff}">${fmt(t.total)}</td></tr>
      </table>
    </div>
    ${state.notes || state.show.bank ? `<div style="padding:20px 36px;border-top:1px solid #1e293b;display:grid;grid-template-columns:1fr 1fr;gap:20px">
      ${state.notes ? `<div><div style="font-size:10px;color:${accent};letter-spacing:0.12em;margin-bottom:8px;font-weight:700;font-family:${ff}">NOTES</div><div style="font-size:${fs-1}px;color:#94a3b8;line-height:1.6;font-family:${ff}">${state.notes}</div></div>` : '<div></div>'}
      ${state.show.bank ? `<div><div style="font-size:10px;color:${accent};letter-spacing:0.12em;margin-bottom:8px;font-weight:700;font-family:${ff}">PAYMENT</div><div style="font-size:${fs-1}px;color:#94a3b8;white-space:pre-line;font-family:${ff}">${state.pay.bank}</div></div>` : '<div></div>'}
    </div>` : ''}
    <div style="padding:12px 36px;text-align:center;font-size:${fs-2}px;color:#475569;border-top:1px solid #1e293b;font-family:${ff}">${state.footer}</div>
  </div>`;
}

function renderElegant(ac, ff, fs, t, sym) {
  const gold = ac === '#1a1a2e' ? '#8b6f47' : ac;
  return `<div style="font-family:${ff};font-size:${fs}px;color:#2c2018;background:#fafaf8;padding:48px 52px">
    <div style="border:1px solid ${gold};padding:36px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:28px">
        <div>
          ${state.show.logo ? `<div style="width:54px;height:54px;border:2px solid ${gold};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:700;color:${gold};margin-bottom:12px;font-family:${ff}">${state.biz.mono}</div>` : ''}
          <div style="font-size:20px;font-weight:500;color:${gold};letter-spacing:1px;font-family:${ff}">${state.biz.name.toUpperCase()}</div>
          ${state.show.tagline ? `<div style="color:#a09060;font-size:${fs-1}px;margin-top:4px;letter-spacing:0.05em;font-family:${ff}">${state.biz.tag}</div>` : ''}
        </div>
        <div style="text-align:right">
          <div style="font-size:10px;letter-spacing:0.3em;color:${gold};margin-bottom:6px;font-family:${ff}">INVOICE</div>
          <div style="font-size:${fs}px;color:#555;font-family:${ff}">${state.inv.num}</div>
          ${state.show.status ? `<div style="margin-top:8px">${statusBadge(state.inv.status, ac)}</div>` : ''}
        </div>
      </div>
      <div style="border-top:1px solid ${gold};border-bottom:1px solid ${gold};padding:16px 0;margin-bottom:24px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px">
        <div>
          <div style="font-size:9px;letter-spacing:0.2em;color:${gold};margin-bottom:8px;font-family:${ff}">BILLED TO</div>
          <div style="font-weight:600;font-family:${ff}">${state.cli.name}</div>
          <div style="color:#777;font-size:${fs-1}px;margin-top:3px;white-space:pre-line;font-family:${ff}">${state.cli.addr}</div>
          ${state.show.contacts ? `<div style="color:#777;font-size:${fs-1}px;margin-top:4px;font-family:${ff}">${state.cli.email}</div>` : ''}
        </div>
        <div>
          <div style="font-size:9px;letter-spacing:0.2em;color:${gold};margin-bottom:8px;font-family:${ff}">FROM</div>
          <div style="font-size:${fs-1}px;color:#555;white-space:pre-line;font-family:${ff}">${state.biz.addr}</div>
          ${state.show.contacts ? `<div style="color:#555;font-size:${fs-1}px;margin-top:4px;font-family:${ff}">${state.biz.email}</div>` : ''}
        </div>
        <div>
          <div style="font-size:9px;letter-spacing:0.2em;color:${gold};margin-bottom:8px;font-family:${ff}">DATES & TERMS</div>
          <div style="font-size:${fs-1}px;color:#555;font-family:${ff}">Issued: ${fmtDate(state.inv.date)}</div>
          <div style="font-size:${fs-1}px;color:${gold};font-weight:600;margin-top:4px;font-family:${ff}">Due: ${fmtDate(state.inv.due)}</div>
          <div style="font-size:${fs-1}px;color:#555;margin-top:4px;font-family:${ff}">${state.pay.terms}</div>
        </div>
      </div>
      <table style="width:100%;border-collapse:collapse">
        <thead>
          <tr>
            <th style="padding:10px 8px;text-align:left;font-size:9px;color:${gold};letter-spacing:0.2em;font-weight:500;font-family:${ff}">DESCRIPTION</th>
            <th style="padding:10px 8px;text-align:center;font-size:9px;color:${gold};letter-spacing:0.2em;font-weight:500;font-family:${ff}">QTY</th>
            <th style="padding:10px 8px;text-align:right;font-size:9px;color:${gold};letter-spacing:0.2em;font-weight:500;font-family:${ff}">RATE</th>
            <th style="padding:10px 8px;text-align:right;font-size:9px;color:${gold};letter-spacing:0.2em;font-weight:500;font-family:${ff}">AMOUNT</th>
          </tr>
        </thead>
        <tbody>${itemsRows(gold, '#f5f0e8', ff, fs)}</tbody>
      </table>
      <div style="margin-top:16px;border-top:1px solid ${gold};padding-top:12px">${totalsBlock(t, gold, ff, fs)}</div>
      ${state.notes || state.show.bank ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:24px;border-top:1px solid #e8dcc8;padding-top:20px">
        ${state.notes ? `<div><div style="font-size:9px;letter-spacing:0.2em;color:${gold};margin-bottom:8px;font-family:${ff}">NOTES</div><div style="font-size:${fs-1}px;color:#777;line-height:1.6;font-family:${ff}">${state.notes}</div></div>` : '<div></div>'}
        ${state.show.bank ? `<div><div style="font-size:9px;letter-spacing:0.2em;color:${gold};margin-bottom:8px;font-family:${ff}">PAYMENT INFORMATION</div><div style="font-size:${fs-1}px;color:#777;white-space:pre-line;font-family:${ff}">${state.pay.bank}</div></div>` : '<div></div>'}
      </div>` : ''}
      ${state.show.sig ? `<div style="display:flex;gap:40px;margin-top:32px"><div style="flex:1;border-top:1px solid ${gold};padding-top:6px;font-size:${fs-1}px;color:#aaa;font-family:${ff}">Authorized Signature</div><div style="flex:1;border-top:1px solid ${gold};padding-top:6px;font-size:${fs-1}px;color:#aaa;font-family:${ff}">Client Signature</div></div>` : ''}
      <div style="margin-top:20px;text-align:center;font-size:${fs-2}px;color:#bbb;font-family:${ff}">${state.footer}</div>
    </div>
  </div>`;
}

function renderStartup(ac, ff, fs, t, sym) {
  const grad1 = '#667eea'; const grad2 = '#764ba2';
  return `<div style="font-family:${ff};font-size:${fs}px;color:#1a1a2e;background:white">
    <div style="background:linear-gradient(135deg,${grad1},${grad2});padding:32px 40px;color:white">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div>
          ${state.show.logo ? `<div style="background:rgba(255,255,255,0.2);border-radius:12px;width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;margin-bottom:10px;font-family:${ff}">${state.biz.mono}</div>` : ''}
          <div style="font-size:22px;font-weight:800;font-family:${ff}">${state.biz.name}</div>
          ${state.show.tagline ? `<div style="opacity:0.75;font-size:${fs-1}px;margin-top:3px;font-family:${ff}">${state.biz.tag}</div>` : ''}
        </div>
        <div style="text-align:right">
          <div style="font-size:36px;font-weight:900;letter-spacing:-2px;font-family:${ff}">inv.</div>
          <div style="font-size:${fs-1}px;opacity:0.85;font-family:${ff}">${state.inv.num}</div>
          ${state.show.status ? `<div style="margin-top:6px">${statusBadge(state.inv.status, ac)}</div>` : ''}
        </div>
      </div>
    </div>
    <div style="padding:24px 40px 0;display:grid;grid-template-columns:1fr 1fr;gap:20px;border-bottom:1px solid #f0f0f5;padding-bottom:20px">
      <div style="background:#f8f6ff;border-radius:12px;padding:16px">
        <div style="font-size:10px;font-weight:700;color:${grad2};letter-spacing:0.1em;margin-bottom:8px;font-family:${ff}">BILLED TO</div>
        <div style="font-weight:700;font-size:${fs}px;font-family:${ff}">${state.cli.name}</div>
        <div style="color:#666;font-size:${fs-1}px;margin-top:2px;font-family:${ff}">${state.cli.contact}</div>
        <div style="color:#666;font-size:${fs-1}px;white-space:pre-line;margin-top:2px;font-family:${ff}">${state.cli.addr}</div>
        ${state.show.contacts ? `<div style="color:${grad1};font-size:${fs-1}px;margin-top:4px;font-family:${ff}">${state.cli.email}</div>` : ''}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div style="background:#f8f6ff;border-radius:12px;padding:14px">
          <div style="font-size:10px;font-weight:700;color:${grad2};letter-spacing:0.1em;margin-bottom:6px;font-family:${ff}">ISSUED</div>
          <div style="font-size:${fs-1}px;font-weight:600;font-family:${ff}">${fmtDate(state.inv.date)}</div>
        </div>
        <div style="background:#f8f6ff;border-radius:12px;padding:14px">
          <div style="font-size:10px;font-weight:700;color:${grad2};letter-spacing:0.1em;margin-bottom:6px;font-family:${ff}">DUE</div>
          <div style="font-size:${fs-1}px;font-weight:600;color:${grad2};font-family:${ff}">${fmtDate(state.inv.due)}</div>
        </div>
        <div style="background:#f8f6ff;border-radius:12px;padding:14px">
          <div style="font-size:10px;font-weight:700;color:${grad2};letter-spacing:0.1em;margin-bottom:6px;font-family:${ff}">TERMS</div>
          <div style="font-size:${fs-1}px;font-family:${ff}">${state.pay.terms}</div>
        </div>
        ${state.show.po ? `<div style="background:#f8f6ff;border-radius:12px;padding:14px">
          <div style="font-size:10px;font-weight:700;color:${grad2};letter-spacing:0.1em;margin-bottom:6px;font-family:${ff}">PO#</div>
          <div style="font-size:${fs-1}px;font-family:${ff}">${state.inv.po}</div>
        </div>` : ''}
      </div>
    </div>
    <div style="padding:0 40px">
      <table style="width:100%;border-collapse:collapse">
        <thead>
          <tr style="border-bottom:2px solid transparent;background:linear-gradient(white,white) padding-box,linear-gradient(135deg,${grad1},${grad2}) border-box;border-bottom:2px solid transparent">
            <th style="padding:14px 10px;text-align:left;font-size:11px;background:linear-gradient(135deg,${grad1},${grad2});-webkit-background-clip:text;-webkit-text-fill-color:transparent;letter-spacing:0.06em;font-family:${ff}">DESCRIPTION</th>
            <th style="padding:14px 10px;text-align:center;font-size:11px;background:linear-gradient(135deg,${grad1},${grad2});-webkit-background-clip:text;-webkit-text-fill-color:transparent;letter-spacing:0.06em;font-family:${ff}">QTY</th>
            <th style="padding:14px 10px;text-align:right;font-size:11px;background:linear-gradient(135deg,${grad1},${grad2});-webkit-background-clip:text;-webkit-text-fill-color:transparent;letter-spacing:0.06em;font-family:${ff}">RATE</th>
            <th style="padding:14px 10px;text-align:right;font-size:11px;background:linear-gradient(135deg,${grad1},${grad2});-webkit-background-clip:text;-webkit-text-fill-color:transparent;letter-spacing:0.06em;font-family:${ff}">AMOUNT</th>
          </tr>
        </thead>
        <tbody>${itemsRows(grad1, '#f8f6ff', ff, fs)}</tbody>
      </table>
    </div>
    <div style="padding:16px 40px">
      <table style="width:340px;border-collapse:collapse;margin-left:auto">
        <tr><td style="padding:5px 10px;color:#888;font-family:${ff};font-size:${fs}px">Subtotal</td><td style="padding:5px 10px;text-align:right;font-family:${ff};font-size:${fs}px">${fmt(t.sub)}</td></tr>
        ${state.opts.discount ? `<tr><td style="padding:5px 10px;color:#888;font-family:${ff};font-size:${fs}px">${state.opts.discountLabel}</td><td style="padding:5px 10px;text-align:right;color:#e53e3e;font-family:${ff};font-size:${fs}px">−${fmt(t.disc)}</td></tr>` : ''}
        ${state.opts.tax ? `<tr><td style="padding:5px 10px;color:#888;font-family:${ff};font-size:${fs}px">${state.opts.taxLabel}</td><td style="padding:5px 10px;text-align:right;font-family:${ff};font-size:${fs}px">${fmt(t.tax)}</td></tr>` : ''}
        ${state.opts.shipping ? `<tr><td style="padding:5px 10px;color:#888;font-family:${ff};font-size:${fs}px">${state.opts.shippingLabel}</td><td style="padding:5px 10px;text-align:right;font-family:${ff};font-size:${fs}px">${fmt(t.ship)}</td></tr>` : ''}
        <tr style="background:linear-gradient(135deg,${grad1},${grad2})"><td style="padding:12px 10px;color:white;font-weight:700;font-size:${fs+1}px;border-radius:6px 0 0 6px;font-family:${ff}">TOTAL DUE</td><td style="padding:12px 10px;text-align:right;color:white;font-weight:700;font-size:${fs+1}px;border-radius:0 6px 6px 0;font-family:${ff}">${fmt(t.total)}</td></tr>
      </table>
    </div>
    ${state.notes || state.show.bank ? `<div style="padding:20px 40px;background:#f8f6ff;display:grid;grid-template-columns:1fr 1fr;gap:20px;border-top:1px solid #ece8fc">
      ${state.notes ? `<div><div style="font-size:10px;font-weight:700;color:${grad2};letter-spacing:0.1em;margin-bottom:8px;font-family:${ff}">NOTES</div><div style="font-size:${fs-1}px;color:#666;line-height:1.6;font-family:${ff}">${state.notes}</div></div>` : '<div></div>'}
      ${state.show.bank ? `<div><div style="font-size:10px;font-weight:700;color:${grad2};letter-spacing:0.1em;margin-bottom:8px;font-family:${ff}">PAYMENT</div><div style="font-size:${fs-1}px;color:#666;white-space:pre-line;font-family:${ff}">${state.pay.bank}</div></div>` : '<div></div>'}
    </div>` : ''}
    <div style="padding:12px 40px;text-align:center;font-size:${fs-2}px;color:#aaa;font-family:${ff}">${state.footer}</div>
  </div>`;
}

function render() {
  document.getElementById('discount-field').style.display = state.opts.discount ? 'block' : 'none';
  document.getElementById('tax-field').style.display = state.opts.tax ? 'block' : 'none';
  document.getElementById('shipping-field').style.display = state.opts.shipping ? 'block' : 'none';
  renderItems();
  renderTemplate();
}

function renderItems() {
  const tbody = document.getElementById('items-tbody');
  tbody.innerHTML = state.items.map((item, i) => `
    <tr>
      <td><input value="${item.desc}" oninput="state.items[${i}].desc=this.value;render()" style="width:100%"/></td>
      <td><input type="number" value="${item.qty}" min="0" oninput="state.items[${i}].qty=+this.value;render()" style="width:100%"/></td>
      <td><input type="number" value="${item.rate}" min="0" oninput="state.items[${i}].rate=+this.value;render()" style="width:100%"/></td>
      <td style="font-size:12px;color:var(--color-text-secondary);text-align:right;padding-right:4px">${(item.qty*item.rate).toFixed(2)}</td>
      <td><button class="item-del" onclick="removeItem(${i})">✕</button></td>
    </tr>
  `).join('');
}

function addItem() {
  state.items.push({desc:'New Item', qty:1, rate:0});
  render();
}

function removeItem(i) {
  state.items.splice(i,1);
  render();
}

function toggleSection(head) {
  const body = head.nextElementSibling;
  const ch = head.querySelector('.chevron');
  const collapsed = body.classList.toggle('collapsed');
  if (ch) ch.classList.toggle('open', !collapsed);
}

function setTemplate(t, el) {
  state.template = t;
  document.querySelectorAll('.template-card').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  render();
}

function setFont(f, btn) {
  state.font = f;
  document.querySelectorAll('.font-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  render();
}

function initColors() {
  const container = document.getElementById('color-swatches');
  COLORS.forEach(c => {
    const sw = document.createElement('div');
    sw.className = 'color-swatch' + (c.val === state.accentColor ? ' active' : '');
    sw.style.background = c.val;
    sw.title = c.name;
    sw.onclick = () => {
      state.accentColor = c.val;
      document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      render();
    };
    container.appendChild(sw);
  });
}

function downloadPDF() {
  const inv = document.getElementById('invoice-canvas');
  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Invoice ${state.inv.num}</title><style>@media print{body{margin:0}}body{margin:0;padding:0}</style></head><body>${inv.outerHTML}<script>window.onload=function(){window.print();}<\/script></body></html>`);
  win.document.close();
}

function printInvoice() {
  const inv = document.getElementById('invoice-canvas');
  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Invoice</title><style>@media print{body{margin:0}}body{margin:0}</style></head><body>${inv.outerHTML}<script>window.onload=function(){window.print();}<\/script></body></html>`);
  win.document.close();
}

function copyHTML() {
  const inv = document.getElementById('invoice-canvas');
  navigator.clipboard.writeText(inv.outerHTML).then(() => {
    const btn = document.querySelector('.btn-secondary');
    const orig = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => btn.textContent = orig, 1500);
  });
}

const today = new Date();
const due = new Date(today); due.setDate(due.getDate() + 30);
state.inv.date = today.toISOString().split('T')[0];
state.inv.due = due.toISOString().split('T')[0];
document.getElementById('inv-date').value = state.inv.date;
document.getElementById('inv-due').value = state.inv.due;

initColors();
render();