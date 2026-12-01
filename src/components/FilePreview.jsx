import { useEffect, useMemo } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileImage,
  FileText,
  FileType,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { formatFileSize } from '../utils/textExtractor.js';

export default function FilePreview({
  fileInfo,
  extractionState,
  onRemove,
  onReplaceClick,
}) {
  const previewUrl = useMemo(() => {
    if (!fileInfo?.file) return null;
    if (fileInfo.kind === 'image' || fileInfo.kind === 'pdf') {
      return URL.createObjectURL(fileInfo.file);
    }
    return null;
  }, [fileInfo]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!fileInfo) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 text-center">
        <p className="text-xs font-medium text-slate-500">
          No file uploaded yet. Upload a PDF, image, or TXT file—or paste text directly.
        </p>
      </div>
    );
  }

  const { status, progress, message, error } = extractionState;

  const KindIcon =
    fileInfo.kind === 'image'
      ? FileImage
      : fileInfo.kind === 'pdf'
        ? FileType
        : FileText;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      {/* File Metadata Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <KindIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900" title={fileInfo.name}>
              {fileInfo.name}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
              <span className="uppercase">{fileInfo.kind}</span>
              <span>•</span>
              <span>{formatFileSize(fileInfo.size)}</span>
              {fileInfo.pageCount ? (
                <>
                  <span>•</span>
                  <span>
                    {fileInfo.pageCount} {fileInfo.pageCount === 1 ? 'page' : 'pages'}
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onReplaceClick && (
            <button
              type="button"
              onClick={onReplaceClick}
              disabled={status === 'extracting'}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
              title="Replace uploaded file"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Replace</span>
            </button>
          )}
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              disabled={status === 'extracting'}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50"
              title="Remove uploaded file"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>

      {/* Extraction Status & Progress */}
      <div className="mt-3">
        {status === 'extracting' && (
          <div className="rounded-lg bg-indigo-50/80 p-3">
            <div className="flex items-center justify-between text-xs font-medium text-indigo-800">
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {message || 'Extracting text locally...'}
              </span>
              <span>{progress}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-indigo-200">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${Math.max(5, progress)}%` }}
              />
            </div>
          </div>
        )}

        {status === 'success' && (
          <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{message || 'Text extracted locally. You can edit it below before analyzing.'}</span>
          </div>
        )}

        {status === 'error' && error && (
          <div className="flex items-start gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Visual Document / Image Preview */}
      {previewUrl && fileInfo.kind === 'image' && (
        <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          <div className="border-b border-slate-200 bg-slate-100/70 px-3 py-1.5 text-[11px] font-semibold text-slate-600">
            Image Preview (Processed locally via OCR)
          </div>
          <img
            src={previewUrl}
            alt={`Preview of ${fileInfo.name}`}
            className="max-h-56 w-full object-contain p-2"
          />
        </div>
      )}

      {previewUrl && fileInfo.kind === 'pdf' && (
        <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100/70 px-3 py-1.5 text-[11px] font-semibold text-slate-600">
            <span>PDF Document Preview</span>
            {fileInfo.pageCount ? <span>{fileInfo.pageCount} page(s)</span> : null}
          </div>
          <iframe
            src={previewUrl}
            title={`PDF preview of ${fileInfo.name}`}
            className="h-52 w-full bg-white"
          />
        </div>
      )}
    </div>
  );
}
