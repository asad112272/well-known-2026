<?php
require_once 'includes/config.php';
require_once 'includes/db.php';
require_once 'includes/functions.php';

$page_title = getSetting('site_title', 'PDF Tools Suite');
$tools = getTools();
$popular_tools = getPopularTools(6);
$blog_posts = getBlogPosts(3);
$faqs = getFaqs();
include 'includes/header.php';  // ← This includes the header
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes">
    <title>Contact Us - PDF Official | Get Support & Inquiries</title>
    <meta name="description" content="Get in touch with PDF Official team. We're here to help with any questions about our PDF tools, pricing, support, or partnership opportunities.">
    <!-- Font Awesome 6 (free) -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css">
    <!-- Google Fonts: Inter + Fallback -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;14..32,400;14..32,500;14..32,600;14..32,700;14..32,800&display=swap" rel="stylesheet">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: linear-gradient(145deg, #faf5ff 0%, #f3e8ff 100%);
            color: #1f2937;
            scroll-behavior: smooth;
            line-height: 1.5;
        }

        /* ===== CONTACT PAGE UNIQUE WRAPPER (no global conflicts) ===== */
        .pdf-contact-wrapper {
            max-width: 1280px;
            margin: 0 auto;
            padding: 2rem 1.5rem 4rem;
        }

        /* header section */
        .pdf-contact-header {
            text-align: center;
            margin-bottom: 3rem;
        }
        .pdf-contact-badge {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: rgba(124, 58, 237, 0.12);
            backdrop-filter: blur(2px);
            padding: 0.3rem 1.2rem;
            border-radius: 60px;
            font-size: 0.8rem;
            font-weight: 600;
            color: #7c3aed;
            border: 1px solid rgba(124, 58, 237, 0.25);
            margin-bottom: 1.2rem;
        }
        .pdf-contact-header h1 {
            font-size: clamp(2.2rem, 5vw, 3.2rem);
            font-weight: 800;
            background: linear-gradient(135deg, #5b21b6, #c026d3);
            background-clip: text;
            -webkit-background-clip: text;
            color: transparent;
            margin-bottom: 1rem;
            letter-spacing: -0.02em;
        }
        .pdf-contact-sub {
            font-size: 1.1rem;
            color: #4b5563;
            max-width: 650px;
            margin: 0 auto;
        }

        /* 2-column grid */
        .pdf-contact-grid {
            display: grid;
            grid-template-columns: 1fr auto;
            gap: 2.5rem;
            margin-bottom: 3.5rem;
        }

        /* left side: form card */
        .pdf-form-card {
            background: #ffffff;
            border-radius: 2rem;
            box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.08);
            padding: 2rem 2rem 2.2rem;
            border: 1px solid #e9d5ff;
            transition: all 0.2s;
        }
        .pdf-form-card h3 {
            font-size: 1.6rem;
            font-weight: 700;
            color: #4c1d95;
            margin-bottom: 0.5rem;
        }
        .pdf-form-card p {
            color: #6b7280;
            margin-bottom: 1.8rem;
            font-size: 0.95rem;
        }
        .pdf-input-group {
            margin-bottom: 1.4rem;
        }
        .pdf-input-group label {
            display: block;
            font-weight: 600;
            font-size: 0.85rem;
            margin-bottom: 0.4rem;
            color: #2d3a4a;
        }
        .pdf-input-group label i {
            color: #a855f7;
            width: 1.4rem;
        }
        .pdf-input-group input,
        .pdf-input-group textarea {
            width: 100%;
            padding: 0.85rem 1rem;
            font-family: 'Inter', sans-serif;
            border: 1.5px solid #e9d5ff;
            border-radius: 1.2rem;
            font-size: 0.95rem;
            transition: all 0.2s;
            background: #fefcfd;
        }
        .pdf-input-group input:focus,
        .pdf-input-group textarea:focus {
            outline: none;
            border-color: #a855f7;
            box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.2);
        }
        .pdf-btn-send {
            background: #7c3aed;
            border: none;
            width: 100%;
            padding: 0.9rem;
            font-weight: 700;
            font-size: 1rem;
            border-radius: 2rem;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            cursor: pointer;
            transition: all 0.25s;
            box-shadow: 0 8px 18px rgba(124, 58, 237, 0.25);
            margin-top: 0.5rem;
        }
        .pdf-btn-send:hover {
            background: #6d28d9;
            transform: translateY(-2px);
            box-shadow: 0 12px 22px rgba(124, 58, 237, 0.3);
        }
        .pdf-note {
            font-size: 0.7rem;
            color: #9ca3af;
            text-align: center;
            margin-top: 1rem;
        }

        /* right side: contact info + map */
        .pdf-info-card {
            background: #ffffff;
            border-radius: 2rem;
            padding: 2rem;
            border: 1px solid #e9d5ff;
            box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.05);
        }
        .pdf-contact-details {
            margin-bottom: 2rem;
        }
        .pdf-contact-item {
            display: flex;
            align-items: center;
            gap: 1rem;
            margin-bottom: 1.5rem;
            flex-wrap: wrap;
        }
        .pdf-contact-icon {
            width: 44px;
            height: 44px;
            background: #f3e8ff;
            border-radius: 30px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            color: #7c3aed;
            font-size: 1.3rem;
        }
        .pdf-contact-text h4 {
            font-size: 1rem;
            font-weight: 700;
            margin-bottom: 4px;
            color: #2d2b2f;
        }
        .pdf-contact-text p, .pdf-contact-text a {
            color: #4b5563;
            text-decoration: none;
            font-size: 0.9rem;
            transition: color 0.2s;
        }
        .pdf-contact-text a:hover {
            color: #7c3aed;
            text-decoration: underline;
        }
        .pdf-social-links {
            display: flex;
            gap: 1rem;
            margin: 1rem 0 1.8rem;
        }
        .pdf-social-links a {
            background: #f3e8ff;
            width: 38px;
            height: 38px;
            border-radius: 40px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            color: #7c3aed;
            transition: all 0.2s;
            font-size: 1.1rem;
        }
        .pdf-social-links a:hover {
            background: #7c3aed;
            color: white;
            transform: translateY(-3px);
        }
        .pdf-map-placeholder {
            background: #f9f5ff;
            border-radius: 1.2rem;
            border: 1px solid #e9d5ff;
            overflow: hidden;
            margin-top: 1rem;
        }
        .pdf-map-embed {
            width: 100%;
            height: 220px;
            background: #e0d4f0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.9rem;
            color: #4c1d95;
            flex-direction: column;
            gap: 8px;
        }
        .pdf-map-embed i {
            font-size: 2rem;
            opacity: 0.6;
        }

        /* FAQ / extra contact support strip */
        .pdf-contact-faq {
            background: #ffffffdd;
            backdrop-filter: blur(4px);
            border-radius: 1.6rem;
            padding: 1.8rem 2rem;
            margin-top: 1rem;
            text-align: center;
            border: 1px solid rgba(139, 92, 246, 0.2);
        }
        .pdf-contact-faq p {
            color: #374151;
        }
        .pdf-contact-faq a {
            color: #7c3aed;
            font-weight: 700;
            text-decoration: none;
        }
        .pdf-contact-faq a:hover {
            text-decoration: underline;
        }
        hr {
            margin: 1rem 0;
            border: none;
            border-top: 2px dotted #e9d5ff;
        }

        /* responsive */
        @media (max-width: 880px) {
            .pdf-contact-grid {
                grid-template-columns: 1fr;
                gap: 2rem;
            }
            .pdf-contact-wrapper {
                padding: 1.5rem 1.2rem 3rem;
            }
        }
        @media (max-width: 550px) {
            .pdf-form-card, .pdf-info-card {
                padding: 1.5rem;
            }
            .pdf-contact-item {
                gap: 0.8rem;
            }
        }
        .success-message {
            background: #e0f2fe;
            color: #0369a1;
            padding: 12px;
            border-radius: 40px;
            text-align: center;
            margin-top: 1rem;
            font-weight: 500;
            display: none;
        }
    </style>
</head>
<body>
<div class="pdf-contact-wrapper">
    <!-- header section -->
    <div class="pdf-contact-header">
        <div class="pdf-contact-badge">
            <i class="fas fa-headset"></i> <span>24/7 Support — Real humans, no bots</span>
        </div>
        <h1>Let’s talk 📬</h1>
        <div class="pdf-contact-sub">
            Have a question about PDF tools, pricing, or license? Fill out the form and our team will reply within 24 hours.
        </div>
    </div>

    <div class="pdf-contact-grid">
        

        <!-- RIGHT COLUMN: Contact Info, Socials + map sim -->
        <div class="pdf-info-card">
            <div class="pdf-contact-details">
                <div class="pdf-contact-item">
                    <div class="pdf-contact-icon"><i class="fas fa-map-marker-alt"></i></div>
                    <div class="pdf-contact-text">
                        <h4>Visit our office</h4>
                        <p>pdfofficial blackburn<br>United Kingdom (Remote-first support)</p>
                    </div>
                </div>
                <div class="pdf-contact-item">
                    <div class="pdf-contact-icon"><i class="fas fa-phone-alt"></i></div>
                    <div class="pdf-contact-text">
                        <h4>Call / WhatsApp</h4>
                        <p><a href="tel:+447355800786">+44 7355800786</a> &nbsp;|&nbsp; Mon–Fri, 9AM–6PM GMT+1</p>
                    </div>
                </div>
                <div class="pdf-contact-item">
                    <div class="pdf-contact-icon"><i class="fas fa-paper-plane"></i></div>
                    <div class="pdf-contact-text">
                        <h4>Email directly</h4>
                        <p><a href="mailto:info@pdfofficial.com">info@pdfofficial.com</a> (response < 12h)</p>
                    </div>
                </div>
            </div>
            <div class="pdf-social-links">
                <a href="https://x.com/PdfOfficial_com" aria-label="Twitter"><i class="fab fa-twitter"></i></a>
                <a href="#" aria-label="LinkedIn"><i class="fab fa-linkedin-in"></i></a>
                <a href="#" aria-label="GitHub"><i class="fab fa-github"></i></a>
                <a href="#" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
            </div>
            <!-- map placeholder (static but fits style) -->
            <div class="pdf-map-placeholder">
                <div class="pdf-map-embed">
                    <i class="fas fa-map-pin fa-2x" style="color:#7c3aed;"></i>
                    <span>📍Blackburn unitedKingdom · PDF Official HQ</span>
                    <span style="font-size:12px;"><i class="fas fa-globe"></i> Secure & PCI compliant offices</span>
                </div>
            </div>
        </div>
    </div>

    <!-- extra FAQ / contact reassurance -->
    <div class="pdf-contact-faq">
        <p><i class="fas fa-life-ring" style="color:#7c3aed; margin-right: 8px;"></i> <strong>Need urgent help?</strong> Check our <a href="#">Knowledge Base</a> or <a href="#">Live chat</a> (available 10 AM – 8 PMT+1)<br>
        ✨ Enterprise customers get dedicated Slack channel & priority response.</p>
        <hr>
        <p style="font-size:0.85rem"><i class="fas fa-shield-alt"></i> 100% privacy — your messages are encrypted and never sold.</p>
    </div>
</div>

<!-- simple form handling demo (no backend but prevent default + show success) -->
<script>
    (function() {
        const form = document.getElementById('pdfContactForm');
        const statusDiv = document.getElementById('formStatusMsg');
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                // simple validation
                const name = document.getElementById('fullName')?.value.trim();
                const email = document.getElementById('emailAddress')?.value.trim();
                const subject = document.getElementById('subjectLine')?.value.trim();
                const message = document.getElementById('msgContent')?.value.trim();
                if (!name || !email || !subject || !message) {
                    alert('Please fill all required fields before sending.');
                    return;
                }
                if (!email.includes('@') || !email.includes('.')) {
                    alert('Please enter a valid email address.');
                    return;
                }
                // show success simulation
                statusDiv.style.display = 'block';
                form.reset();
                setTimeout(() => {
                    statusDiv.style.display = 'none';
                }, 5000);
                // optional: replace with your actual endpoint (AJAX)
                console.log('Contact form demo - data would be sent to info@pdfofficial.com');
            });
        }
    })();
</script>
</body>
</html>
  <?php include 'includes/footer.php'; ?>