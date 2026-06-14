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
<div style="max-width: 800px; margin: 80px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 20px 60px rgba(0,0,0,0.1);">
    <h1>Compress PDF</h1>
    <p>Reduce PDF file size while maintaining quality</p>
    
    <!-- Simple access message for free users -->
    <div style="margin-bottom: 20px; padding: 10px; background: #f0f0f0; border-radius: 10px; text-align: center;">
        <i class="fas fa-info-circle"></i> This is a FREE tool. No login required.
    </div>
    
    <div class="upload-area" style="border: 2px dashed #ddd; border-radius: 15px; padding: 40px; text-align: center; margin: 20px 0; cursor: pointer;">
        <i class="fas fa-cloud-upload-alt" style="font-size: 50px; color: #667eea;"></i>
        <p>Click to upload PDF file</p>
        <small>Maximum file size: 10MB</small>
        <input type="file" name="file" style="margin-top: 10px;">
    </div>
    
    <div class="compression-level" style="margin: 20px 0; padding: 20px; background: #f8f9fa; border-radius: 12px;">
        <h3>Compression Level</h3>
        <label style="display: block; margin: 10px 0;"><input type="radio" name="level" value="low" checked> Low (Smallest file)</label>
        <label style="display: block; margin: 10px 0;"><input type="radio" name="level" value="medium"> Medium (Recommended)</label>
        <label style="display: block; margin: 10px 0;"><input type="radio" name="level" value="high"> High (Best quality)</label>
    </div>
    
    <button style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; padding: 12px 30px; border-radius: 10px; cursor: pointer; width: 100%;">Compress PDF</button>
</div>

<?php


<!-- Tool Content Section (Editable from Admin) -->
<?php
$tool_slug = '0free';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php';
?>