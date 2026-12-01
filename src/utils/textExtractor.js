/**
 * Client-side text extraction utilities for PDF, TXT, and Image files.
 * All processing happens locally in the browser; no files are sent to any server.
 */

import { extractTextFromImage } from './imageOCR.js';

export const SUPPORTED_EXTENSIONS = ['.pdf', '.txt', '.png', '.jpg', '.jpeg', '.webp'];
export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB safeguard

/**
 * Determine normalized file kind from File object.
 *
 * @param {File} file
 * @returns {'pdf'|'txt'|'image'|'unsupported'}
 */
export function detectFileKind(file) {
  if (!file || !file.name) return 'unsupported';
  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();

  if (type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
  if (type === 'text/plain' || name.endsWith('.txt')) return 'txt';
  if (
    type === 'image/png' ||
    type === 'image/jpeg' ||
    type === 'image/webp' ||
    name.endsWith('.png') ||
    name.endsWith('.jpg') ||
    name.endsWith('.jpeg') ||
    name.endsWith('.webp')
  ) {
    return 'image';
  }
  return 'unsupported';
}

/**
 * Format bytes into human-readable file size string.
 *
 * @param {number} bytes
 * @returns {string}
 */
export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, idx);
  return `${value.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

/**
 * Extract text from a plain text (.txt) file using File.text().
 *
 * @param {File} file
 * @param {Function} onProgress
 * @returns {Promise<{ text: string, pageCount: number | null }>}
 */
async function extractTextFromTxt(file, onProgress) {
  onProgress?.({ progress: 35, message: 'Reading plain text file...' });
  const text = await file.text();
  onProgress?.({ progress: 100, message: 'Text file loaded' });

  if (!text || !text.trim()) {
    throw new Error('The uploaded text file is empty or contains only whitespace.');
  }

  return { text: text.trim(), pageCount: null };
}

/**
 * Extract text from a PDF file using lazy-loaded pdfjs-dist.
 *
 * @param {File} file
 * @param {Function} onProgress
 * @returns {Promise<{ text: string, pageCount: number }>}
 */
async function extractTextFromPdf(file, onProgress) {
  onProgress?.({ progress: 10, message: 'Loading PDF parser...' });

  const pdfjsLib = await import('pdfjs-dist');
  try {
    const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
  } catch {
    // Fallback if worker URL import path differs in environment
  }

  onProgress?.({ progress: 20, message: 'Reading PDF bytes...' });
  const arrayBuffer = await file.arrayBuffer();

  if (!arrayBuffer || arrayBuffer.byteLength === 0) {
    throw new Error('The uploaded PDF file appears to be empty.');
  }

  let pdfDocument;
  try {
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    pdfDocument = await loadingTask.promise;
  } catch (err) {
    if (err?.name === 'PasswordException') {
      throw new Error('This PDF is password-protected. Please upload an unlocked PDF or paste the text manually.');
    }
    throw new Error('Could not parse this PDF file. It may be corrupted or not a valid PDF document.');
  }

  const totalPages = pdfDocument.numPages || 0;
  if (totalPages === 0) {
    throw new Error('This PDF document has no pages.');
  }

  const pageTexts = [];
  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const pct = 25 + Math.round((pageNum / totalPages) * 70);
    onProgress?.({
      progress: pct,
      message: `Extracting text from page ${pageNum} of ${totalPages}...`,
    });

    const page = await pdfDocument.getPage(pageNum);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);

    if (strings.length > 0) {
      pageTexts.push(strings.join(' '));
    }
  }

  const combinedText = pageTexts.join('\n\n').trim();
  onProgress?.({ progress: 100, message: 'PDF text extraction complete' });

  if (!combinedText) {
    throw new Error(
      'No selectable text was found in this PDF (it may be a scanned image-only PDF). Please upload an image/screenshot for OCR or paste your resume text.'
    );
  }

  return { text: combinedText, pageCount: totalPages };
}

/**
 * Validate and extract text from an uploaded resume file (.pdf, .txt, .png, .jpg, .jpeg, .webp).
 *
 * @param {File} file
 * @param {Function} onProgress
 * @returns {Promise<{ text: string, kind: string, pageCount: number | null }>}
 */
export async function extractResumeFromFile(file, onProgress) {
  if (!file) {
    throw new Error('No file was selected.');
  }

  const kind = detectFileKind(file);
  if (kind === 'unsupported') {
    throw new Error(
      `Unsupported file format ("${file.name}"). Please upload a PDF (.pdf), Image (.png, .jpg, .jpeg, .webp), or Plain Text (.txt) file.`
    );
  }

  if (file.size === 0) {
    throw new Error(`The file "${file.name}" is empty (0 bytes). Please select a valid resume file.`);
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(
      `The file "${file.name}" (${formatFileSize(file.size)}) exceeds the 15 MB browser processing limit.`
    );
  }

  if (kind === 'txt') {
    const result = await extractTextFromTxt(file, onProgress);
    return { ...result, kind };
  }

  if (kind === 'pdf') {
    const result = await extractTextFromPdf(file, onProgress);
    return { ...result, kind };
  }

  // Image OCR
  const ocrResult = await extractTextFromImage(file, onProgress);
  return { text: ocrResult.text, pageCount: null, kind };
}
