const TEXT_EXTENSIONS = [
  '.txt',
  '.md',
  '.markdown',
  '.tex',
  '.latex',
  '.html',
  '.htm',
  '.csv',
  '.json',
  '.log',
];

export const acceptedFileTypes = [
  ...TEXT_EXTENSIONS,
  '.pdf',
  'text/plain',
  'text/markdown',
  'text/html',
  'application/pdf',
].join(',');

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot >= 0 ? name.slice(dot).toLowerCase() : '';
}

export function isAcceptedFile(file: File): boolean {
  const extension = extensionOf(file.name);
  return extension === '.pdf' || TEXT_EXTENSIONS.includes(extension);
}

export function fileTitle(file: File): string {
  return file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Untitled';
}

async function extractPdfText(file: File): Promise<string> {
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('That PDF is over 20 MB. Try a smaller file or paste the text.');
  }

  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;

  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: buffer });
  const document = await loadingTask.promise;
  const pages: string[] = [];
  const pageCount = Math.min(document.numPages, 200);

  try {
    for (let index = 1; index <= pageCount; index += 1) {
      const page = await document.getPage(index);
      const content = await page.getTextContent();
      const text = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .filter((value) => value.trim().length > 0)
        .join(' ');
      if (text) pages.push(text);
    }
  } finally {
    await loadingTask.destroy();
  }

  if (pages.length === 0) {
    throw new Error('No selectable text was found in that PDF. It may be a scan.');
  }

  return pages.join('\n\n');
}

/**
 * Read a local file. PDFs use a lazily loaded PDF.js worker; every other
 * supported format is plain text. Nothing is uploaded anywhere.
 */
export async function readDocumentFile(file: File): Promise<string> {
  if (!isAcceptedFile(file)) {
    throw new Error('That file type is not supported here. Try PDF, TXT, Markdown, LaTeX, HTML, CSV, or JSON.');
  }

  const extension = extensionOf(file.name);
  if (extension === '.pdf') return extractPdfText(file);

  if (file.size > 4 * 1024 * 1024) {
    throw new Error('That text file is over 4 MB. Try a smaller file or paste the text.');
  }

  const text = await file.text();
  if (!text.trim()) throw new Error('That file is empty.');
  return text;
}
