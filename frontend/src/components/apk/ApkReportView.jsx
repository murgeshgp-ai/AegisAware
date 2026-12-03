import { AlertTriangle, CheckCircle2, Cpu, Info, Lock, ShieldAlert } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

function getRiskTone(riskLevel) {
  if (riskLevel === 'high_risk_indicators') return 'high';
  return 'caution';
}

function formatSize(bytes) {
  if (!bytes && bytes !== 0) return 'N/A';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatBoolean(val) {
  if (val === true) return 'true';
  if (val === false) return 'false';
  return 'Not specified';
}

export function ApkReportView({ report }) {
  if (!report) {
    return null;
  }

  const meta = report.metadata || {};
  const fileInfo = report.fileInfo || {};
  const permSummary = report.permissionSummary || {};

  return (
    <SectionCard
      title="Static APK Security Report"
      subtitle={`${fileInfo.fileName || 'APK Package'} · ${formatSize(fileInfo.fileSizeBytes)}`}
      action={
        <StatusBadge tone={getRiskTone(report.riskLevel)}>
          <ShieldAlert className="h-3.5 w-3.5" />
          {report.riskLabel}
        </StatusBadge>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-3.5">
            <p className="text-[11px] text-slate-400">Package Name</p>
            <p className="mt-1 font-mono text-xs text-slate-100 break-all">
              {meta.packageName || 'Unavailable'}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-3.5">
            <p className="text-[11px] text-slate-400">Application Label</p>
            <p className="mt-1 font-mono text-xs text-slate-100 break-all">
              {meta.applicationLabel || 'Unavailable / Resource Ref'}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-3.5">
            <p className="text-[11px] text-slate-400">Version</p>
            <p className="mt-1 font-mono text-xs text-slate-100">
              {meta.versionName || 'N/A'}{' '}
              {meta.versionCode ? `(code ${meta.versionCode})` : ''}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-3.5">
            <p className="text-[11px] text-slate-400">SDK Targets</p>
            <p className="mt-1 font-mono text-xs text-slate-100">
              minSdk: {meta.minSdkVersion ?? 'N/A'} · targetSdk: {meta.targetSdkVersion ?? 'N/A'}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-3.5">
            <p className="text-[11px] text-slate-400">Manifest Flags</p>
            <p className="mt-1 font-mono text-[11px] text-slate-200">
              debuggable: {formatBoolean(meta.debuggable)} · cleartext:{' '}
              {formatBoolean(meta.usesCleartextTraffic)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-3.5">
            <p className="text-[11px] text-slate-400">Archive Contents</p>
            <p className="mt-1 font-mono text-[11px] text-slate-200">
              {fileInfo.zipEntryCount ?? 0} entries · {fileInfo.dexFileCount ?? 0} DEX ·{' '}
              {meta.exportedComponentCount ?? 0} exported
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Cpu className="h-4 w-4 text-cyan-400" />
            Cryptographic Hashes &amp; Signature Artifacts
          </div>
          <dl className="mt-2.5 space-y-1.5 font-mono text-[11px] text-slate-300">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
              <dt className="text-slate-400">SHA-256:</dt>
              <dd className="break-all">{fileInfo.sha256}</dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
              <dt className="text-slate-400">MD5:</dt>
              <dd className="break-all">{fileInfo.md5}</dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
              <dt className="text-slate-400">Native ABIs:</dt>
              <dd>{fileInfo.nativeAbis?.length ? fileInfo.nativeAbis.join(', ') : 'None (DEX only)'}</dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
              <dt className="text-slate-400">v1 Signatures:</dt>
              <dd>
                {fileInfo.v1SignatureFiles?.length
                  ? fileInfo.v1SignatureFiles.join(', ')
                  : 'None in META-INF/ (may use v2/v3 signing block or be unsigned)'}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <h3 className="mb-2.5 text-xs font-semibold tracking-wider text-slate-300 uppercase">
            Static Security Findings ({report.findings?.length || 0})
          </h3>
          {report.findings && report.findings.length > 0 ? (
            <ul className="space-y-2.5">
              {report.findings.map((finding, idx) => (
                <li
                  key={`${finding.code}-${idx}`}
                  className="rounded-lg border border-slate-800 bg-[#090E1A] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">{finding.title}</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge tone="info">
                        {finding.evidenceType === 'detected_evidence'
                          ? 'Detected Evidence'
                          : finding.evidenceType === 'heuristic_warning'
                            ? 'Heuristic Warning'
                            : 'Limitation Note'}
                      </StatusBadge>
                      <StatusBadge tone={finding.severity}>
                        {finding.severity === 'high'
                          ? 'High Risk'
                          : finding.severity === 'caution'
                            ? 'Caution'
                            : 'Info'}
                      </StatusBadge>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{finding.detail}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-start gap-2.5 rounded-lg border border-slate-800 bg-[#090E1A] p-3.5 text-xs text-slate-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p>
                No high-risk manifest or permission anomalies were flagged statically. Static
                analysis cannot inspect runtime behavior and never guarantees safety.
              </p>
            </div>
          )}
        </div>

        <div>
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
              Declared Permissions ({permSummary.total ?? report.permissions?.length ?? 0})
            </h3>
            <span className="font-mono text-[11px] text-slate-400">
              {permSummary.highRiskCount ?? 0} high-sensitivity · {permSummary.cautionCount ?? 0}{' '}
              caution
            </span>
          </div>

          {report.permissions?.length > 0 ? (
            <ul className="space-y-2">
              {report.permissions.map((perm) => (
                <li
                  key={perm.name}
                  className="rounded-lg border border-slate-800 bg-[#090E1A] p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <code className="font-mono text-xs text-slate-100 break-all">{perm.name}</code>
                    <StatusBadge
                      tone={
                        perm.risk === 'high'
                          ? 'high'
                          : perm.risk === 'caution'
                            ? 'caution'
                            : 'planned'
                      }
                    >
                      {perm.risk === 'high'
                        ? 'High Risk'
                        : perm.risk === 'caution'
                          ? 'Caution'
                          : 'Standard'}
                    </StatusBadge>
                  </div>
                  {perm.reason && (
                    <p className="mt-1.5 text-xs text-slate-400">
                      <span className="font-medium text-slate-300">{perm.category}: </span>
                      {perm.reason}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-400">No uses-permission entries extracted.</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
            <h3 className="flex items-center gap-2 text-xs font-semibold text-amber-200">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              Static Analysis Limitations
            </h3>
            <ul className="mt-2.5 space-y-1.5">
              {report.limitations?.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs text-amber-100/85">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
            <h3 className="text-xs font-semibold text-slate-100">Recommended Actions</h3>
            <ul className="mt-2.5 space-y-2">
              {report.recommendedActions?.map((action) => (
                <li key={action} className="flex items-start gap-2 text-xs text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                  <span className="leading-relaxed">{action}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
