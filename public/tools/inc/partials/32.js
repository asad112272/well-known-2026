
    let xmlContent = null;
    let currentFile = null;
    let conversionCompleted = false;
    let currentView = 'formatted';
    
    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const addMoreBtn = document.getElementById('addMoreBtn');
    const convertBtn = document.getElementById('convertBtn');
    const progressArea = document.getElementById('progressArea');
    const progressFill = document.getElementById('progressFill');
    const progressMsg = document.getElementById('progressMsg');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const dataPreview = document.getElementById('dataPreview');
    const fileInfo = document.getElementById('fileInfo');
    const pageSizeSelect = document.getElementById('pageSizeSelect');
    const fontSizeSelect = document.getElementById('fontSizeSelect');
    const includeTitleSelect = document.getElementById('includeTitleSelect');
    const viewFormattedBtn = document.getElementById('viewFormatted');
    const viewRawBtn = document.getElementById('viewRaw');
    
    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }
    
    function formatXML(xmlString) {
        try {
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlString, 'text/xml');
            
            const parserError = xmlDoc.querySelector('parsererror');
            if (parserError) {
                return xmlString;
            }
            
            const serializer = new XMLSerializer();
            let formatted = serializer.serializeToString(xmlDoc);
            
            formatted = formatted.replace(/>\s*</g, '>\n<');
            let indent = 0;
            const lines = formatted.split('\n');
            const formattedLines = [];
            
            for (let line of lines) {
                if (line.match(/^<\/\w/)) {
                    indent--;
                }
                let indentStr = '  '.repeat(Math.max(0, indent));
                formattedLines.push(indentStr + line);
                if (line.match(/^<\w[^>]*[^/]>$/) && !line.match(/\/>/)) {
                    indent++;
                }
            }
            
            return formattedLines.join('\n');
        } catch(e) {
            return xmlString;
        }
    }
    
    function syntaxHighlightXML(xmlString) {
        let escaped = xmlString.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
        
        escaped = escaped.replace(/&lt;(\/?)([a-zA-Z0-9_:.-]+)([^&]*)&gt;/g, function(match, slash, tagName, attrs) {
            let highlighted = '&lt;' + slash;
            highlighted += '<span style="color: #fbbf24;">' + tagName + '</span>';
            attrs = attrs.replace(/([a-zA-Z0-9_:.-]+)=&quot;([^&]*)&quot;/g, '<span style="color: #34d399;">$1</span>=<span style="color: #f472b6;">&quot;$2&quot;</span>');
            highlighted += attrs + '&gt;';
            return highlighted;
        });
        
        escaped = escaped.replace(/&gt;([^&lt;]+)&lt;/g, '&gt;<span style="color: #a78bfa;">$1</span>&lt;');
        
        return escaped;
    }
    
    function renderPreview(content, fileName, viewMode) {
        fileInfo.innerHTML = `
            <span class="file-name-badge"><i class="fas fa-file-code"></i> ${fileName}</span>
            <span><i class="fas fa-database"></i> ${content.length.toLocaleString()} characters</span>
            <button class="remove-file" id="removeFileBtn"><i class="fas fa-trash-alt"></i> Remove</button>
        `;
        
        document.getElementById('removeFileBtn')?.addEventListener('click', () => {
            resetToUploadArea();
        });
        
        if (viewMode === 'formatted') {
            const formatted = formatXML(content);
            const highlighted = syntaxHighlightXML(formatted);
            dataPreview.innerHTML = `<pre class="xml-content" style="background: #1f2937; color: #fef08a;">${highlighted}</pre>`;
        } else {
            dataPreview.innerHTML = `<pre class="xml-content" style="background: #1f2937; color: #fef08a;">${escapeHtml(content)}</pre>`;
        }
    }
    
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    function readXMLFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                resolve(e.target.result);
            };
            reader.onerror = () => reject(new Error('File read failed'));
            reader.readAsText(file);
        });
    }
    
    async function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => 
            f.name.toLowerCase().endsWith('.xml')
        );
        
        if(validFiles.length === 0) {
            showToast('Please select valid XML files (.xml)', true);
            return;
        }
        
        const file = validFiles[0];
        
        try {
            showToast(`Loading ${file.name}...`, false);
            const content = await readXMLFile(file);
            xmlContent = content;
            currentFile = file;
            
            renderPreview(content, file.name, currentView);
            
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            showToast(`✅ Loaded XML file (${content.length.toLocaleString()} characters)`);
            convertBtn.disabled = false;
            convertAnotherBtn.classList.add('hidden');
            conversionCompleted = false;
        } catch(err) {
            console.error('Error loading XML:', err);
            showToast(`Failed to load: ${file.name}`, true);
        }
    }
    
    function resetToUploadArea() {
        xmlContent = null;
        currentFile = null;
        conversionCompleted = false;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
        dataPreview.innerHTML = '';
        fileInfo.innerHTML = '';
    }
    
    function getPageOrientation(pageSize) {
        return pageSize.includes('-L') ? 'landscape' : 'portrait';
    }
    
    function getPageFormat(pageSize) {
        const formats = {
            'A4': 'a4',
            'A4-L': 'a4',
            'Letter': 'letter',
            'Letter-L': 'letter'
        };
        return formats[pageSize] || 'a4';
    }
    
    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', (e) => { 
        e.preventDefault(); 
        dropZone.classList.remove('drag-over'); 
        if(e.dataTransfer.files.length) addNewFiles(e.dataTransfer.files); 
    });
    dropZone.addEventListener('click', () => fileInput.click());
    selectFilesBtn.addEventListener('click', (e) => { e.stopPropagation(); fileInput.click(); });
    fileInput.addEventListener('change', (e) => { if(e.target.files.length) addNewFiles(e.target.files); fileInput.value = ''; });
    addMoreBtn.addEventListener('click', () => { 
        const input = document.createElement('input'); 
        input.type = 'file'; 
        input.multiple = true; 
        input.accept = '.xml,.XML,text/xml,application/xml'; 
        input.onchange = (e) => { if(e.target.files.length) addNewFiles(e.target.files); }; 
        input.click(); 
    });
    
    viewFormattedBtn.addEventListener('click', () => {
        currentView = 'formatted';
        viewFormattedBtn.classList.add('active');
        viewRawBtn.classList.remove('active');
        if (xmlContent) {
            renderPreview(xmlContent, currentFile.name, 'formatted');
        }
    });
    
    viewRawBtn.addEventListener('click', () => {
        currentView = 'raw';
        viewRawBtn.classList.add('active');
        viewFormattedBtn.classList.remove('active');
        if (xmlContent) {
            renderPreview(xmlContent, currentFile.name, 'raw');
        }
    });
    
    convertBtn.addEventListener('click', async () => {
        if(!xmlContent) { showToast('No XML data to convert', true); return; }
        if(conversionCompleted) {
            showToast('Already converted. Use "Convert Another" for new files.', true);
            return;
        }
        
        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';
        progressMsg.innerHTML = 'Converting XML to PDF...';
        
        const { jsPDF } = jspdf;
        
        try {
            const pageSize = pageSizeSelect.value;
            const orientation = getPageOrientation(pageSize);
            const format = getPageFormat(pageSize);
            const fontSize = parseInt(fontSizeSelect.value);
            const includeTitle = includeTitleSelect.value === 'true';
            
            const doc = new jsPDF({ orientation: orientation, unit: 'mm', format: format });
            
            let yOffset = 15;
            
            // Add title with black color
            if (includeTitle && currentFile) {
                const title = currentFile.name.replace(/\.xml$/i, '');
                doc.setFontSize(16);
                doc.setTextColor(0, 0, 0); // Black color
                doc.text(title, 14, yOffset);
                yOffset += 8;
                
                doc.setFontSize(9);
                doc.setTextColor(100, 100, 100);
                doc.text(`Generated: ${new Date().toLocaleString()}`, 14, yOffset);
                yOffset += 10;
            }
            
            // Format XML content
            const formattedXML = formatXML(xmlContent);
            
            // Split content into lines for PDF
            const lines = formattedXML.split('\n');
            const pageWidth = doc.internal.pageSize.getWidth();
            const margin = 14;
            const maxWidth = pageWidth - (margin * 2);
            
            doc.setFontSize(fontSize);
            doc.setTextColor(0, 0, 0); // BLACK TEXT COLOR - FIXED
            
            for (let i = 0; i < lines.length; i++) {
                let line = lines[i];
                
                // Replace tabs with spaces
                line = line.replace(/\t/g, '  ');
                
                // Check if we need a new page
                if (yOffset > doc.internal.pageSize.getHeight() - 15) {
                    doc.addPage();
                    yOffset = 15;
                    // Reset text color on new page
                    doc.setTextColor(0, 0, 0);
                }
                
                // Handle long lines by wrapping
                const textLines = doc.splitTextToSize(line, maxWidth);
                for (let textLine of textLines) {
                    if (yOffset > doc.internal.pageSize.getHeight() - 15) {
                        doc.addPage();
                        yOffset = 15;
                        doc.setTextColor(0, 0, 0);
                    }
                    doc.text(textLine, margin, yOffset);
                    yOffset += fontSize * 0.5 + 1;
                }
            }
            
            progressFill.style.width = '100%';
            progressMsg.innerHTML = 'Creating PDF...';
            await new Promise(r => setTimeout(r, 100));
            
            const fileName = `${currentFile.name.replace(/\.xml$/i, '')}_${Date.now()}.pdf`;
            doc.save(fileName);
            
            showToast(`✅ PDF created! XML document converted successfully with black text.`);
            conversionCompleted = true;
            progressArea.classList.add('hidden');
            convertBtn.disabled = true;
            convertAnotherBtn.classList.remove('hidden');
            
        } catch(error) {
            console.error('Error:', error);
            showToast('Error: ' + error.message, true);
            progressArea.classList.add('hidden');
            convertBtn.disabled = false;
        }
    });
    
    convertAnotherBtn.addEventListener('click', () => {
        resetToUploadArea();
    });
    
    resetToUploadArea();