<?php
$page_title = "About PDF Official - Free, Secure & Fast Online PDF Tools";
$page_description = "Learn about PDF Official, a fast and secure online PDF tools platform for converting, compressing, merging, splitting, editing, signing, and protecting PDF files.";
$canonical_url = "https://www.pdfofficial.com/about-us";
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?php echo htmlspecialchars($page_title); ?></title>
  <meta name="description" content="<?php echo htmlspecialchars($page_description); ?>">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="<?php echo htmlspecialchars($canonical_url); ?>">

  <meta property="og:type" content="website">
  <meta property="og:title" content="<?php echo htmlspecialchars($page_title); ?>">
  <meta property="og:description" content="<?php echo htmlspecialchars($page_description); ?>">
  <meta property="og:url" content="<?php echo htmlspecialchars($canonical_url); ?>">
  <meta property="og:site_name" content="PDF Official">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="<?php echo htmlspecialchars($page_title); ?>">
  <meta name="twitter:description" content="<?php echo htmlspecialchars($page_description); ?>">

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "PDF Official",
    "url": "https://www.pdfofficial.com/",
    "description": "PDF Official provides fast, secure and easy-to-use online PDF tools for converting, compressing, merging, splitting, editing, signing and protecting PDF files.",
    "sameAs": []
  }
  </script>

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "About PDF Official",
    "url": "https://www.pdfofficial.com/about-us",
    "description": "Learn about PDF Official, a free online PDF tools platform built to simplify document management.",
    "isPartOf": {
      "@type": "WebSite",
      "name": "PDF Official",
      "url": "https://www.pdfofficial.com/"
    }
  }
  </script>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">

  <style>
    :root {
      --primary: #ef4444;
      --primary-dark: #b91c1c;
      --primary-light: #fca5a5;
      --accent: #f43f5e;
      --accent-2: #fb7185;
      --text: #0f172a;
      --muted: #4b5563;
      --light: #f8fafc;
      --border: #e5e7eb;
      --white: #ffffff;

      --radius-sm: 12px;
      --radius-md: 18px;
      --radius-lg: 24px;
      --radius-xl: 32px;

      --shadow-xs: 0 1px 2px rgba(15, 23, 42, 0.04);
      --shadow-sm: 0 4px 12px rgba(15, 23, 42, 0.05);
      --shadow-md: 0 12px 30px rgba(15, 23, 42, 0.06);
      --shadow-lg: 0 20px 50px rgba(15, 23, 42, 0.10);
      --shadow-glow: 0 0 0 1px rgba(239, 68, 68, 0.05), 0 20px 50px -10px rgba(239, 68, 68, 0.25);

      --ease: cubic-bezier(0.16, 1, 0.3, 1);
      --ease-soft: cubic-bezier(0.22, 1, 0.36, 1);
    }

    * { box-sizing: border-box; }

    html { scroll-behavior: smooth; }

    body {
      margin: 0;
      font-family: 'Inter', Arial, Helvetica, sans-serif;
      color: var(--text);
      background: var(--white);
      line-height: 1.7;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      overflow-x: hidden;
    }

    /* ===== Reveal-on-scroll ===== */
    .reveal {
      opacity: 0;
      transform: translateY(28px);
      transition: opacity .8s var(--ease-soft), transform .8s var(--ease-soft);
      will-change: opacity, transform;
    }
    .reveal.is-visible {
      opacity: 1;
      transform: translateY(0);
    }
    .reveal-stagger > * {
      opacity: 0;
      transform: translateY(24px);
      transition: opacity .7s var(--ease-soft), transform .7s var(--ease-soft);
    }
    .reveal-stagger.is-visible > * {
      opacity: 1;
      transform: translateY(0);
    }
    .reveal-stagger.is-visible > *:nth-child(1) { transition-delay: .02s; }
    .reveal-stagger.is-visible > *:nth-child(2) { transition-delay: .10s; }
    .reveal-stagger.is-visible > *:nth-child(3) { transition-delay: .18s; }
    .reveal-stagger.is-visible > *:nth-child(4) { transition-delay: .26s; }
    .reveal-stagger.is-visible > *:nth-child(5) { transition-delay: .34s; }
    .reveal-stagger.is-visible > *:nth-child(6) { transition-delay: .42s; }
    .reveal-stagger.is-visible > *:nth-child(7) { transition-delay: .50s; }
    .reveal-stagger.is-visible > *:nth-child(8) { transition-delay: .58s; }
    .reveal-stagger.is-visible > *:nth-child(9) { transition-delay: .66s; }
    .reveal-stagger.is-visible > *:nth-child(10) { transition-delay: .74s; }
    .reveal-stagger.is-visible > *:nth-child(11) { transition-delay: .82s; }
    .reveal-stagger.is-visible > *:nth-child(12) { transition-delay: .90s; }

    @media (prefers-reduced-motion: reduce) {
      .reveal, .reveal-stagger > * { opacity: 1; transform: none; transition: none; }
      html { scroll-behavior: auto; }
    }

    /* ===== HERO ===== */
    .about-hero {
      position: relative;
      background: linear-gradient(160deg, #fef2f2 0%, #fff1f2 45%, #ffffff 100%);
      padding: 110px 20px 90px;
      border-bottom: 1px solid var(--border);
      overflow: hidden;
      isolation: isolate;
    }
    .about-hero::before,
    .about-hero::after {
      content: "";
      position: absolute;
      border-radius: 50%;
      filter: blur(60px);
      opacity: .55;
      z-index: -1;
      animation: float-blob 16s ease-in-out infinite;
    }
    .about-hero::before {
      width: 460px;
      height: 460px;
      top: -180px;
      right: -120px;
      background: radial-gradient(circle at 30% 30%, var(--primary-light), transparent 70%);
    }
    .about-hero::after {
      width: 380px;
      height: 380px;
      bottom: -160px;
      left: -100px;
      background: radial-gradient(circle at 60% 40%, var(--accent), transparent 70%);
      animation-delay: -8s;
    }
    @keyframes float-blob {
      0%, 100% { transform: translate(0, 0) scale(1); }
      50% { transform: translate(30px, -25px) scale(1.08); }
    }

    .hero-grid {
      position: absolute;
      inset: 0;
      z-index: -1;
      background-image:
        linear-gradient(to right, rgba(239, 68, 68, 0.05) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(239, 68, 68, 0.05) 1px, transparent 1px);
      background-size: 56px 56px;
      mask-image: radial-gradient(ellipse 70% 60% at 50% 0%, #000 10%, transparent 75%);
      -webkit-mask-image: radial-gradient(ellipse 70% 60% at 50% 0%, #000 10%, transparent 75%);
    }

    .container {
      max-width: 1120px;
      margin: 0 auto;
      padding: 0 20px;
      position: relative;
      z-index: 1;
    }

    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--primary-dark);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .08em;
      font-size: 13px;
      margin-bottom: 18px;
      padding: 8px 16px;
      background: rgba(239, 68, 68, 0.08);
      border: 1px solid rgba(239, 68, 68, 0.16);
      border-radius: 999px;
      backdrop-filter: blur(6px);
    }
    .eyebrow::before {
      content: "";
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--primary);
      box-shadow: 0 0 0 0 rgba(239, 68, 68, .6);
      animation: pulse-dot 2.4s infinite;
    }
    @keyframes pulse-dot {
      0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, .55); }
      70% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
      100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
    }

    h1, h2, h3 {
      line-height: 1.22;
      margin: 0 0 18px;
      font-family: 'Plus Jakarta Sans', 'Inter', Arial, sans-serif;
      letter-spacing: -0.02em;
    }
    h1 {
      font-size: clamp(36px, 5vw, 60px);
      max-width: 850px;
      font-weight: 800;
      background: linear-gradient(115deg, var(--text) 35%, var(--primary-dark) 65%, var(--accent) 100%);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      color: var(--text);
    }
    h2 {
      font-size: clamp(28px, 3vw, 42px);
      margin-top: 10px;
      font-weight: 800;
      color: var(--text);
    }
    h3 {
      font-size: 22px;
      font-weight: 700;
    }
    p { margin: 0 0 18px; color: var(--muted); font-size: 17px; }
    .lead {
      font-size: 20px;
      max-width: 820px;
      color: #374151;
    }

    .section { padding: 80px 0; position: relative; }
    .section-light {
      background: var(--light);
      position: relative;
    }
    .section-light::before {
      content: "";
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 1px;
      background: linear-gradient(to right, transparent, var(--border) 20%, var(--border) 80%, transparent);
    }

    .section-head {
      max-width: 760px;
      margin: 0 auto 8px;
      text-align: left;
    }

    /* ===== GRID / CARDS ===== */
    .grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 26px;
      margin-top: 40px;
    }
    .grid-2 { grid-template-columns: repeat(2, 1fr); }

    .card {
      position: relative;
      background: var(--white);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 32px 28px;
      box-shadow: var(--shadow-md);
      transition: transform .45s var(--ease), box-shadow .45s var(--ease), border-color .45s var(--ease);
      transform-style: preserve-3d;
      will-change: transform;
      overflow: hidden;
      isolation: isolate;
    }
    .card::before {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(239, 68, 68, 0.06), rgba(244, 63, 94, 0.04) 60%, transparent);
      opacity: 0;
      transition: opacity .45s var(--ease);
      z-index: -1;
    }
    .card::after {
      content: "";
      position: absolute;
      top: -40%;
      left: -40%;
      width: 60%;
      height: 60%;
      background: radial-gradient(circle, rgba(255,255,255,0.55), transparent 65%);
      transform: rotate(25deg);
      opacity: 0;
      transition: opacity .5s ease;
      pointer-events: none;
    }
    .card:hover {
      transform: translateY(-8px) rotateX(2deg) rotateY(-2deg);
      box-shadow: var(--shadow-glow);
      border-color: rgba(239, 68, 68, 0.18);
    }
    .card:hover::before { opacity: 1; }
    .card:hover::after { opacity: 1; }

    .card-icon {
      width: 52px;
      height: 52px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 18px;
      background: linear-gradient(135deg, var(--primary), var(--accent));
      box-shadow: 0 8px 20px -6px rgba(239, 68, 68, 0.55);
      flex-shrink: 0;
      transition: transform .4s var(--ease), box-shadow .4s var(--ease);
    }
    .card:hover .card-icon {
      transform: translateY(-3px) scale(1.06) rotate(-4deg);
      box-shadow: 0 12px 26px -6px rgba(239, 68, 68, 0.6);
    }
    .card-icon svg {
      width: 24px;
      height: 24px;
      stroke: #fff;
      fill: none;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .card h3 { margin-bottom: 10px; }
    .card p { font-size: 16px; margin-bottom: 0; }

    /* ===== TOOL LIST ===== */
    .tool-list {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-top: 32px;
      padding: 0;
      list-style: none;
    }
    .tool-list li {
      position: relative;
      background: var(--white);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 0;
      font-weight: 600;
      box-shadow: var(--shadow-xs);
      transition: transform .35s var(--ease), box-shadow .35s var(--ease), border-color .35s var(--ease);
      overflow: hidden;
    }
    .tool-list li:hover {
      transform: translateY(-5px) scale(1.015);
      box-shadow: var(--shadow-md);
      border-color: rgba(239, 68, 68, 0.25);
    }
    .tool-list a {
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--text);
      text-decoration: none;
      padding: 16px 18px;
      position: relative;
      transition: color .3s ease;
    }
    .tool-list a::before {
      content: "";
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), var(--accent-2));
      flex-shrink: 0;
      transition: transform .35s var(--ease), box-shadow .35s var(--ease);
    }
    .tool-list a::after {
      content: "→";
      margin-left: auto;
      opacity: 0;
      transform: translateX(-6px);
      transition: opacity .3s ease, transform .3s ease;
      color: var(--primary);
      font-weight: 700;
    }
    .tool-list a:hover { color: var(--primary); }
    .tool-list a:hover::before {
      transform: scale(1.35);
      box-shadow: 0 0 0 6px rgba(239, 68, 68, 0.12);
    }
    .tool-list a:hover::after {
      opacity: 1;
      transform: translateX(0);
    }

    /* ===== CTA ===== */
    .cta {
      position: relative;
      background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 55%, var(--accent) 130%);
      color: var(--white);
      border-radius: var(--radius-xl);
      padding: 64px 46px;
      text-align: center;
      overflow: hidden;
      isolation: isolate;
      box-shadow: 0 30px 70px -25px rgba(239, 68, 68, 0.55);
    }
    .cta::before {
      content: "";
      position: absolute;
      inset: 0;
      background-image:
        radial-gradient(circle at 18% 20%, rgba(255,255,255,0.18), transparent 38%),
        radial-gradient(circle at 85% 80%, rgba(255,255,255,0.12), transparent 42%);
      z-index: -1;
    }
    .cta::after {
      content: "";
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px);
      background-size: 44px 44px;
      z-index: -1;
      opacity: .5;
    }
    .cta h2, .cta p { color: var(--white); }
    .cta h2 {
      background: none;
      -webkit-text-fill-color: var(--white);
    }
    .cta p { color: rgba(255,255,255,0.88); max-width: 560px; margin-left: auto; margin-right: auto; }

    .button {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      margin-top: 16px;
      padding: 16px 32px;
      border-radius: 999px;
      background: var(--white);
      color: var(--primary-dark);
      text-decoration: none;
      font-weight: 700;
      font-size: 16px;
      box-shadow: 0 12px 30px -10px rgba(0,0,0,0.35);
      transition: transform .35s var(--ease), box-shadow .35s var(--ease), background .35s var(--ease);
      position: relative;
      overflow: hidden;
    }
    .button::before {
      content: "";
      position: absolute;
      top: 0; left: -120%;
      width: 60%;
      height: 100%;
      background: linear-gradient(120deg, transparent, rgba(37,99,235,0.18), transparent);
      transform: skewX(-20deg);
      transition: left .65s var(--ease);
    }
    .button:hover {
      transform: translateY(-3px);
      box-shadow: 0 18px 40px -10px rgba(0,0,0,0.4);
      background: #fef2f2;
    }
    .button:hover::before { left: 130%; }
    .button svg {
      width: 18px; height: 18px;
      transition: transform .35s var(--ease);
    }
    .button:hover svg { transform: translateX(4px); }

    /* ===== FAQ ===== */
    .faq-item {
      border-bottom: 1px solid var(--border);
      padding: 26px 0;
      transition: padding-left .35s var(--ease), background .35s var(--ease);
      border-radius: var(--radius-sm);
    }
    .faq-item:last-child { border-bottom: none; }
    .faq-item h3 {
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .faq-item h3::before {
      content: "";
      width: 6px;
      height: 22px;
      border-radius: 4px;
      background: linear-gradient(180deg, var(--primary), var(--accent));
      flex-shrink: 0;
      transform: scaleY(0.4);
      transition: transform .4s var(--ease);
    }
    .faq-item:hover {
      padding-left: 14px;
      background: linear-gradient(90deg, rgba(37,99,235,0.035), transparent);
    }
    .faq-item:hover h3::before { transform: scaleY(1); }

    /* ===== GLASS PANEL for "Who We Are" intro ===== */
    .intro-panel {
      position: relative;
      background: rgba(255, 255, 255, 0.65);
      border: 1px solid rgba(255, 255, 255, 0.6);
      border-radius: var(--radius-lg);
      padding: 36px 38px;
      backdrop-filter: blur(14px) saturate(160%);
      -webkit-backdrop-filter: blur(14px) saturate(160%);
      box-shadow: var(--shadow-md);
      margin-top: 30px;
    }
    .intro-panel p:last-child { margin-bottom: 0; }

    @media (max-width: 900px) {
      .grid, .grid-2, .tool-list { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 600px) {
      .about-hero { padding: 70px 16px 56px; }
      .section { padding: 56px 0; }
      .grid, .grid-2, .tool-list { grid-template-columns: 1fr; }
      .cta { padding: 40px 24px; }
      .intro-panel { padding: 26px 24px; }
    }
  </style>
</head>
<body>

  <header class="about-hero">
    <div class="hero-grid"></div>
    <div class="container">
      <span class="eyebrow">About PDF Official</span>
      <h1 class="reveal">Simple, secure and fast online PDF tools for everyday document work.</h1>
      <p class="lead reveal">PDF Official helps users convert, compress, merge, split, edit, sign and protect PDF files directly in the browser. Our goal is to make digital document management easier for students, professionals, businesses and everyday users.</p>
    </div>
  </header>

  <main>
    <section class="section">
      <div class="container">
        <h2 class="reveal">Who We Are</h2>
        <div class="intro-panel reveal">
          <p>PDF Official is an online document tools platform built for people who need quick and reliable PDF solutions without installing complex software. From converting files to reducing file size, organizing pages or adding signatures, our tools are designed to help you finish document tasks with less friction.</p>
          <p>We understand that PDF files are part of daily work across education, business, legal, finance, healthcare, freelancing and remote collaboration. That is why PDF Official focuses on speed, usability and accessibility across devices.</p>
        </div>
      </div>
    </section>

    <section class="section section-light">
      <div class="container">
        <h2 class="reveal">Our Mission</h2>
        <p class="reveal">Our mission is to make PDF management simple, accessible and secure for everyone. Whether you need a free PDF converter, an online PDF editor, a PDF compressor or a tool to merge PDF files, PDF Official is designed to help you get the job done quickly.</p>
        <div class="grid reveal-stagger">
          <div class="card">
            <div class="card-icon">
              <svg viewBox="0 0 24 24"><path d="M12 2v6m0 0 4-4m-4 4L8 4M5 13a7 7 0 1 0 14 0 7 7 0 1 0-14 0Z"/><path d="M9 13l1.8 1.8L15 11"/></svg>
            </div>
            <h3>Easy to Use</h3>
            <p>Clean tools, simple steps and a browser-based experience that works for beginners and professionals.</p>
          </div>
          <div class="card">
            <div class="card-icon">
              <svg viewBox="0 0 24 24"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/></svg>
            </div>
            <h3>Built for Speed</h3>
            <p>Our PDF tools are designed to process common document tasks quickly and efficiently.</p>
          </div>
          <div class="card">
            <div class="card-icon">
              <svg viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5l-8-3Z"/><path d="m9 12 2 2 4-4"/></svg>
            </div>
            <h3>Privacy Focused</h3>
            <p>We aim to handle document processing responsibly with a strong focus on user trust and file safety.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <h2 class="reveal">What You Can Do With PDF Official</h2>
        <p class="reveal">PDF Official offers a growing collection of free online PDF tools for common document workflows. Use the links below to connect this About page with your most important SEO landing pages.</p>
        <ul class="tool-list reveal-stagger">
          <li><a href="/tools/compress-pdf">Compress PDF</a></li>
          <li><a href="/tools/merge-pdf">Merge PDF</a></li>
          <li><a href="/tools/split-pdf">Split PDF</a></li>
          <li><a href="/tools/pdf-to-word">PDF to Word</a></li>
          <li><a href="/tools/pdf-to-jpg">PDF to JPG</a></li>
          <li><a href="/tools/jpg-to-pdf">JPG to PDF</a></li>
          <li><a href="/tools/edit-pdf">Edit PDF</a></li>
          <li><a href="/tools/sign-pdf">Sign PDF</a></li>
          <li><a href="/tools/protect-pdf">Protect PDF</a></li>
          <li><a href="/tools/unlock-pdf">Unlock PDF</a></li>
          <li><a href="/tools/rotate-pdf">Rotate PDF</a></li>
          <li><a href="/tools/organize-pdf">Organize PDF</a></li>
        </ul>
      </div>
    </section>

    <section class="section section-light">
      <div class="container">
        <h2 class="reveal">Why Users Choose PDF Official</h2>
        <div class="grid grid-2 reveal-stagger">
          <div class="card">
            <div class="card-icon">
              <svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg>
            </div>
            <h3>No Complicated Setup</h3>
            <p>Use PDF Official directly from your browser. You do not need to install heavy desktop software for everyday PDF tasks.</p>
          </div>
          <div class="card">
            <div class="card-icon">
              <svg viewBox="0 0 24 24"><rect x="4" y="2" width="10" height="20" rx="2"/><path d="M18 8h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2"/></svg>
            </div>
            <h3>Works Across Devices</h3>
            <p>Our tools are designed to work on desktops, laptops, tablets and mobile devices, making document management more flexible.</p>
          </div>
          <div class="card">
            <div class="card-icon">
              <svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <h3>Useful for Many Workflows</h3>
            <p>Students, teachers, business teams, freelancers, legal professionals and remote workers can all use PDF Official to simplify document tasks.</p>
          </div>
          <div class="card">
            <div class="card-icon">
              <svg viewBox="0 0 24 24"><path d="M12 20V10M18 20V4M6 20v-4"/></svg>
            </div>
            <h3>Growing Tool Library</h3>
            <p>We continue improving and expanding our PDF tools to support more formats, workflows and user needs.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <h2 class="reveal">Our Commitment to Security and Trust</h2>
        <p class="reveal">We know that documents can contain personal, academic, legal or business information. PDF Official is built with user trust in mind, and we aim to provide clear, reliable and secure online PDF tools.</p>
        <p class="reveal">For the best user experience and stronger SEO trust signals, we recommend keeping your Privacy Policy, Terms of Service and file handling information clearly updated and easy to access from every page.</p>
      </div>
    </section>

    <section class="section section-light">
      <div class="container">
        <h2 class="reveal">Frequently Asked Questions</h2>
        <div class="reveal-stagger">
          <div class="faq-item">
            <h3>What is PDF Official?</h3>
            <p>PDF Official is an online platform that provides PDF tools for converting, compressing, merging, splitting, editing, signing, protecting and organizing PDF files.</p>
          </div>
          <div class="faq-item">
            <h3>Do I need to install software?</h3>
            <p>No. PDF Official works in your browser, so you can use many PDF tools without installing desktop software.</p>
          </div>
          <div class="faq-item">
            <h3>Who can use PDF Official?</h3>
            <p>PDF Official is designed for students, professionals, businesses, freelancers and anyone who works with digital documents.</p>
          </div>
          <div class="faq-item">
            <h3>What are the most popular PDF tools?</h3>
            <p>Popular tools include Compress PDF, Merge PDF, Split PDF, PDF to Word, JPG to PDF, PDF to JPG, Edit PDF, Sign PDF and Protect PDF.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="cta reveal">
          <h2>Start using PDF Official today</h2>
          <p>Explore fast, simple and secure online PDF tools built for everyday document tasks.</p>
          <a class="button" href="/">
            Explore PDF Tools
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </a>
        </div>
      </div>
    </section>
  </main>

  <script>
    (function () {
      var els = document.querySelectorAll('.reveal, .reveal-stagger');
      if (!('IntersectionObserver' in window)) {
        els.forEach(function (el) { el.classList.add('is-visible'); });
        return;
      }
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      els.forEach(function (el) { observer.observe(el); });
    })();
  </script>

</body>
</html>
