import { AlertCircle, FileSearch, KeyRound, Loader2, ShieldCheck, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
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
      title="Static Android APK Security Inspector"
      subtitle="Extracts manifest metadata, permissions, cryptographic hashes, and archive indicators in memory without executing binaries."
      action={<StatusBadge tone="active">Phase 5 · Static Only</StatusBadge>}
    >
      {!user ? (
        <div className="space-y-4 rounded-lg border border-amber-500/25 bg-amber-500/5 p-4">
          <div className="flex items-start gap-3">
            <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-slate-100">
                Sign in required for static APK inspection &amp; report history
              </p>
              <p className="text-xs leading-relaxed text-slate-300">
                APK uploads and saved Firestore security reports are authenticated and isolated per
                user UID. Sign in on the Profile page to inspect an APK package.
              </p>
            </div>
          </div>
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-medium text-slate-950 transition-colors hover:bg-cyan-400"
          >
            Go to Profile &amp; Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
              isDragging
                ? 'border-cyan-400 bg-cyan-500/10'
                : 'border-slate-700/80 bg-[#070B14] hover:border-slate-600'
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
            <Upload className="mx-auto h-7 w-7 text-cyan-400" />
            <p className="mt-2.5 text-sm font-medium text-slate-200">
              Drag and drop an Android <code className="font-mono text-cyan-300">.apk</code> file,
              or{' '}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-cyan-300 underline underline-offset-4 hover:text-cyan-200"
              >
                browse local files
              </button>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Maximum upload size: 20 MB · Validated by ZIP header (<code className="font-mono text-slate-300">PK</code>) · Never executed
            </p>

            {selectedFile && (
              <div className="mx-auto mt-4 flex max-w-lg items-center justify-between gap-3 rounded-lg border border-cyan-500/30 bg-[#0E1422] px-3.5 py-2.5 text-left">
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs text-slate-100">{selectedFile.name}</p>
                  <p className="text-[11px] text-slate-400">{formatBytes(selectedFile.size)}</p>
                </div>
                <button
                  type="button"
                  onClick={handleClearFile}
                  className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                  aria-label="Remove selected APK file"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-slate-800 bg-[#090E1A] p-3 text-xs text-slate-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
            <p>
              <strong>Zero-Execution Guarantee:</strong> Uploaded packages are parsed strictly in
              memory for archive structure, SHA-256 hash, manifest metadata, and declared
              permissions—never installed, emulated, or executed.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={saveToHistory}
                onChange={(e) => setSaveToHistory(e.target.checked)}
                className="h-4 w-4 rounded border-slate-700 bg-[#070B14] accent-cyan-500"
              />
              Save static inspection report to my Firestore history
            </label>

            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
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
              className="flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <p>{displayedError}</p>
            </div>
          )}
        </form>
      )}
    </SectionCard>
  );
}
