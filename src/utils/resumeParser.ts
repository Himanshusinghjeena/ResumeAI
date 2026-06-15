/**
 * resumeParser.ts
 * Resume text extraction from PDF and DOCX files.
 */

export async function extractTextFromPDF(file: File): Promise<string> {
  const pdfjsLib = await import('pdfjs-dist');

  // Set worker source
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer, enableXfa: true }).promise;

  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();

    // Extract link annotations from this page
    const pageLinks: Array<{ x: number; y: number; url: string }> = [];
    try {
      const annotations = await page.getAnnotations();
      for (const annot of annotations) {
        const a = annot as any;
        if (a.subtype === 'Link' && a.url) {
          pageLinks.push({
            x: a.rect[0],
            y: a.rect[1],
            url: a.url.startsWith('http') ? a.url : 'https://' + a.url,
          });
        }
      }
    } catch {
      // getAnnotations may fail on some PDFs — continue gracefully
    }

    let lastY = -1;
    let lineText = '';
    const matchedLinkIndices = new Set<number>();

    for (const item of textContent.items) {
      const typedItem = item as any;
      if (typedItem.str === undefined) continue;

      const currentY = typedItem.transform[5];

      if (lastY !== -1 && Math.abs(currentY - lastY) > 5) {
        const trimmedLine = lineText.trim();
        if (trimmedLine) {
          // Check if any link annotation overlaps with this text line
          let matchedUrl = '';
          for (let li = 0; li < pageLinks.length; li++) {
            if (matchedLinkIndices.has(li)) continue;
            const link = pageLinks[li];
            // Try exact Y match first
            if (Math.abs(link.y - lastY) < 10) {
              matchedUrl = link.url;
              matchedLinkIndices.add(li);
              break;
            }
            // Try position-independent keyword match: if the line and URL share keywords
            const lineLower = trimmedLine.toLowerCase();
            const urlLower = link.url.toLowerCase();
            if (
              (lineLower.includes('github') && urlLower.includes('github.com')) ||
              (lineLower.includes('linkedin') && urlLower.includes('linkedin.com')) ||
              (lineLower.includes('portfolio') && !urlLower.includes('linkedin') && !urlLower.includes('github')) ||
              (lineLower.includes('website') && !urlLower.includes('linkedin') && !urlLower.includes('github')) ||
              (lineLower.includes('blog') && !urlLower.includes('linkedin') && !urlLower.includes('github'))
            ) {
              matchedUrl = link.url;
              matchedLinkIndices.add(li);
              break;
            }
          }
          // If line already contains the URL (e.g. printed in resume), don't duplicate
          if (matchedUrl && !trimmedLine.includes(matchedUrl)) {
            fullText += trimmedLine + ' [' + matchedUrl + ']\n';
          } else {
            fullText += trimmedLine + '\n';
          }
        }
        lineText = '';
      }

      lineText += typedItem.str + ' ';
      lastY = currentY;
    }

    if (lineText.trim()) {
      fullText += lineText.trim() + '\n';
    }

    // Append any unmatched link annotations at the end of the page
    for (let li = 0; li < pageLinks.length; li++) {
      if (!matchedLinkIndices.has(li)) {
        const link = pageLinks[li];
        fullText += '[' + link.url + ']\n';
      }
    }

    if (i < pdf.numPages) {
      fullText += '\n';
    }
  }

  return fullText.trim();
}

export async function extractTextFromDOCX(file: File): Promise<string> {
  const mammoth = await import('mammoth');
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value.trim();
}

export async function extractText(file: File): Promise<string> {
  const extension = file.name.split('.').pop()?.toLowerCase();

  if (extension === 'pdf') {
    return extractTextFromPDF(file);
  } else if (extension === 'docx' || extension === 'doc') {
    return extractTextFromDOCX(file);
  }

  throw new Error('Unsupported file format. Please upload PDF or DOCX files.');
}
