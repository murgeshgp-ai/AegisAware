import crypto from 'node:crypto';
import AdmZip from 'adm-zip';
import { parseBinaryAndroidManifest } from './apkBinaryXmlParser.js';
import { DANGEROUS_PERMISSIONS, PERMISSION_COMBINATION_RULES } from './apkPermissionsCatalog.js';

const ZIP_MAGIC_BYTES = [0x50, 0x4b, 0x03, 0x04];
const MAX_ZIP_ENTRIES = 6000;
const MAX_TOTAL_UNCOMPRESSED_BYTES = 120 * 1024 * 1024;
const MAX_MANIFEST_BYTES = 5 * 1024 * 1024;

function hasZipMagicBytes(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return false;
  return ZIP_MAGIC_BYTES.every((byte, idx) => buffer[idx] === byte);
}

function isSuspiciousEntryName(entryName) {
  return (
    entryName.includes('\0') ||
    entryName.startsWith('/') ||
    entryName.startsWith('\\') ||
    /(^|[\\/])\.\.([\\/]|$)/.test(entryName)
  );
}

/**
 * Performs strictly static, in-memory security inspection of an Android APK buffer.
 * Uploaded binaries are never written to execution paths or executed.
 */
export function analyzeApkBuffer({ buffer, fileName, fileSize }) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    const err = new Error('Uploaded APK file is empty.');
    err.statusCode = 400;
    err.code = 'EMPTY_APK_FILE';
    throw err;
  }

  if (!hasZipMagicBytes(buffer)) {
    const err = new Error('Invalid APK format: file does not start with a ZIP/APK header (PK).');
    err.statusCode = 400;
    err.code = 'INVALID_APK_MAGIC_BYTES';
    throw err;
  }

  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  const md5 = crypto.createHash('md5').update(buffer).digest('hex');

  let zip;
  let entries;
  try {
    zip = new AdmZip(buffer);
    entries = zip.getEntries();
  } catch {
    const err = new Error('Unable to parse APK archive structure. The ZIP container may be corrupted.');
    err.statusCode = 400;
    err.code = 'CORRUPT_APK_ARCHIVE';
    throw err;
  }

  if (entries.length > MAX_ZIP_ENTRIES) {
    const err = new Error(`APK archive contains too many entries (${entries.length}).`);
    err.statusCode = 400;
    err.code = 'APK_ENTRY_LIMIT_EXCEEDED';
    throw err;
  }

  let totalUncompressedSize = 0;
  let manifestEntry = null;
  let dexCount = 0;
  const nativeAbis = new Set();
  const signatureFiles = [];
  const traversalEntries = [];
  const embeddedBinariesInAssets = [];

  for (const entry of entries) {
    const entryName = String(entry.entryName || '');
    const uncompressedSize = Number(entry.header?.size || 0);
    totalUncompressedSize += Math.max(0, uncompressedSize);

    if (totalUncompressedSize > MAX_TOTAL_UNCOMPRESSED_BYTES) {
      const err = new Error('APK archive exceeded safe uncompressed inspection limit (120 MB).');
      err.statusCode = 400;
      err.code = 'APK_DECOMPRESSION_LIMIT_EXCEEDED';
      throw err;
    }

    if (isSuspiciousEntryName(entryName)) {
      traversalEntries.push(entryName);
    }

    if (entryName === 'AndroidManifest.xml') {
      manifestEntry = entry;
    } else if (/^classes\d*\.dex$/i.test(entryName)) {
      dexCount += 1;
    } else if (entryName.startsWith('lib/') && entryName.endsWith('.so')) {
      const parts = entryName.split('/');
      if (parts[1]) nativeAbis.add(parts[1]);
    } else if (/^META-INF\/.+\.(RSA|DSA|EC|SF)$/i.test(entryName)) {
      signatureFiles.push(entryName);
    } else if (
      /^(assets|res\/raw)\/.+\.(apk|dex|jar|so|sh|elf)$/i.test(entryName)
    ) {
      embeddedBinariesInAssets.push(entryName);
    }
  }

  const findings = [];

  if (traversalEntries.length > 0) {
    findings.push({
      code: 'ZIP_SLIP_PATH_TRAVERSAL',
      severity: 'high',
      evidenceType: 'detected_evidence',
      title: 'Archive path traversal entry detected (Zip Slip indicator)',
      detail: `Entries contain unsafe relative or rooted path segments: ${traversalEntries.slice(0, 5).join(', ')}.`,
    });
  }

  if (embeddedBinariesInAssets.length > 0) {
    findings.push({
      code: 'EMBEDDED_PAYLOAD_IN_ASSETS',
      severity: 'high',
      evidenceType: 'detected_evidence',
      title: 'Executable or secondary APK/DEX payload found inside assets/res',
      detail: `Apps embedding hidden binaries (${embeddedBinariesInAssets.slice(0, 5).join(', ')}) are often droppers or dynamic-code loaders.`,
    });
  }

  let manifest = {
    parsedBinaryXml: false,
    packageName: null,
    versionCode: null,
    versionName: null,
    minSdkVersion: null,
    targetSdkVersion: null,
    applicationLabel: null,
    debuggable: null,
    allowBackup: null,
    usesCleartextTraffic: null,
    permissions: [],
    exportedComponents: [],
    parseNotes: [],
  };

  if (!manifestEntry) {
    findings.push({
      code: 'MISSING_ANDROID_MANIFEST',
      severity: 'caution',
      evidenceType: 'detected_evidence',
      title: 'AndroidManifest.xml not found in APK root',
      detail: 'A valid installable Android APK requires AndroidManifest.xml at the root of the archive.',
    });
  } else if (Number(manifestEntry.header?.size || 0) > MAX_MANIFEST_BYTES) {
    findings.push({
      code: 'OVERSIZED_MANIFEST',
      severity: 'caution',
      evidenceType: 'heuristic_warning',
      title: 'AndroidManifest.xml exceeds 5 MB static inspection limit',
      detail: 'Skipped parsing abnormally large manifest file.',
    });
  } else {
    const manifestBuffer = manifestEntry.getData();
    manifest = parseBinaryAndroidManifest(manifestBuffer);
  }

  if (manifest.parseNotes.length > 0) {
    findings.push({
      code: 'MANIFEST_PARSE_NOTE',
      severity: 'info',
      evidenceType: 'limitation_note',
      title: 'Partial manifest parsing notice',
      detail: manifest.parseNotes.join(' '),
    });
  }

  if (manifest.debuggable === true) {
    findings.push({
      code: 'DEBUGGABLE_ENABLED',
      severity: 'high',
      evidenceType: 'detected_evidence',
      title: 'Application sets android:debuggable="true"',
      detail: 'Production releases should never be debuggable; attackers or tampered builds sometimes expose debuggable flags.',
    });
  }

  if (manifest.usesCleartextTraffic === true) {
    findings.push({
      code: 'CLEARTEXT_TRAFFIC_ALLOWED',
      severity: 'caution',
      evidenceType: 'detected_evidence',
      title: 'Unencrypted HTTP cleartext traffic enabled',
      detail: 'android:usesCleartextTraffic="true" allows unencrypted network communication susceptible to interception.',
    });
  }

  if (manifest.allowBackup === true) {
    findings.push({
      code: 'ALLOW_BACKUP_ENABLED',
      severity: 'info',
      evidenceType: 'heuristic_warning',
      title: 'Application backup enabled (android:allowBackup="true")',
      detail: 'Allows local ADB backups of app data on unlocked/debuggable devices unless explicitly scoped.',
    });
  }

  if (
    typeof manifest.targetSdkVersion === 'number' &&
    manifest.targetSdkVersion > 0 &&
    manifest.targetSdkVersion < 29
  ) {
    findings.push({
      code: 'LOW_TARGET_SDK',
      severity: 'caution',
      evidenceType: 'heuristic_warning',
      title: `Outdated targetSdkVersion (${manifest.targetSdkVersion})`,
      detail: 'Targeting older Android API levels can bypass modern runtime permission and background restrictions.',
    });
  }

  if (signatureFiles.length === 0) {
    findings.push({
      code: 'NO_V1_META_INF_SIGNATURE',
      severity: 'info',
      evidenceType: 'limitation_note',
      title: 'No v1 JAR signature files in META-INF/',
      detail:
        'No .RSA/.DSA/.EC/.SF files found under META-INF/. Modern Android apps may use APK Signature Scheme v2/v3 in the ZIP Signing Block, or the APK may be unsigned.',
    });
  }

  if (dexCount === 0) {
    findings.push({
      code: 'NO_CLASSES_DEX',
      severity: 'caution',
      evidenceType: 'detected_evidence',
      title: 'No classes.dex bytecode file found at archive root',
      detail: 'Standard Android APKs contain at least classes.dex; this archive may be incomplete or non-standard.',
    });
  }

  const classifiedPermissions = manifest.permissions.map((perm) => {
    const meta = DANGEROUS_PERMISSIONS[perm];
    if (meta) {
      return {
        name: perm,
        risk: meta.severity,
        category: meta.category,
        reason: meta.reason,
      };
    }
    return {
      name: perm,
      risk: 'standard',
      category: 'Standard / Custom Permission',
      reason: null,
    };
  });

  const permSet = new Set(manifest.permissions);
  for (const combo of PERMISSION_COMBINATION_RULES) {
    if (combo.matches(permSet)) {
      findings.push({
        code: combo.code,
        severity: combo.severity,
        evidenceType: 'heuristic_warning',
        title: combo.title,
        detail: combo.detail,
      });
    }
  }

  const highPermCount = classifiedPermissions.filter((p) => p.risk === 'high').length;
  const cautionPermCount = classifiedPermissions.filter((p) => p.risk === 'caution').length;

  if (highPermCount > 0) {
    findings.push({
      code: 'HIGH_RISK_PERMISSIONS_PRESENT',
      severity: 'caution',
      evidenceType: 'detected_evidence',
      title: `${highPermCount} high-sensitivity permission${highPermCount === 1 ? '' : 's'} declared`,
      detail:
        'Permissions such as Accessibility Service, SMS reading/receiving, System Alert Window, Device Admin, or Package Install require strict scrutiny when sideloaded.',
    });
  }

  const hasHighFinding = findings.some((f) => f.severity === 'high');
  const hasCautionFinding = findings.some((f) => f.severity === 'caution') || cautionPermCount >= 3;

  let riskLevel = 'unverified_static_only';
  let riskLabel = 'No High-Risk Static Indicators — Unverified (Static Only)';

  if (hasHighFinding) {
    riskLevel = 'high_risk_indicators';
    riskLabel = 'High-Risk Static Indicators Detected';
  } else if (hasCautionFinding) {
    riskLevel = 'suspicious_indicators';
    riskLabel = 'Suspicious Permissions or Configuration Detected';
  }

  const recommendedActions = [
    'Never install APK files received over WhatsApp, SMS, Telegram, or unknown links.',
    'Verify the publisher and install official banking/government apps only from Google Play Store or verified institutional portals.',
    'If already installed, disable Accessibility/Device Admin permissions for the app immediately, uninstall it, and scan with Google Play Protect.',
  ];

  return {
    fileInfo: {
      fileName,
      fileSizeBytes: fileSize,
      sha256,
      md5,
      zipEntryCount: entries.length,
      dexFileCount: dexCount,
      nativeAbis: [...nativeAbis].sort(),
      v1SignatureFiles: signatureFiles.slice(0, 10),
    },
    metadata: {
      packageName: manifest.packageName,
      applicationLabel: manifest.applicationLabel,
      versionName: manifest.versionName,
      versionCode: manifest.versionCode,
      minSdkVersion: manifest.minSdkVersion,
      targetSdkVersion: manifest.targetSdkVersion,
      debuggable: manifest.debuggable,
      allowBackup: manifest.allowBackup,
      usesCleartextTraffic: manifest.usesCleartextTraffic,
      exportedComponentCount: manifest.exportedComponents.length,
      exportedComponents: manifest.exportedComponents.slice(0, 15),
    },
    permissions: classifiedPermissions,
    permissionSummary: {
      total: classifiedPermissions.length,
      highRiskCount: highPermCount,
      cautionCount: cautionPermCount,
    },
    riskLevel,
    riskLabel,
    findings,
    recommendedActions,
    limitations: [
      'Static inspection only: uploaded APKs are never executed, installed, or emulated.',
      'DEX bytecode is not decompiled or run inside a dynamic sandbox; obfuscated payloads or remote C2 fetches cannot be observed statically.',
      'Absence of flagged static indicators does NOT guarantee an APK is safe.',
    ],
  };
}
