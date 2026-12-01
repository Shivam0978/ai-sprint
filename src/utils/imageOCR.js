/**
 * Client-side OCR text extraction for image resumes (.png, .jpg, .jpeg, .webp)
 * using lazy-loaded Tesseract.js.
 */

/**
 * Extract readable text from an image File using Tesseract.js OCR.
 *
 * @param {File} file
 * @param {Function} onProgress
 * @returns {Promise<{ text: string, confidence: number | null }>}
 */
export async function extractTextFromImage(file, onProgress) {
  if (!file || file.size === 0) {
    throw new Error('The uploaded image file is empty.');
  }

  onProgress?.({ progress: 5, message: 'Initializing local OCR engine...' });

  const Tesseract = await import('tesseract.js');
  const createWorker = Tesseract.createWorker || Tesseract.default?.createWorker;

  let worker = null;
  let objectUrl = null;

  try {
    objectUrl = URL.createObjectURL(file);

    if (typeof createWorker === 'function') {
      worker = await createWorker('eng', 1, {
        logger: (info) => {
          if (!info) return;
          if (info.status === 'recognizing text' && typeof info.progress === 'number') {
            const pct = Math.min(98, Math.max(20, 20 + Math.round(info.progress * 78)));
            onProgress?.({
              progress: pct,
              message: `Recognizing text via OCR (${Math.round(info.progress * 100)}%)...`,
            });
          } else if (info.status) {
            onProgress?.({
              progress: 15,
              message: `OCR setup: ${info.status}...`,
            });
          }
        },
      });

      const { data } = await worker.recognize(objectUrl);
      const extractedText = (data?.text || '').trim();

      onProgress?.({ progress: 100, message: 'OCR complete' });

      if (!extractedText || extractedText.replace(/\s+/g, '').length < 5) {
        throw new Error(
          'No readable text could be detected in this image. Please upload a clearer, higher-contrast image or paste your resume text manually.'
        );
      }

      return {
        text: extractedText,
        confidence: typeof data?.confidence === 'number' ? Math.round(data.confidence) : null,
      };
    }

    // Fallback to Tesseract.recognize if createWorker is unavailable
    const recognize = Tesseract.recognize || Tesseract.default?.recognize;
    if (typeof recognize !== 'function') {
      throw new Error('OCR engine failed to initialize in this browser.');
    }

    const { data } = await recognize(objectUrl, 'eng', {
      logger: (info) => {
        if (info?.status === 'recognizing text' && typeof info.progress === 'number') {
          onProgress?.({
            progress: Math.min(98, 20 + Math.round(info.progress * 78)),
            message: `Recognizing text via OCR (${Math.round(info.progress * 100)}%)...`,
          });
        }
      },
    });

    const extractedText = (data?.text || '').trim();
    onProgress?.({ progress: 100, message: 'OCR complete' });

    if (!extractedText || extractedText.replace(/\s+/g, '').length < 5) {
      throw new Error(
        'No readable text could be detected in this image. Please upload a clearer image or paste your resume text manually.'
      );
    }

    return {
      text: extractedText,
      confidence: typeof data?.confidence === 'number' ? Math.round(data.confidence) : null,
    };
  } catch (err) {
    if (err?.message?.includes('No readable text')) {
      throw err;
    }
    throw new Error(
      err?.message || 'Failed to read text from image. Please check that the image is valid and contains readable text.'
    );
  } finally {
    if (worker && typeof worker.terminate === 'function') {
      try {
        await worker.terminate();
      } catch {
        // Ignore worker cleanup errors
      }
    }
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}
