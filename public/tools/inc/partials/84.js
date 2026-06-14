
    let currentMode = 'text';
    let uploadedImages = [];

    const textArea = document.getElementById('textContent');
    const htmlArea = document.getElementById('htmlContent');
    const imageUploadArea = document.getElementById('imageUploadArea');
    const imageInput = document.getElementById('imageInput');
    const imageListDiv = document.getElementById('imageList');
    const generateBtn = document.getElementById('generatePdfBtn');
    const previewBtn = document.getElementById('previewBtn');
    const previewContent = document.getElementById('previewContent');
    const pageSizeSelect = document.getElementById('pageSize');
    const orientationSelect = document.getElementById('orientation');
    const scaleInput = document.getElementById('scale');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

    // Set default demo content
    textArea.value = `PDF Document Created Successfully!

This is a sample PDF generated with PDF Creator Studio.

Features:
• Clean and professional layout
• Customizable page size (A4, Letter, Legal)
• Portrait or Landscape orientation
• Adjustable scale

You can write any text, use HTML formatting, or add images.

Created with ❤️ using our PDF generation tool.`;

    htmlArea.value = `<h1 style="color: #dc2626;">PDF Creator Studio</h1>
<p>This is <strong>HTML mode</strong>. You can use any valid HTML and CSS.</p>
<h2>Features</h2>
<ul>
  <li>Rich text formatting</li>
  <li>Tables and lists</li>
  <li>Custom colors and styles</li>
</ul>
<div style="background: #fef2f2; padding: 15px; border-radius: 8px; margin-top: 10px; border-left: 4px solid #dc2626;">
  <strong>💡 Pro Tip:</strong> Use inline CSS for better PDF compatibility.
</div>
<p style="margin-top: 20px;">Generated on: ${new Date().toLocaleString()}</p>`;

    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            currentMode = tabId;
            
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
            document.getElementById(`${tabId}Mode`).classList.add('active');
            
            updatePreview();
        });
    });

    // Image upload handling
    imageUploadArea.addEventListener('click', () => imageInput.click());
    
    imageUploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        imageUploadArea.style.borderColor = '#dc2626';
        imageUploadArea.style.background = '#fee2e2';
    });
    
    imageUploadArea.addEventListener('dragleave', () => {
        imageUploadArea.style.borderColor = '#f87171';
        imageUploadArea.style.background = '#fef2f2';
    });
    
    imageUploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        imageUploadArea.style.borderColor = '#f87171';
        imageUploadArea.style.background = '#fef2f2';
        const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
        if (files.length) handleImages(files);
    });
    
    imageInput.addEventListener('change', (e) => {
        if (e.target.files.length) handleImages(Array.from(e.target.files));
        imageInput.value = '';
    });
    
    function handleImages(files) {
        for (let file of files) {
            if (file.size > 10 * 1024 * 1024) {
                showToast(`Image ${file.name} exceeds 10MB`, true);
                continue;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                uploadedImages.push(e.target.result);
                renderImageList();
                updatePreview();
                showToast(`Added ${file.name}`, false);
            };
            reader.readAsDataURL(file);
        }
    }
    
    function renderImageList() {
        if (uploadedImages.length === 0) {
            imageListDiv.innerHTML = '<p style="color: #94a3b8; font-size: 0.8rem;">No images added. Click above to upload.</p>';
            return;
        }
        imageListDiv.innerHTML = uploadedImages.map((img, idx) => `
            <div style="position: relative; display: inline-block;">
                <img src="${img}" class="image-thumb" alt="Image ${idx+1}">
                <button onclick="removeImage(${idx})" style="position: absolute; top: -5px; right: -5px; background: #dc2626; color: white; border: none; border-radius: 50%; width: 20px; height: 20px; font-size: 12px; cursor: pointer; font-weight: bold;">×</button>
            </div>
        `).join('');
    }
    
    window.removeImage = (index) => {
        uploadedImages.splice(index, 1);
        renderImageList();
        updatePreview();
        showToast('Image removed', false);
    };
    
    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }
    
    function updatePreview() {
        if (currentMode === 'text') {
            const text = textArea.value || 'No content entered.';
            const html = `<div style="font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; font-size: 12pt; color: #1f2937;">${escapeHtml(text).replace(/\n/g, '<br>')}</div>`;
            previewContent.innerHTML = html;
        } 
        else if (currentMode === 'html') {
            const html = htmlArea.value || '<p>No HTML content</p>';
            previewContent.innerHTML = html;
        } 
        else if (currentMode === 'images') {
            if (uploadedImages.length === 0) {
                previewContent.innerHTML = '<p style="color: #94a3b8; text-align: center;">No images uploaded. Add images to see preview.</p>';
            } else {
                let imagesHtml = '<div style="display: flex; flex-direction: column; gap: 20px;">';
                uploadedImages.forEach((img, idx) => {
                    imagesHtml += `<div style="margin-bottom: 20px; text-align: center;">
                        <img src="${img}" style="max-width: 100%; height: auto; border: 1px solid #fecaca; border-radius: 8px;" alt="Image ${idx+1}">
                        <p style="font-size: 0.8rem; color: #64748b; margin-top: 8px;">Image ${idx+1}</p>
                    </div>`;
                });
                imagesHtml += '</div>';
                previewContent.innerHTML = imagesHtml;
            }
        }
    }
    
    function showLoading(show, text = 'Generating PDF...') {
        if (show) {
            loadingText.textContent = text;
            loadingOverlay.style.display = 'flex';
        } else {
            loadingOverlay.style.display = 'none';
        }
    }
    
    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '📄'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }
    
    async function generatePDF() {
        // Validate content
        if (currentMode === 'images' && uploadedImages.length === 0) {
            showToast('Please add at least one image to generate PDF', true);
            return;
        }
        
        if (currentMode === 'text' && (!textArea.value || textArea.value.trim() === '')) {
            showToast('Please enter some text content', true);
            return;
        }
        
        if (currentMode === 'html' && (!htmlArea.value || htmlArea.value.trim() === '')) {
            showToast('Please enter HTML content', true);
            return;
        }
        
        showLoading(true, 'Preparing content...');
        
        try {
            // Create a container for PDF rendering
            const renderContainer = document.createElement('div');
            renderContainer.className = 'pdf-render-container';
            renderContainer.style.position = 'absolute';
            renderContainer.style.left = '-9999px';
            renderContainer.style.top = '0';
            renderContainer.style.width = '800px';
            renderContainer.style.backgroundColor = 'white';
            renderContainer.style.padding = '30px';
            renderContainer.style.fontFamily = "'Segoe UI', Arial, sans-serif";
            document.body.appendChild(renderContainer);
            
            // Generate content based on mode
            let contentHtml = '';
            if (currentMode === 'text') {
                const text = textArea.value;
                contentHtml = `<div style="font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; font-size: 12pt; color: #1f2937;">${escapeHtml(text).replace(/\n/g, '<br>')}</div>`;
            } 
            else if (currentMode === 'html') {
                contentHtml = htmlArea.value;
            } 
            else if (currentMode === 'images') {
                let imagesHtml = '<div style="text-align: center;">';
                uploadedImages.forEach((img, idx) => {
                    imagesHtml += `<div style="margin-bottom: 30px; text-align: center;">
                        <img src="${img}" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
                        <p style="font-size: 10pt; color: #555; margin-top: 10px;">Image ${idx+1}</p>
                    </div>`;
                });
                imagesHtml += '</div>';
                contentHtml = imagesHtml;
            }
            
            renderContainer.innerHTML = contentHtml;
            
            // Wait for images to load
            const images = renderContainer.querySelectorAll('img');
            if (images.length > 0) {
                showLoading(true, 'Loading images...');
                await Promise.all(Array.from(images).map(img => {
                    if (img.complete && img.naturalHeight !== 0) return Promise.resolve();
                    return new Promise((resolve) => {
                        img.onload = resolve;
                        img.onerror = resolve;
                        if (img.complete) resolve();
                    });
                }));
            }
            
            showLoading(true, 'Rendering PDF...');
            
            // Get settings
            const pageSize = pageSizeSelect.value;
            const orientation = orientationSelect.value;
            const scale = parseFloat(scaleInput.value) || 2;
            
            // Map page dimensions
            let pdfWidth = orientation === 'portrait' ? 595 : 842; // points
            let pdfHeight = orientation === 'portrait' ? 842 : 595;
            
            if (pageSize === 'letter') {
                pdfWidth = orientation === 'portrait' ? 612 : 792;
                pdfHeight = orientation === 'portrait' ? 792 : 612;
            } else if (pageSize === 'legal') {
                pdfWidth = orientation === 'portrait' ? 612 : 1008;
                pdfHeight = orientation === 'portrait' ? 1008 : 612;
            }
            
            // Use html2canvas to capture the content
            const canvas = await html2canvas(renderContainer, {
                scale: scale,
                backgroundColor: '#ffffff',
                logging: false,
                useCORS: true
            });
            
            // Create PDF
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF({
                orientation: orientation,
                unit: 'pt',
                format: pageSize === 'a4' ? 'a4' : (pageSize === 'letter' ? 'letter' : 'legal')
            });
            
            const imgData = canvas.toDataURL('image/jpeg', 1.0);
            const imgWidth = pdfWidth;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            
            let heightLeft = imgHeight;
            let position = 0;
            let pageNum = 1;
            
            // Add first page
            pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
            heightLeft -= pdfHeight;
            
            // Add additional pages if needed
            while (heightLeft > 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
                heightLeft -= pdfHeight;
                pageNum++;
            }
            
            // Save the PDF
            pdf.save(`document_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.pdf`);
            
            // Clean up
            document.body.removeChild(renderContainer);
            showLoading(false);
            showToast(`✅ PDF generated successfully! ${pageNum} page(s) created.`, false);
            
        } catch (error) {
            console.error('PDF generation error:', error);
            showLoading(false);
            showToast('Error generating PDF: ' + error.message, true);
        }
    }
    
    generateBtn.addEventListener('click', generatePDF);
    previewBtn.addEventListener('click', updatePreview);
    
    let debounceTimer;
    function debouncedUpdate() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => updatePreview(), 300);
    }
    
    textArea.addEventListener('input', debouncedUpdate);
    htmlArea.addEventListener('input', debouncedUpdate);
    
    // Initial preview
    updatePreview();
    
    // Add styles for preview content
    const style = document.createElement('style');
    style.textContent = `
        .preview-content img {
            max-width: 100%;
            height: auto;
        }
        .preview-content table {
            border-collapse: collapse;
            width: 100%;
            margin: 10px 0;
        }
        .preview-content th, .preview-content td {
            border: 1px solid #fecaca;
            padding: 8px;
        }
        .preview-content th {
            background: #fef2f2;
        }
        .preview-content h1, .preview-content h2, .preview-content h3 {
            color: #dc2626;
        }
    `;
    document.head.appendChild(style);