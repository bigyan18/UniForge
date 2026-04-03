import fs from 'fs';

const pdfPath = 'e:\\stankinRoutine\\ИДБ-25-05(01) (2) (1) (2).pdf';

async function testExtraction() {
    try {
        const fileBuffer = fs.readFileSync(pdfPath);
        const data = new Uint8Array(fileBuffer);
        
        const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs').catch(() => import('pdfjs-dist/legacy/build/pdf.js'));

        const loadingTask = pdfjsLib.getDocument({ data, disableFontFace: true, standardFontDataUrl: '' });
        const pdf = await loadingTask.promise;
        
        let text = '';
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            text += textContent.items.map((item) => item.str).join(' ') + '\n';
        }
        console.log("SUCCESS length:", text.length);
    } catch (e) {
        console.error("FAILED", e);
    }
}

testExtraction();
