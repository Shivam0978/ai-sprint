import { useRef, useState } from 'react';
import {
  AlertCircle,
  ClipboardPaste,
  FileUp,
  RotateCcw,
  UploadCloud,
} from 'lucide-react';
import { extractResumeFromFile } from '../utils/textExtractor.js';

export default function ResumeUpload({
  resumeText,
  onResumeTextChange,
  fileInfo,
  onFileInfoChange,
  extractionState,
  onExtractionStateChange,
  fileInputRef: externalInputRef,
}) {
  const internalInputRef = useRef(null);
  const inputRef = externalInputRef || internalInputRef;
  const [isDragging, setIsDragging] = useState(false);

  const processFile = async (file) => {
    if (!file) return;

    const baseInfo = {
      file,
      name: file.name,
      type: file.type || 'unknown',
      size: file.size,
      kind: file.name.toLowerCase().endsWith('.pdf')
        ? 'pdf'
        : file.name.toLowerCase().endsWith('.txt')
          ? 'txt'
          : 'image',
      pageCount: null,
    };

    onFileInfoChange(baseInfo);
    onExtractionStateChange({
      status: 'extracting',
      progress: 10,
      message: 'Starting local extraction...',
      error: null,
    });

    try {
      const result = await extractResumeFromFile(file, (prog) => {
        onExtractionStateChange({
          status: 'extracting',
          progress: prog.progress ?? 50,
          message: prog.message || 'Processing file...',
          error: null,
        });
      });

      onFileInfoChange({
        ...baseInfo,
        kind: result.kind,
        pageCount: result.pageCount,
      });

      onResumeTextChange(result.text);
      onExtractionStateChange({
        status: 'success',
        progress: 100,
        message:
          result.kind === 'image'
            ? 'OCR text recognized locally. Review and edit below if needed.'
            : result.kind === 'pdf'
              ? `Extracted text from ${result.pageCount} PDF page(s).`
              : 'Plain text resume loaded.',
        error: null,
      });
    } catch (err) {
      onExtractionStateChange({
        status: 'error',
        progress: 0,
        message: '',
        error: err?.message || 'Unable to extract text from this file.',
      });
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      processFile(selected);
    }
    // Reset input value so re-uploading the same filename works
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped) {
      processFile(dropped);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const wordCount = resumeText.trim()
    ? resumeText.trim().split(/\s+/).length
    : 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">1. Resume Input</h2>
          <p className="text-xs text-slate-500">
            Upload PDF, image (OCR), or TXT—or paste and edit your resume directly.
          </p>
        </div>

        {resumeText && (
          <button
            type="button"
            onClick={() => {
              onResumeTextChange('');
              onFileInfoChange(null);
              onExtractionStateChange({
                status: 'idle',
                progress: 0,
                message: '',
                error: null,
              });
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Clear Resume</span>
          </button>
        )}
      </div>

      {/* Drag and Drop Upload Area */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`mt-4 rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/70'
            : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/30'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt,.png,.jpg,.jpeg,.webp,application/pdf,text/plain,image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Upload resume file"
        />

        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
          <UploadCloud className="h-5 w-5" />
        </div>

        <p className="mt-3 text-sm font-semibold text-slate-800">
          Drag &amp; drop your resume here
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Supports <span className="font-medium text-slate-700">.pdf</span>,{' '}
          <span className="font-medium text-slate-700">.png / .jpg / .webp</span> (OCR), and{' '}
          <span className="font-medium text-slate-700">.txt</span> up to 15 MB
        </p>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={extractionState.status === 'extracting'}
          className="mt-3.5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-indigo-700 shadow-xs ring-1 ring-slate-200 transition-colors hover:bg-indigo-50 disabled:opacity-50"
        >
          <FileUp className="h-3.5 w-3.5" />
          <span>{fileInfo ? 'Replace Uploaded File' : 'Browse Files'}</span>
        </button>
      </div>

      {extractionState.status === 'error' && extractionState.error && !fileInfo && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{extractionState.error}</span>
        </div>
      )}

      {/* Editable Resume Textarea */}
      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="resume-text-editor"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700"
          >
            <ClipboardPaste className="h-3.5 w-3.5 text-indigo-600" />
            <span>Resume Text (Paste or Edit Extracted Content)</span>
          </label>
          <span className="text-[11px] text-slate-400">
            {wordCount} words • {resumeText.length.toLocaleString()} chars
          </span>
        </div>

        <textarea
          id="resume-text-editor"
          rows={9}
          value={resumeText}
          onChange={(e) => onResumeTextChange(e.target.value)}
          placeholder="Paste your resume content here, or upload a file above to extract text automatically..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
        />
      </div>
    </section>
  );
}
