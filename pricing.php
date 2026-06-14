<?php
// PdfOfficial - Prices Page
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Pricing – PDFOFFICIAL</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet"/>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --red:    #e63946;
      --dark:   #0d0d0d;
      --card:   #161616;
      --border: #2a2a2a;
      --muted:  #888;
      --light:  #f1f1f1;
    }

    body {
      background: var(--dark);
      color: var(--light);
      font-family: 'DM Sans', sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    /* ── HEADER ── */
    header {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 32px 40px 28px;
      border-bottom: 1px solid var(--border);
      position: relative;
    }

    .logo-wrap {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    /* Replace src with your logo path, e.g. src="logo.png" */
    .logo-wrap img {
      height: 52px;
      width: auto;
      object-fit: contain;
      /* Remove the border below once you add a real image */
      border: 2px dashed var(--border);
      border-radius: 8px;
      padding: 4px 10px;
      background: #1c1c1c;
    }

    .logo-wrap .site-name {
      font-family: 'Playfair Display', serif;
      font-size: 1.9rem;
      font-weight: 900;
      letter-spacing: -0.5px;
      color: #fff;
    }

    .logo-wrap .site-name span {
      color: var(--red);
    }

    /* ── MAIN ── */
    main {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 70px 24px 60px;
    }

    .badge {
      display: inline-block;
      background: rgba(230,57,70,0.15);
      color: var(--red);
      border: 1px solid rgba(230,57,70,0.35);
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 2px;
      text-transform: uppercase;
      padding: 6px 18px;
      border-radius: 100px;
      margin-bottom: 28px;
    }

    h1 {
      font-family: 'Playfair Display', serif;
      font-size: clamp(2.4rem, 6vw, 4rem);
      font-weight: 900;
      text-align: center;
      line-height: 1.1;
      margin-bottom: 48px;
      max-width: 680px;
    }

    h1 em {
      font-style: normal;
      color: var(--red);
    }

    /* ── CARD ── */
    .price-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 52px 56px;
      max-width: 620px;
      width: 100%;
      position: relative;
      overflow: hidden;
    }

    .price-card::before {
      content: '';
      position: absolute;
      top: -60px; right: -60px;
      width: 200px; height: 200px;
      background: radial-gradient(circle, rgba(230,57,70,0.18) 0%, transparent 70%);
      pointer-events: none;
    }

    .price-card p {
      font-size: 1.08rem;
      line-height: 1.85;
      color: #ccc;
      margin-bottom: 20px;
    }

    .price-card p:last-child { margin-bottom: 0; }

    .price-card a.register-link {
      color: var(--red);
      font-weight: 600;
      text-decoration: none;
      border-bottom: 1px solid rgba(230,57,70,0.4);
      transition: border-color 0.2s, color 0.2s;
    }

    .price-card a.register-link:hover {
      color: #ff6b75;
      border-color: #ff6b75;
    }

    .divider {
      width: 48px;
      height: 3px;
      background: var(--red);
      border-radius: 2px;
      margin: 28px 0;
    }

    .team-sig {
      font-weight: 600;
      color: #fff;
      font-size: 1rem;
    }

    /* ── FOOTER / SOCIAL ── */
    footer {
      border-top: 1px solid var(--border);
      padding: 32px 40px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
    }

    .social-label {
      font-size: 0.78rem;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: var(--muted);
      font-weight: 600;
    }

    .social-icons {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
      justify-content: center;
    }

    /* Each social link: replace href="#" with your real URL */
    .social-icons a {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 46px;
      height: 46px;
      border-radius: 12px;
      background: var(--card);
      border: 1px solid var(--border);
      color: var(--muted);
      text-decoration: none;
      transition: background 0.2s, color 0.2s, border-color 0.2s, transform 0.2s;
    }

    .social-icons a:hover {
      background: var(--red);
      color: #fff;
      border-color: var(--red);
      transform: translateY(-3px);
    }

    .social-icons svg {
      width: 20px;
      height: 20px;
      fill: currentColor;
    }

    .copyright {
      font-size: 0.8rem;
      color: var(--muted);
    }
  </style>
</head>
<body>

<!-- ══════════════════ HEADER ══════════════════ -->
<header>
  <div class="logo-wrap">
    <!--
      LOGO: Replace the src below with your logo image path.
      Example: src="images/logo.png"
    -->
    <img src="images/logo.png" alt="PdfOfficial Logo" />
    <div class="site-name">PDF<span>Official</span></div>
  </div>
</header>

<!-- ══════════════════ MAIN ══════════════════ -->
<main>
  <span class="badge">Pricing</span>

  <h1>Simple &amp; <em>Honest</em> Pricing</h1>

  <div class="price-card">
    <p>
      All Tools Are Free — but to use some Advanced Tools you just need to
      <a class="register-link" href="https://www.pdfofficial.com/user/register.php" target="_blank" rel="noopener">Register</a>.
    </p>

    <p>
      On our website we will upgrade your accounts <strong style="color:#fff;">Free of Cost</strong>
      so you can use all tools.
      You Can Contact us On Our Email Also
      Email: info@pdfofficial.com
    </p>

    <div class="divider"></div>

    <p class="team-sig">Thank you,<br/>Team PdfOfficial</p>
  </div>
</main>

<!-- ══════════════════ FOOTER / SOCIAL ══════════════════ -->
<footer>
  <span class="social-label">Follow Us</span>

  <div class="social-icons">

    <!-- Facebook — replace href="#" with your Facebook URL -->
    <a href="https://www.facebook.com/share/1B4it1aNtY/" target="_blank" rel="noopener" title="Facebook">
      <svg viewBox="0 0 24 24"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987H7.898V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"/></svg>
    </a>

    <!-- Instagram — replace href="#" with your Instagram URL -->
    <a href="#" target="_blank" rel="noopener" title="Instagram">
      <svg viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
    </a>

    <!-- Twitter / X — replace href="#" with your Twitter URL -->
    <a href="https://x.com/PdfOfficial_com" target="_blank" rel="noopener" title="Twitter / X">
      <svg viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
    </a>

    <!-- YouTube — replace href="#" with your YouTube URL -->
    <a href="#" target="_blank" rel="noopener" title="YouTube">
      <svg viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
    </a>

    <!-- WhatsApp — replace href="#" with your WhatsApp link -->
    <a href="#" target="_blank" rel="noopener" title="WhatsApp">
      <svg viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
    </a>

    <!-- Telegram — replace href="#" with your Telegram link -->
    <a href="#" target="_blank" rel="noopener" title="Telegram">
      <svg viewBox="0 0 24 24"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
    </a>

  </div>

  <p class="copyright">&copy; <?php echo date('Y'); ?> PdfOfficial. All rights reserved.</p>
</footer>

</body>
</html>
