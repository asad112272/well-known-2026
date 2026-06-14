<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/functions.php';

// Get settings
$site_logo = getSetting('site_logo', '');
$footer_text = getSetting('footer_text', '© 2025 PDF Tools Suite. All rights reserved.');
$above_footer_ads = getSetting('above_footer_ads', '');

// Get footer menus from database (editable from admin)
$footer_menus = [];
try {
    $stmt = db()->prepare("SELECT * FROM menus WHERE location = 'footer' AND status = 1 ORDER BY `order` ASC");
    $stmt->execute();
    $footer_menus = $stmt->fetchAll();
} catch (Exception $e) {
    // Fallback if no menus in database
    $footer_menus = [
        ['name' => 'Privacy Policy', 'url' => '/privacy'],
        ['name' => 'Terms of Service', 'url' => '/terms'],
        ['name' => 'DMCA', 'url' => '/dmca'],
        ['name' => 'Contact', 'url' => '/contact'],
    ];
}
?>

<!-- Above Footer Ads -->
<?php if (!empty($above_footer_ads)): ?>
    <div class="above-footer-ads" style="text-align: center; margin: 40px 0;"><?php echo $above_footer_ads; ?></div>
<?php endif; ?>

<!-- Footer -->
<footer class="footer">
    <div class="container">
        <!-- Footer Top Section -->
        <div class="footer-top">
            <div class="footer-brand">
                <?php if ($site_logo): ?>
                    <img src="<?php echo $site_logo; ?>" alt="Logo" class="footer-logo">
                <?php else: ?>
                    <h3>PDF Official</h3>
                <?php endif; ?>
                <p>The most comprehensive PDF tools suite on the web. Convert, compress, merge, split, and edit PDF files with ease.</p>
                <div class="social-links">
                    <a href="#" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>
                    <a href="#" aria-label="Twitter"><i class="fab fa-twitter"></i></a>
                    <a href="#" aria-label="LinkedIn"><i class="fab fa-linkedin-in"></i></a>
                    <a href="#" aria-label="GitHub"><i class="fab fa-github"></i></a>
                </div>
            </div>
        </div>
        
        <!-- Footer Menu (Editable from Admin) -->
        <div class="footer-menu">
            <?php foreach ($footer_menus as $menu): ?>
                <a href="<?php echo $menu['url']; ?>"><?php echo htmlspecialchars($menu['name']); ?></a>
            <?php endforeach; ?>
        </div>
        
        <!-- Footer Bottom -->
        <div class="footer-bottom">
            <div class="copyright">
                <p><?php echo $footer_text; ?></p>
            </div>
           
            <button class="back-to-top" id="backToTop">
                <i class="fas fa-hand-point-up"></i>
            </button>
        </div>
    </div>
</footer>

<script>
// Back to Top Button
const backToTop = document.getElementById('backToTop');
if (backToTop) {
    window.addEventListener('scroll', function() {
        if (window.scrollY > 300) {
            backToTop.classList.add('show');
        } else {
            backToTop.classList.remove('show');
        }
    });
    
    backToTop.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// Newsletter Form Submission
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const email = this.querySelector('input[name="email"]').value;
        const messageDiv = document.getElementById('newsletterMessage');
        
        if (!email) {
            if (messageDiv) messageDiv.innerHTML = '<span style="color: #ef4444;">Please enter email</span>';
            return;
        }
        
        if (messageDiv) messageDiv.innerHTML = '<span style="color: #667eea;">Subscribing...</span>';
        
        try {
            const response = await fetch('/subscribe.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email })
            });
            const result = await response.json();
            
            if (result.success) {
                if (messageDiv) messageDiv.innerHTML = '<span style="color: #10b981;">✓ ' + result.message + '</span>';
                this.querySelector('input[name="email"]').value = '';
                setTimeout(() => { if (messageDiv) messageDiv.innerHTML = ''; }, 3000);
            } else {
                if (messageDiv) messageDiv.innerHTML = '<span style="color: #ef4444;">' + result.message + '</span>';
            }
        } catch (error) {
            if (messageDiv) messageDiv.innerHTML = '<span style="color: #ef4444;">Error. Please try again.</span>';
        }
    });
}
</script>