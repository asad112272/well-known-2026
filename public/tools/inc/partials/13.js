
    // Initialize Quill Editor
    const quill = new Quill('#editor', {
        theme: 'snow',
        modules: {
            toolbar: [
                [{ 'header': [1, 2, 3, false] }],
                ['bold', 'italic', 'underline', 'strike'],
                [{ 'color': [] }, { 'background': [] }],
                [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                [{ 'align': [] }],
                ['link', 'image'],
                ['clean']
            ]
        },
        placeholder: 'Start designing your content here...'
    });

    const preview = document.getElementById('preview');

    // Live Preview
    quill.on('text-change', () => {
        preview.innerHTML = quill.root.innerHTML;
    });

    // Export to PDF - Enhanced Version
    async function exportToPDF() {
        const content = document.getElementById('preview');
        if (!content.innerHTML.trim()) {
            alert("Please add some content first!");
            return;
        }

        const pageSize = document.getElementById('pageSize').value;
        const orientation = document.getElementById('orientation').value;
        const margin = parseInt(document.getElementById('margin').value) || 25;

        const toast = showToast("Generating clean PDF...", false);

        try {
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF({
                orientation: orientation,
                unit: 'pt',
                format: pageSize.toUpperCase()
            });

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const marginPt = margin * 2.83465;

            // Clean rendering without border
            const canvas = await html2canvas(content, {
                scale: 2.2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                logging: false,
                width: content.offsetWidth
            });

            const imgData = canvas.toDataURL('image/jpeg', 0.88); // Good balance between quality and size

            const availableWidth = pdfWidth - 2 * marginPt;
            const availableHeight = pdfHeight - 2 * marginPt;

            // Scale to fit properly without cutoff
            const ratio = Math.min(availableWidth / canvas.width, availableHeight / canvas.height);
            const imgWidth = canvas.width * ratio;
            const imgHeight = canvas.height * ratio;

            const x = (pdfWidth - imgWidth) / 2;
            const y = (pdfHeight - imgHeight) / 2;

            pdf.addImage(imgData, 'JPEG', x, y, imgWidth, imgHeight);

            pdf.save('document.pdf');
            showToast("✅ Clean PDF downloaded successfully!", false);

        } catch (err) {
            console.error(err);
            showToast("❌ Failed to generate PDF", true);
        }
    }

    function showToast(msg, isError) {
        const toast = document.createElement('div');
        toast.style.position = 'fixed';
        toast.style.bottom = '30px';
        toast.style.right = '30px';
        toast.style.background = isError ? '#ef4444' : '#1f2937';
        toast.style.color = 'white';
        toast.style.padding = '14px 26px';
        toast.style.borderRadius = '50px';
        toast.style.zIndex = '1000';
        toast.textContent = msg;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    // Initial message
    setTimeout(() => {
        showToast("Editor ready • Enhanced PDF output");
    }, 800);