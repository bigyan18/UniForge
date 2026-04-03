import fs from 'fs';
import pdf from 'pdf-parse/lib/pdf-parse.js';

const pdfPath = 'e:\\stankinRoutine\\ИДБ-25-05(01) (2) (1) (2).pdf';

async function extractText() {
  const dataBuffer = fs.readFileSync(pdfPath);
  const data = await pdf(dataBuffer);
  console.log(data.text);
}

extractText().catch(console.error);
