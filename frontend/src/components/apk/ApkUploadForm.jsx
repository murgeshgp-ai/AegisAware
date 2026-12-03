import { AlertCircle, FileSearch, Loader2, PackageCheck, ShieldCheck, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { AuthGateBanner } from '../ui/AuthGateBanner';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

const MAX_APK_BYTES = 20 * 1024 * 1024;

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ApkUploadForm({ user, onAnalyze, isAnalyzing, error }) {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [saveToHistory, setSaveToHistory] = useState(true);
  const [validationError, setValidationError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  function validateAndSelect(file) {
    setValidationError('');
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!file.name.toLowerCase().endsWith('.apk')) {
      setSelectedFile(null);
      setValidationError('Only Android .apk package files are accepted.');
      return;
    }

    if (file.size === 0) {
      setSelectedFile(null);
      setValidationError('The selected file is empty.');
      return;
    }

    if (file.size > MAX_APK_BYTES) {
      setSelectedFile(null);
      setValidationError('APK exceeds the 20 MB static inspection size limit.');
      return;
    }

    setSelectedFile(file);
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0] || null;
    validateAndSelect(file);
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0] || null;
    validateAndSelect(file);
  }

  function handleSubmit(event) {
    event.preventDefault();
    setValidationError('');

    if (!selectedFile) {
      setValidationError('Select an Android .apk file before running static inspection.');
      return;
    }

    onAnalyze({ file: selectedFile, saveToHistory });
  }

  function handleClearFile() {
    setSelectedFile(null);
    setValidationError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  const displayedError = validationError || error;

  return (
    <SectionCard
      title="Static Android APK Inspector"
      subtitle="Extracts manifest metadata, declared permissions, cryptographic hashes, and archive indicators in memory without executing binaries."
      action={
        <StatusBadge tone="primary" dot>
          Static Only
        </StatusBadge>
      }
    >
      {!user ? (
        <AuthGateBanner
          title="Sign in required for static APK inspection"
          description="APK file uploads and saved Firestore inspection reports are authenticated per user UID. Sign in on the Profile page to audit an Android package."
        />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-2xl border-2 border-dashed p-7 text-center transition-all duration-150 ${
              isDragging
                ? 'border-[#6865D9] bg-[#F0F0FD]'
                : 'border-[#D5D8E8] bg-[#F9FAFD] hover:border-[#6865D9]/50 hover:bg-[#F5F5FE]/60'
            }`}
          >
            <input
              ref={fileInputRef}
              id="apk-file-input"
              type="file"
              accept=".apk,application/vnd.android.package-archive"
              onChange={handleFileChange}
              className="sr-only"
            />
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF0FD] text-[#6865D9]">
              <Upload className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#252943]">
              Drag and drop an Android{' '}
              <code className="rounded bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-xs text-[#6865D9]">
                .apk
              </code>{' '}
              package, or{' '}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="font-semibold text-[#6865D9] underline decoration-[#6865D9]/40 underline-offset-4 hover:text-[#5753C9]"
              >
                browse files
              </button>
            </p>
            <p className="mt-1.5 text-xs text-[#777B91]">
              Max file size 20 MB · Validated by ZIP header (<code className="font-mono text-[#252943]">PK</code>) · Strictly static
            </p>

            {selectedFile && (
              <div className="mx-auto mt-5 flex max-w-lg items-center justify-between gap-3 rounded-xl border border-[#6865D9]/35 bg-[#FFFFFF] px-4 py-3 text-left shadow-xs">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0F0FD] text-[#6865D9]">
                    <PackageCheck className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-semibold text-[#252943]">
                      {selectedFile.name}
                    </p>
                    <p className="text-[11px] text-[#777B91]">{formatBytes(selectedFile.size)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClearFile}
                  className="rounded-lg p-1.5 text-[#777B91] transition-colors hover:bg-[#FDF0F0] hover:text-[#992D2D]"
                  aria-label="Remove selected APK file"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-[#83CDB1]/70 bg-[#EAF8F2] p-3.5 text-xs text-[#252943]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1B654B]" />
            <p className="leading-relaxed">
              <strong className="font-semibold text-[#1B654B]">Zero-Execution Guarantee:</strong>{' '}
              Uploaded packages are parsed strictly in memory for archive structure, SHA-256 hash,
              manifest metadata, and permissions—never installed, emulated, or run.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#5A5E75]">
              <input
                type="checkbox"
                checked={saveToHistory}
                onChange={(e) => setSaveToHistory(e.target.checked)}
                className="h-4 w-4 rounded border-[#DDE0EE] accent-[#6865D9]"
              />
              Save static report to my Firestore history
            </label>

            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#6865D9] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#5753C9] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Inspecting APK...
                </>
              ) : (
                <>
                  <FileSearch className="h-4 w-4" />
                  Run Static Inspection
                </>
              )}
            </button>
          </div>

          {displayedError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#E88787]/65 bg-[#FDF0F0] p-3.5 text-xs text-[#992D2D]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{displayedError}</p>
            </div>
          )}
        </form>
      )}
    </SectionCard>
  );
}
