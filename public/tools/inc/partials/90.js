
    let currentPage = 1;
    let pages = { 1: [] };
    let selectedElement = null;
    let elementIdCounter = 1;
    let dragOffsetX = 0, dragOffsetY = 0;
    let isDragging = false;

    function showToast(msg) {
        const toast = document.createElement('div');
        toast.className = 'toast success';
        toast.innerHTML = `<i class="fas fa-check-circle"></i><span>${msg}</span>`;
        document.getElementById('toastContainer').appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    function renderPage() {
        const canvas = document.getElementById('canvas');
        canvas.innerHTML = '';
        canvas.style.backgroundColor = document.getElementById('bgColor').value;
        
        const elements = pages[currentPage] || [];
        elements.forEach(el => {
            const div = document.createElement('div');
            div.className = `element element-${el.type}`;
            div.id = `elem_${el.id}`;
            div.style.position = 'absolute';
            div.style.left = el.x + 'px';
            div.style.top = el.y + 'px';
            div.style.width = el.w + 'px';
            div.style.height = el.h + 'px';
            
            if (el.type === 'text') {
                div.contentEditable = 'true';
                div.innerHTML = el.content;
                div.style.fontSize = el.fontSize + 'px';
                div.style.color = el.color;
                div.style.fontWeight = el.fontWeight || 'normal';
                div.style.fontFamily = 'Arial, sans-serif';
                div.style.padding = '5px';
                div.classList.add('element-text');
                div.addEventListener('blur', () => updateTextContent(el.id, div.innerHTML));
            } else if (el.type === 'image') {
                div.style.backgroundImage = `url(${el.src})`;
                div.style.backgroundSize = 'cover';
                div.style.backgroundPosition = 'center';
                div.classList.add('element-image');
            } else if (el.type === 'shape') {
                if (el.shapeType === 'rectangle') {
                    div.style.backgroundColor = el.color;
                } else if (el.shapeType === 'circle') {
                    div.style.backgroundColor = el.color;
                    div.style.borderRadius = '50%';
                } else if (el.shapeType === 'rounded') {
                    div.style.backgroundColor = el.color;
                    div.style.borderRadius = '12px';
                }
            }
            
            div.addEventListener('mousedown', (e) => startDrag(e, el.id));
            div.addEventListener('click', (e) => { e.stopPropagation(); selectElement(el.id); });
            canvas.appendChild(div);
        });
        
        updatePageTabs();
    }

    function addElement(el) {
        if (!pages[currentPage]) pages[currentPage] = [];
        pages[currentPage].push(el);
        renderPage();
        selectElement(el.id);
    }

    function addTextElement(content, fontSize, color) {
        const el = {
            id: elementIdCounter++,
            type: 'text',
            x: 100, y: 100, w: 200, h: 60,
            content: content,
            fontSize: fontSize,
            color: color,
            fontWeight: 'normal'
        };
        addElement(el);
        showToast('Text added');
    }

    function addShapeElement(shapeType, color) {
        const el = {
            id: elementIdCounter++,
            type: 'shape',
            shapeType: shapeType,
            x: 150, y: 150, w: 100, h: 100,
            color: color
        };
        addElement(el);
        showToast('Shape added');
    }

    function addImageFromFile(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const el = {
                    id: elementIdCounter++,
                    type: 'image',
                    x: 100, y: 100, w: 200, h: 200,
                    src: e.target.result
                };
                addElement(el);
                showToast('Image added');
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    function updateTextContent(id, newContent) {
        const elements = pages[currentPage] || [];
        const el = elements.find(e => e.id === id);
        if (el && el.type === 'text') el.content = newContent;
    }

    function selectElement(id) {
        if (selectedElement) {
            const prevDiv = document.getElementById(`elem_${selectedElement.id}`);
            if (prevDiv) prevDiv.classList.remove('selected');
        }
        const elements = pages[currentPage] || [];
        selectedElement = elements.find(e => e.id === id);
        if (selectedElement) {
            const div = document.getElementById(`elem_${selectedElement.id}`);
            if (div) div.classList.add('selected');
            updatePropertiesPanel();
        }
    }

    function updatePropertiesPanel() {
        if (!selectedElement) {
            document.getElementById('noSelectionMsg').style.display = 'block';
            document.getElementById('propControls').style.display = 'none';
            return;
        }
        document.getElementById('noSelectionMsg').style.display = 'none';
        document.getElementById('propControls').style.display = 'block';
        document.getElementById('propX').value = selectedElement.x;
        document.getElementById('propY').value = selectedElement.y;
        document.getElementById('propW').value = selectedElement.w;
        document.getElementById('propH').value = selectedElement.h;
        if (selectedElement.type === 'text') {
            document.getElementById('propFontSize').style.display = 'block';
            document.getElementById('propColor').style.display = 'block';
            document.getElementById('propFontSize').value = selectedElement.fontSize;
            document.getElementById('propColor').value = selectedElement.color;
        } else {
            document.getElementById('propFontSize').style.display = 'none';
            document.getElementById('propColor').style.display = 'none';
        }
    }

    function startDrag(e, id) {
        e.preventDefault();
        const elements = pages[currentPage] || [];
        const el = elements.find(e => e.id === id);
        if (!el) return;
        selectElement(id);
        dragOffsetX = e.clientX - el.x;
        dragOffsetY = e.clientY - el.y;
        isDragging = true;
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }

    function onMouseMove(e) {
        if (!isDragging || !selectedElement) return;
        selectedElement.x = e.clientX - dragOffsetX;
        selectedElement.y = e.clientY - dragOffsetY;
        selectedElement.x = Math.max(0, Math.min(selectedElement.x, 750 - selectedElement.w));
        selectedElement.y = Math.max(0, Math.min(selectedElement.y, 950 - selectedElement.h));
        renderPage();
        selectElement(selectedElement.id);
    }

    function onMouseUp() {
        isDragging = false;
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
    }

    function deleteSelected() {
        if (!selectedElement) return;
        pages[currentPage] = pages[currentPage].filter(e => e.id !== selectedElement.id);
        selectedElement = null;
        renderPage();
        showToast('Element deleted');
    }

    function bringToFront() {
        if (!selectedElement) return;
        const elements = pages[currentPage];
        const index = elements.findIndex(e => e.id === selectedElement.id);
        if (index !== -1) {
            elements.push(elements.splice(index, 1)[0]);
            renderPage();
            selectElement(selectedElement.id);
        }
    }

    function sendToBack() {
        if (!selectedElement) return;
        const elements = pages[currentPage];
        const index = elements.findIndex(e => e.id === selectedElement.id);
        if (index !== -1) {
            elements.unshift(elements.splice(index, 1)[0]);
            renderPage();
            selectElement(selectedElement.id);
        }
    }

    function addNewPage() {
        const newPageNum = Object.keys(pages).length + 1;
        pages[newPageNum] = [];
        currentPage = newPageNum;
        renderPage();
        showToast(`Page ${newPageNum} added`);
    }

    function switchPage(pageNum) {
        currentPage = pageNum;
        selectedElement = null;
        renderPage();
    }

    function updatePageTabs() {
        const container = document.getElementById('pageTabs');
        container.innerHTML = '';
        Object.keys(pages).forEach(p => {
            const btn = document.createElement('button');
            btn.className = 'tool-btn';
            btn.innerHTML = `<i class="fas fa-file"></i> Page ${p}`;
            btn.style.fontSize = '0.7rem';
            btn.onclick = () => switchPage(parseInt(p));
            if (parseInt(p) === currentPage) btn.style.background = '#dc2626';
            container.appendChild(btn);
        });
    }

    function clearCanvas() {
        if (confirm('Clear all elements on this page?')) {
            pages[currentPage] = [];
            selectedElement = null;
            renderPage();
            showToast('Page cleared');
        }
    }

    async function exportToPDF() {
        const canvasDiv = document.getElementById('canvas');
        const originalBg = canvasDiv.style.backgroundColor;
        canvasDiv.style.backgroundColor = document.getElementById('bgColor').value;
        
        document.getElementById('loadingOverlay').style.display = 'flex';
        
        try {
            const opt = {
                margin: [0, 0, 0, 0],
                filename: `pdf_design_${Date.now()}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, logging: false },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };
            await html2pdf().set(opt).from(canvasDiv).save();
            showToast('PDF exported successfully!');
        } catch (err) {
            showToast('Error: ' + err.message);
        }
        
        document.getElementById('loadingOverlay').style.display = 'none';
    }

    // Property panel listeners
    document.getElementById('propX').addEventListener('change', (e) => {
        if (selectedElement) { selectedElement.x = parseInt(e.target.value); renderPage(); selectElement(selectedElement.id); }
    });
    document.getElementById('propY').addEventListener('change', (e) => {
        if (selectedElement) { selectedElement.y = parseInt(e.target.value); renderPage(); selectElement(selectedElement.id); }
    });
    document.getElementById('propW').addEventListener('change', (e) => {
        if (selectedElement) { selectedElement.w = parseInt(e.target.value); renderPage(); selectElement(selectedElement.id); }
    });
    document.getElementById('propH').addEventListener('change', (e) => {
        if (selectedElement) { selectedElement.h = parseInt(e.target.value); renderPage(); selectElement(selectedElement.id); }
    });
    document.getElementById('propFontSize').addEventListener('change', (e) => {
        if (selectedElement && selectedElement.type === 'text') { selectedElement.fontSize = parseInt(e.target.value); renderPage(); selectElement(selectedElement.id); }
    });
    document.getElementById('propColor').addEventListener('change', (e) => {
        if (selectedElement && selectedElement.type === 'text') { selectedElement.color = e.target.value; renderPage(); selectElement(selectedElement.id); }
    });
    document.getElementById('bgColor').addEventListener('change', () => {
        renderPage();
    });

    // Image upload
    document.getElementById('imageUploadArea').addEventListener('click', () => document.getElementById('imageInput').click());
    document.getElementById('imageInput').addEventListener('change', (e) => {
        if (e.target.files[0]) addImageFromFile(e.target.files[0]);
    });

    // Clear selection on canvas click
    document.getElementById('canvas').addEventListener('click', (e) => {
        if (e.target === document.getElementById('canvas')) {
            if (selectedElement) {
                const prevDiv = document.getElementById(`elem_${selectedElement.id}`);
                if (prevDiv) prevDiv.classList.remove('selected');
                selectedElement = null;
                updatePropertiesPanel();
            }
        }
    });

    // Initialize
    pages[1] = [];
    addTextElement('Welcome to PDF Builder Studio', 28, '#dc2626');
    addTextElement('Double-click text to edit. Drag elements anywhere.', 14, '#555555');
    addShapeElement('rectangle', '#fee2e2');
    
    // Adjust shape position
    setTimeout(() => {
        const shape = pages[1].find(e => e.type === 'shape');
        if (shape) { shape.y = 200; shape.w = 750; shape.h = 2; renderPage(); }
        const text2 = pages[1].find(e => e.type === 'text' && e.content.includes('Double-click'));
        if (text2) { text2.y = 80; renderPage(); }
    }, 100);