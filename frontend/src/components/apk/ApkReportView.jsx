import { AlertTriangle, Check, CheckCircle2, Copy, Cpu, Info, Lock, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

function getRiskStyle(riskLevel) {
  if (riskLevel === 'high_risk_indicators') {
    return {
      tone: 'high',
      bannerClass: 'border-[#E88787]/65 bg-[#FDF0F0]',
      titleColor: 'text-[#992D2D]',
    };
  }
  if (riskLevel === 'suspicious_indicators') {
    return {
      tone: 'caution',
      bannerClass: 'border-[#F2C477]/75 bg-[#FEF7EA]',
      titleColor: 'text-[#7B500B]',
    };
  }
  return {
    tone: 'info',
    bannerClass: 'border-[#8CBDF5]/70 bg-[#EEF6FE]',
    titleColor: 'text-[#1E4D8C]',
  };
}

function getSeverityAccent(severity) {
  if (severity === 'high') return 'border-l-[#E88787]';
  if (severity === 'caution') return 'border-l-[#F2C477]';
  return 'border-l-[#8CBDF5]';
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
  const [permFilter, setPermFilter] = useState('all');
  const [copiedKey, setCopiedKey] = useState('');

  if (!report) {
    return null;
  }

  const meta = report.metadata || {};
  const fileInfo = report.fileInfo || {};
  const permSummary = report.permissionSummary || {};
  const riskStyle = getRiskStyle(report.riskLevel);

  const allPermissions = report.permissions || [];
  const filteredPermissions =
    permFilter === 'all' ? allPermissions : allPermissions.filter((perm) => perm.risk === permFilter);

  function copyHash(key, value) {
    if (!value || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(value)
      .then(() => {
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(''), 1800);
      })
      .catch(() => {});
  }

  return (
    <SectionCard
      title="Static APK Security Report"
      subtitle={`${fileInfo.fileName || 'APK Package'} · ${formatSize(fileInfo.fileSizeBytes)}`}
      action={
        <StatusBadge tone={riskStyle.tone} dot>
          <ShieldAlert className="h-3.5 w-3.5" />
          {report.riskLabel}
        </StatusBadge>
      }
    >
      <div className="space-y-6">
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${riskStyle.bannerClass}`}
        >
          <div className="space-y-0.5">
            <p className={`text-xs font-semibold ${riskStyle.titleColor}`}>Static Risk Assessment</p>
            <p className="text-sm font-bold text-[#252943]">{report.riskLabel}</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-lg border border-[#E6E8F2] bg-[#FFFFFF] px-3 py-1 font-medium text-[#252943] tabular-nums">
              {permSummary.total ?? allPermissions.length} Permission
              {(permSummary.total ?? allPermissions.length) === 1 ? '' : 's'}
            </span>
            <span className="rounded-lg border border-[#E6E8F2] bg-[#FFFFFF] px-3 py-1 font-medium text-[#992D2D] tabular-nums">
              {permSummary.highRiskCount ?? 0} High-Sensitivity
            </span>
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-semibold tracking-wider text-[#777B91] uppercase">
            Application Metadata
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-3.5">
              <p className="text-[11px] font-medium text-[#777B91]">Package Name</p>
              <p className="mt-1 font-mono text-xs font-semibold text-[#252943] break-all">
                {meta.packageName || 'Unavailable'}
              </p>
            </div>
            <div className="rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-3.5">
              <p className="text-[11px] font-medium text-[#777B91]">Application Label</p>
              <p className="mt-1 font-mono text-xs font-semibold text-[#252943] break-all">
                {meta.applicationLabel || 'Unavailable / Resource Ref'}
              </p>
            </div>
            <div className="rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-3.5">
              <p className="text-[11px] font-medium text-[#777B91]">Version</p>
              <p className="mt-1 font-mono text-xs font-semibold text-[#252943]">
                {meta.versionName || 'N/A'}{' '}
                {meta.versionCode ? `(code ${meta.versionCode})` : ''}
              </p>
            </div>
            <div className="rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-3.5">
              <p className="text-[11px] font-medium text-[#777B91]">SDK Targets</p>
              <p className="mt-1 font-mono text-xs font-semibold text-[#252943]">
                minSdk: {meta.minSdkVersion ?? 'N/A'} · targetSdk: {meta.targetSdkVersion ?? 'N/A'}
              </p>
            </div>
            <div className="rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-3.5">
              <p className="text-[11px] font-medium text-[#777B91]">Manifest Flags</p>
              <p className="mt-1 font-mono text-[11px] font-medium text-[#252943]">
                debuggable: {formatBoolean(meta.debuggable)} · cleartext:{' '}
                {formatBoolean(meta.usesCleartextTraffic)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-3.5">
              <p className="text-[11px] font-medium text-[#777B91]">Archive Contents</p>
              <p className="mt-1 font-mono text-[11px] font-medium text-[#252943]">
                {fileInfo.zipEntryCount ?? 0} entries · {fileInfo.dexFileCount ?? 0} DEX ·{' '}
                {meta.exportedComponentCount ?? 0} exported
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#252943]">
            <Cpu className="h-4 w-4 text-[#6865D9]" />
            Cryptographic Hashes &amp; Signature Artifacts
          </div>
          <dl className="mt-3 space-y-2 font-mono text-[11px] text-[#252943]">
            <div className="flex flex-col justify-between gap-1 rounded-lg border border-[#ECEEF7] bg-[#FFFFFF] px-3 py-2 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1 sm:flex sm:gap-2">
                <dt className="shrink-0 font-semibold text-[#777B91]">SHA-256:</dt>
                <dd className="break-all">{fileInfo.sha256}</dd>
              </div>
              <button
                type="button"
                onClick={() => copyHash('sha256', fileInfo.sha256)}
                className="inline-flex shrink-0 items-center gap-1 self-start rounded px-2 py-0.5 font-sans text-[11px] font-medium text-[#6865D9] hover:bg-[#F0F0FD] sm:self-center"
              >
                {copiedKey === 'sha256' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedKey === 'sha256' ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="flex flex-col justify-between gap-1 rounded-lg border border-[#ECEEF7] bg-[#FFFFFF] px-3 py-2 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1 sm:flex sm:gap-2">
                <dt className="shrink-0 font-semibold text-[#777B91]">MD5:</dt>
                <dd className="break-all">{fileInfo.md5}</dd>
              </div>
              <button
                type="button"
                onClick={() => copyHash('md5', fileInfo.md5)}
                className="inline-flex shrink-0 items-center gap-1 self-start rounded px-2 py-0.5 font-sans text-[11px] font-medium text-[#6865D9] hover:bg-[#F0F0FD] sm:self-center"
              >
                {copiedKey === 'md5' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedKey === 'md5' ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="flex flex-col gap-0.5 px-1 pt-1 sm:flex-row sm:gap-2">
              <dt className="font-semibold text-[#777B91]">Native ABIs:</dt>
              <dd>{fileInfo.nativeAbis?.length ? fileInfo.nativeAbis.join(', ') : 'None (DEX only)'}</dd>
            </div>
            <div className="flex flex-col gap-0.5 px-1 sm:flex-row sm:gap-2">
              <dt className="font-semibold text-[#777B91]">v1 Signatures:</dt>
              <dd>
                {fileInfo.v1SignatureFiles?.length
                  ? fileInfo.v1SignatureFiles.join(', ')
                  : 'None in META-INF/ (may use v2/v3 signing block or be unsigned)'}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-semibold tracking-wider text-[#777B91] uppercase">
            Static Security Findings ({report.findings?.length || 0})
          </h3>
          {report.findings && report.findings.length > 0 ? (
            <ul className="space-y-2.5">
              {report.findings.map((finding, idx) => (
                <li
                  key={`${finding.code}-${idx}`}
                  className={`rounded-xl border border-[#E6E8F2] border-l-4 bg-[#FFFFFF] p-4 ${getSeverityAccent(finding.severity)}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#252943] sm:text-sm">
                      {finding.title}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge tone="info">
                        {finding.evidenceType === 'detected_evidence'
                          ? 'Detected Evidence'
                          : finding.evidenceType === 'heuristic_warning'
                            ? 'Heuristic Warning'
                            : 'Limitation Note'}
                      </StatusBadge>
                      <StatusBadge tone={finding.severity} dot>
                        {finding.severity === 'high'
                          ? 'High Risk'
                          : finding.severity === 'caution'
                            ? 'Caution'
                            : 'Info'}
                      </StatusBadge>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#777B91]">{finding.detail}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#8CBDF5]/70 bg-[#EEF6FE] p-4 text-xs text-[#1E4D8C]">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="leading-relaxed">
                No high-risk manifest or permission anomalies were flagged statically. Static
                analysis cannot inspect runtime behavior and never guarantees safety.
              </p>
            </div>
          )}
        </div>

        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[#777B91] uppercase">
                Permission Inspection ({permSummary.total ?? allPermissions.length})
              </h3>
              <p className="mt-0.5 text-[11px] text-[#777B91]">
                {permSummary.highRiskCount ?? 0} high-sensitivity · {permSummary.cautionCount ?? 0}{' '}
                caution
              </p>
            </div>

            {allPermissions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'high', label: 'High Risk' },
                  { id: 'caution', label: 'Caution' },
                  { id: 'standard', label: 'Standard' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPermFilter(tab.id)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      permFilter === tab.id
                        ? 'border-[#6865D9] bg-[#F0F0FD] text-[#4A47B5]'
                        : 'border-[#E6E8F2] bg-[#F9FAFD] text-[#777B91] hover:text-[#252943]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {allPermissions.length > 0 ? (
            filteredPermissions.length > 0 ? (
              <div className="overflow-hidden rounded-xl border border-[#E6E8F2]">
                <ul className="divide-y divide-[#ECEEF7]">
                  {filteredPermissions.map((perm) => (
                    <li key={perm.name} className="bg-[#FFFFFF] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <code className="font-mono text-xs font-semibold text-[#252943] break-all">
                          {perm.name}
                        </code>
                        <StatusBadge
                          tone={
                            perm.risk === 'high'
                              ? 'high'
                              : perm.risk === 'caution'
                                ? 'caution'
                                : 'planned'
                          }
                          dot={perm.risk === 'high' || perm.risk === 'caution'}
                        >
                          {perm.risk === 'high'
                            ? 'High Risk'
                            : perm.risk === 'caution'
                              ? 'Caution'
                              : 'Standard'}
                        </StatusBadge>
                      </div>
                      {perm.reason && (
                        <p className="mt-1.5 text-xs leading-relaxed text-[#777B91]">
                          <span className="font-semibold text-[#5A5E75]">{perm.category}: </span>
                          {perm.reason}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-[#DDE0EE] bg-[#F9FAFD] p-4 text-xs text-[#777B91]">
                No permissions match the selected filter.
              </p>
            )
          ) : (
            <p className="rounded-xl border border-dashed border-[#DDE0EE] bg-[#F9FAFD] p-4 text-xs text-[#777B91]">
              No uses-permission entries extracted.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-[#F2C477]/75 bg-[#FEF7EA] p-4">
            <h3 className="flex items-center gap-2 text-xs font-semibold text-[#7B500B]">
              <AlertTriangle className="h-4 w-4 text-[#7B500B]" />
              Static Analysis Limitations
            </h3>
            <ul className="mt-3 space-y-2">
              {report.limitations?.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs text-[#5A5E75]">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7B500B]" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#83CDB1]/70 bg-[#EAF8F2] p-4">
            <h3 className="text-xs font-semibold text-[#1B654B]">Recommended Actions</h3>
            <ul className="mt-3 space-y-2">
              {report.recommendedActions?.map((action) => (
                <li key={action} className="flex items-start gap-2 text-xs text-[#252943]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B654B]" />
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
