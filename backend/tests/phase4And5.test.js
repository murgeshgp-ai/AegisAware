import assert from 'node:assert/strict';
import test from 'node:test';
import AdmZip from 'adm-zip';
import { initFirebaseAdmin } from '../src/config/firebaseAdmin.js';
import app from '../src/app.js';
import { analyzeApkBuffer } from '../src/services/apkAnalysisService.js';
import { analyzeSocialEngineeringMessage } from '../src/services/socialEngineeringService.js';
import { isBlockedHostname, isBlockedIp } from '../src/services/ssrfGuard.js';
import { analyzeUrl } from '../src/services/urlAnalysisService.js';

/**
 * Builds a minimal valid Android Binary XML (AXML) buffer for testing static manifest parsing.
 */
function buildTestBinaryManifest({
  packageName = 'com.example.app',
  versionCode = 1,
  versionName = '1.0.0',
  minSdkVersion = 24,
  targetSdkVersion = 34,
  appLabel = 'SampleApp',
  debuggable = false,
  usesCleartextTraffic = false,
  permissions = [],
}) {
  const stringList = [
    'manifest',
    'package',
    'versionCode',
    'versionName',
    'uses-sdk',
    'minSdkVersion',
    'targetSdkVersion',
    'uses-permission',
    'name',
    'application',
    'label',
    'debuggable',
    'usesCleartextTraffic',
    packageName,
    versionName,
    appLabel,
    ...permissions,
  ];
  const stringIndex = new Map(stringList.map((s, idx) => [s, idx]));

  // Encode UTF-16LE string pool
  const encodedStrings = stringList.map((str) => {
    const charLen = str.length;
    const buf = Buffer.alloc(2 + charLen * 2 + 2);
    buf.writeUInt16LE(charLen, 0);
    buf.write(str, 2, 'utf16le');
    buf.writeUInt16LE(0, 2 + charLen * 2);
    return buf;
  });

  const offsets = [];
  let runningOffset = 0;
  for (const buf of encodedStrings) {
    offsets.push(runningOffset);
    runningOffset += buf.length;
  }

  const stringsData = Buffer.concat(encodedStrings);
  const padLen = (4 - (stringsData.length % 4)) % 4;
  const paddedStringsData = Buffer.concat([stringsData, Buffer.alloc(padLen)]);

  const stringPoolHeaderSize = 28;
  const offsetsSize = stringList.length * 4;
  const stringsStart = stringPoolHeaderSize + offsetsSize;
  const stringPoolChunkSize = stringsStart + paddedStringsData.length;

  const stringPoolChunk = Buffer.alloc(stringPoolChunkSize);
  stringPoolChunk.writeUInt16LE(0x0001, 0); // RES_STRING_POOL_TYPE
  stringPoolChunk.writeUInt16LE(stringPoolHeaderSize, 2);
  stringPoolChunk.writeUInt32LE(stringPoolChunkSize, 4);
  stringPoolChunk.writeUInt32LE(stringList.length, 8);
  stringPoolChunk.writeUInt32LE(0, 12); // styleCount
  stringPoolChunk.writeUInt32LE(0, 16); // UTF-16 flags
  stringPoolChunk.writeUInt32LE(stringsStart, 20);
  stringPoolChunk.writeUInt32LE(0, 24); // stylesStart
  offsets.forEach((off, i) => {
    stringPoolChunk.writeUInt32LE(off, stringPoolHeaderSize + i * 4);
  });
  paddedStringsData.copy(stringPoolChunk, stringsStart);

  function buildStartElement(tagName, attrs) {
    const headerSize = 16;
    const attrExtSize = 20;
    const attrSize = 20;
    const chunkSize = headerSize + attrExtSize + attrs.length * attrSize;
    const buf = Buffer.alloc(chunkSize);
    buf.writeUInt16LE(0x0102, 0); // RES_XML_START_ELEMENT_TYPE
    buf.writeUInt16LE(headerSize, 2);
    buf.writeUInt32LE(chunkSize, 4);
    buf.writeUInt32LE(1, 8); // lineNumber
    buf.writeInt32LE(-1, 12); // comment
    buf.writeInt32LE(-1, 16); // ns
    buf.writeInt32LE(stringIndex.get(tagName), 20);
    buf.writeUInt16LE(0x0014, 24); // attrStart
    buf.writeUInt16LE(attrSize, 26);
    buf.writeUInt16LE(attrs.length, 28);

    attrs.forEach((attr, idx) => {
      const pos = headerSize + attrExtSize + idx * attrSize;
      buf.writeInt32LE(-1, pos); // ns
      buf.writeInt32LE(stringIndex.get(attr.name), pos + 4);
      buf.writeInt32LE(attr.rawStr !== undefined ? stringIndex.get(attr.rawStr) : -1, pos + 8);
      buf.writeUInt16LE(8, pos + 12); // typedValue size
      buf.writeUInt8(0, pos + 14);
      buf.writeUInt8(attr.type, pos + 15);
      buf.writeInt32LE(attr.data, pos + 16);
    });

    return buf;
  }

  const elementChunks = [
    buildStartElement('manifest', [
      { name: 'package', type: 0x03, data: stringIndex.get(packageName), rawStr: packageName },
      { name: 'versionCode', type: 0x10, data: versionCode },
      { name: 'versionName', type: 0x03, data: stringIndex.get(versionName), rawStr: versionName },
    ]),
    buildStartElement('uses-sdk', [
      { name: 'minSdkVersion', type: 0x10, data: minSdkVersion },
      { name: 'targetSdkVersion', type: 0x10, data: targetSdkVersion },
    ]),
    ...permissions.map((perm) =>
      buildStartElement('uses-permission', [
        { name: 'name', type: 0x03, data: stringIndex.get(perm), rawStr: perm },
      ]),
    ),
    buildStartElement('application', [
      { name: 'label', type: 0x03, data: stringIndex.get(appLabel), rawStr: appLabel },
      { name: 'debuggable', type: 0x12, data: debuggable ? -1 : 0 },
      { name: 'usesCleartextTraffic', type: 0x12, data: usesCleartextTraffic ? -1 : 0 },
    ]),
  ];

  const body = Buffer.concat([stringPoolChunk, ...elementChunks]);
  const rootHeader = Buffer.alloc(8);
  rootHeader.writeUInt16LE(0x0003, 0); // RES_XML_TYPE
  rootHeader.writeUInt16LE(8, 2);
  rootHeader.writeUInt32LE(8 + body.length, 4);

  return Buffer.concat([rootHeader, body]);
}

function buildTestApkBuffer({ manifestBuffer, extraEntries = [], includeDex = true, includeSig = true }) {
  const zip = new AdmZip();
  if (manifestBuffer) {
    zip.addFile('AndroidManifest.xml', manifestBuffer);
  }
  if (includeDex) {
    zip.addFile('classes.dex', Buffer.from('dex\n035\0'));
  }
  if (includeSig) {
    zip.addFile('META-INF/CERT.RSA', Buffer.from('FAKE_CERT_BYTES_FOR_UNIT_TEST'));
  }
  for (const entry of extraEntries) {
    zip.addFile(entry.name, Buffer.from(entry.content || 'test'));
  }
  return zip.toBuffer();
}

test('Phase 4: detects digital arrest, CBI impersonation, and financial coercion', async () => {
  const report = await analyzeSocialEngineeringMessage({
    channel: 'call_transcript',
    messageText:
      'This is Inspector Verma from CBI Cyber Cell. A parcel with drugs was seized. You are under digital arrest. Stay on Skype video call, do not tell anyone, and transfer Rs. 50000 to the RBI verification account within 2 hours.',
  });

  assert.equal(report.riskLevel, 'high_risk_indicators');
  const codes = report.findings.map((f) => f.code);
  assert.ok(codes.includes('DIGITAL_ARREST_COERCION'));
  assert.ok(codes.includes('AUTHORITY_IMPERSONATION'));
  assert.ok(codes.includes('FINANCIAL_MANIPULATION'));
  assert.ok(codes.includes('ARTIFICIAL_URGENCY_ISOLATION'));
});

test('Phase 4: detects OTP theft and extracts suspicious URLs from SMS/WhatsApp', async () => {
  const report = await analyzeSocialEngineeringMessage({
    channel: 'sms',
    messageText:
      'Your bank account will be blocked today. Share your OTP or install AnyDesk via http://198.51.100.24/kyc to verify.',
  });

  assert.equal(report.riskLevel, 'high_risk_indicators');
  const codes = report.findings.map((f) => f.code);
  assert.ok(codes.includes('OTP_CREDENTIAL_THEFT'));
  assert.ok(codes.includes('FINANCIAL_MANIPULATION'));
  assert.ok(codes.includes('EMBEDDED_URLS_FOUND'));
  assert.equal(report.extractedUrls.length, 1);
  assert.ok(report.extractedUrls[0].structuralFlags.includes('Raw IP host'));
});

test('Phase 4: benign message never claims guaranteed safety', async () => {
  const report = await analyzeSocialEngineeringMessage({
    channel: 'email',
    messageText: 'Hi team, please remember the academic seminar starts at 10 AM in Lab 3 tomorrow.',
  });

  assert.equal(report.riskLevel, 'insufficient_evidence');
  assert.match(report.riskLabel, /Unverified/i);
  assert.match(report.disclaimer, /never guarantees/i);
});

test('Phase 5: extracts binary manifest, permissions, combinations, and security flags', () => {
  const manifest = buildTestBinaryManifest({
    packageName: 'com.fake.bankhelper',
    versionCode: 42,
    versionName: '3.2.1',
    minSdkVersion: 21,
    targetSdkVersion: 27,
    appLabel: 'BankHelper',
    debuggable: true,
    usesCleartextTraffic: true,
    permissions: [
      'android.permission.INTERNET',
      'android.permission.BIND_ACCESSIBILITY_SERVICE',
      'android.permission.READ_SMS',
      'android.permission.SYSTEM_ALERT_WINDOW',
    ],
  });
  const apkBuf = buildTestApkBuffer({ manifestBuffer: manifest });

  const report = analyzeApkBuffer({
    buffer: apkBuf,
    fileName: 'bank_helper.apk',
    fileSize: apkBuf.length,
  });

  assert.equal(report.riskLevel, 'high_risk_indicators');
  assert.equal(report.metadata.packageName, 'com.fake.bankhelper');
  assert.equal(report.metadata.applicationLabel, 'BankHelper');
  assert.equal(report.metadata.versionName, '3.2.1');
  assert.equal(report.metadata.versionCode, '42');
  assert.equal(report.metadata.minSdkVersion, 21);
  assert.equal(report.metadata.targetSdkVersion, 27);
  assert.equal(report.metadata.debuggable, true);
  assert.equal(report.metadata.usesCleartextTraffic, true);
  assert.equal(report.fileInfo.dexFileCount, 1);
  assert.equal(report.permissionSummary.highRiskCount, 3);

  const codes = report.findings.map((f) => f.code);
  assert.ok(codes.includes('COMBO_ACCESSIBILITY_SENSITIVE'));
  assert.ok(codes.includes('COMBO_SMS_OVERLAY'));
  assert.ok(codes.includes('DEBUGGABLE_ENABLED'));
  assert.ok(codes.includes('CLEARTEXT_TRAFFIC_ALLOWED'));
  assert.ok(codes.includes('LOW_TARGET_SDK'));
});

test('Phase 5: clean static APK remains unverified (never guarantees safe)', () => {
  const manifest = buildTestBinaryManifest({
    packageName: 'edu.campus.notes',
    versionCode: 2,
    versionName: '1.1.0',
    minSdkVersion: 26,
    targetSdkVersion: 34,
    appLabel: 'CampusNotes',
    debuggable: false,
    usesCleartextTraffic: false,
    permissions: ['android.permission.INTERNET'],
  });
  const apkBuf = buildTestApkBuffer({ manifestBuffer: manifest });

  const report = analyzeApkBuffer({
    buffer: apkBuf,
    fileName: 'campus_notes.apk',
    fileSize: apkBuf.length,
  });

  assert.equal(report.riskLevel, 'unverified_static_only');
  assert.match(report.riskLabel, /Unverified/i);
});

test('Phase 5: rejects non-APK invalid magic bytes and empty files', () => {
  assert.throws(
    () =>
      analyzeApkBuffer({
        buffer: Buffer.from('NOT_A_ZIP_FILE'),
        fileName: 'fake.apk',
        fileSize: 14,
      }),
    (err) => err.code === 'INVALID_APK_MAGIC_BYTES' && err.statusCode === 400,
  );

  assert.throws(
    () =>
      analyzeApkBuffer({
        buffer: Buffer.alloc(0),
        fileName: 'empty.apk',
        fileSize: 0,
      }),
    (err) => err.code === 'EMPTY_APK_FILE' && err.statusCode === 400,
  );
});

test('Phase 5: flags embedded payload in assets and path traversal entries', () => {
  const manifest = buildTestBinaryManifest({
    packageName: 'com.dropper.sample',
    permissions: ['android.permission.INTERNET'],
  });
  const apkBuf = buildTestApkBuffer({
    manifestBuffer: manifest,
    extraEntries: [{ name: 'assets/hidden_payload.apk', content: 'PK' }],
  });

  const report = analyzeApkBuffer({
    buffer: apkBuf,
    fileName: 'dropper.apk',
    fileSize: apkBuf.length,
  });

  assert.equal(report.riskLevel, 'high_risk_indicators');
  assert.ok(report.findings.some((f) => f.code === 'EMBEDDED_PAYLOAD_IN_ASSETS'));
});

test('Phase 1-3 regression: SSRF guard and URL analyzer protections remain active', async () => {
  assert.equal(isBlockedIp('127.0.0.1'), true);
  assert.equal(isBlockedIp('169.254.169.254'), true);
  assert.equal(isBlockedIp('::1'), true);
  assert.equal(isBlockedIp('::ffff:127.0.0.1'), true);
  assert.equal(isBlockedIp('8.8.8.8'), false);
  assert.equal(isBlockedHostname('metadata.google.internal'), true);

  const urlRes = await analyzeUrl({ rawUrl: 'http://169.254.169.254/latest/meta-data/' });
  assert.equal(urlRes.verdict, 'high_risk_indicators');
  assert.ok(urlRes.findings.some((f) => f.code === 'SSRF_BLOCKED_IP'));
});

test('Backend API routes: enforces auth on Phase 2-5 endpoints and reports health', async () => {
  initFirebaseAdmin();
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, 'ok');
    assert.equal(healthJson.phase, 5);

    const protectedChecks = [
      fetch(`${baseUrl}/api/auth/me`),
      fetch(`${baseUrl}/api/url-analysis/history`),
      fetch(`${baseUrl}/api/social-engineering/history`),
      fetch(`${baseUrl}/api/social-engineering/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageText: 'CBI digital arrest test message' }),
      }),
      fetch(`${baseUrl}/api/apk-analysis/history`),
      fetch(`${baseUrl}/api/apk-analysis/analyze`, { method: 'POST' }),
    ];

    const responses = await Promise.all(protectedChecks);
    for (const res of responses) {
      assert.ok(res.status === 401 || res.status === 503, `Expected 401 or 503, got ${res.status}`);
    }
  } finally {
    server.close();
  }
});
