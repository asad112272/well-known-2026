
<section class="sleek-hero" id="home">
  <div class="sleek-hero-container">
    <div class="sleek-hero-grid">
      <!-- LEFT COLUMN: Content from Admin Panel (Dynamic) -->
      <div class="sleek-hero-left">
        <div class="sleek-badge">
          <i class="fas fa-bolt"></i>
          <span>Zero Uploads · Fast & Secure 100%</span>
        </div>
        
        <!-- ✅ Admin Panel: Hero Title - DO NOT CHANGE -->
        <h1 class="sleek-title"><?php echo getSetting('hero_title', 'Everything you need to master your PDF documents'); ?></h1>
        
        <!-- Rotating Slideshow (Static - below title) -->
        <div class="sleek-rotating-text">
            <span class="sleek-rotating-label">
    <i class="fas fa-arrow-right"></i>
</span>
          <div class="sleek-rotating-wrapper">
            <span class="sleek-rotating-word">Convert PDFs Instantly</span>
<span class="sleek-rotating-word">Compress Without Quality Loss</span>
<span class="sleek-rotating-word">Merge Files in Seconds</span>
<span class="sleek-rotating-word">Edit Any PDF Free</span>
<span class="sleek-rotating-word">Sign & Protect Securely</span>
<span class="sleek-rotating-word">Split PDFs With One Click</span>
<span class="sleek-rotating-word">Convert to Word, Excel & More</span>
<span class="sleek-rotating-word">No Signup. No Limits. Ever.</span>
          </div>
        </div>
        
        <!-- ✅ Admin Panel: Hero Subtitle/Description - DO NOT CHANGE -->
        <p class="sleek-description"><?php echo getSetting('hero_subtitle', '30+ professional PDF tools. No uploads, no subscriptions — 100% local, 100% free.'); ?></p>
        
        <!-- ✅ Admin Panel: CTA Button Text - DO NOT CHANGE -->
        <a href="#tools" class="sleek-btn" id="heroGetStartedBtn">
          <span><?php echo getSetting('hero_cta_text', 'Get Started Free'); ?></span>
          <i class="fas fa-arrow-right"></i>
        </a>
      </div>
      
      <!-- RIGHT COLUMN: 3D Card Element (Static) -->
      <div class="sleek-hero-right">
        <div class="sleek-3d">
          <div class="sleek-card-back"></div>
          <div class="sleek-card-mid"></div>
          <div class="sleek-card-front">
            <div class="sleek-card-front-header">
              <i class="fas fa-crown"></i>
              <span>Guest Priority — 80% Free Tools, No Registration Ever</span>
            </div>
            <div class="sleek-card-front-body">
              <div class="sleek-feature-row">
                <div class="sleek-ifr-icon"><i class="fas fa-diagram-project"></i></div>
                <span>Workflow Builder (Pro-level)</span>
                <i class="fas fa-check-circle"></i>
              </div>
              <div class="sleek-feature-row">
                <div class="sleek-ifr-icon"><i class="fas fa-paperclip"></i></div>
                <span>Attachment Manager</span>
                <i class="fas fa-check-circle"></i>
              </div>
              <div class="sleek-feature-row">
                <div class="sleek-ifr-icon"><i class="fas fa-palette"></i></div>
                <span>PDF Styler & Themes</span>
                <i class="fas fa-check-circle"></i>
              </div>
              <div class="sleek-feature-row">
                <div class="sleek-ifr-icon"><i class="fas fa-infinity"></i></div>
                <span>Forever Free badge for every tool</span>
                <i class="fas fa-check-circle"></i>
              </div>
              <div class="sleek-feature-row">
                <div class="sleek-ifr-icon"><i class="fas fa-shield-alt"></i></div>
                <span>Auto-Redact Tool</span>
                <i class="fas fa-check-circle"></i>
              </div>
              <div class="sleek-feature-row">
                <div class="sleek-ifr-icon"><i class="fas fa-chart-simple"></i></div>
                <span>PDF Analytics Dashboard</span>
                <i class="fas fa-check-circle"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

    <!-- Below Hero Ads -->
<?php
$below_hero_ads = getSetting('below_hero_ads', '');
if (!empty($below_hero_ads)) {
    echo '<div class="below-hero-ads" style="text-align: center; margin: 30px 0;">' . $below_hero_ads . '</div>';
}
?>