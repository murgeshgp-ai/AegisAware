import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';
import { getAdminDb } from '../config/firebaseAdmin.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { analyzeUrl } from '../services/urlAnalysisService.js';

const router = Router();

const analyzeRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'ANALYZE_RATE_LIMITED',
    message: 'Too many URL analysis requests. Please wait before scanning additional links.',
  },
});

const analyzeRequestSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, 'Enter a URL to inspect.')
    .max(2048, 'URL length must not exceed 2048 characters.'),
  contextText: z
    .string()
    .trim()
    .max(1500, 'Optional message context must be 1500 characters or fewer.')
    .optional()
    .default(''),
  saveToHistory: z.boolean().optional().default(true),
});

function serializeFirestoreTimestamp(ts) {
  if (!ts) return null;
  if (typeof ts.toDate === 'function') {
    return ts.toDate().toISOString();
  }
  return ts;
}

router.post('/analyze', requireAuth, analyzeRateLimiter, async (req, res, next) => {
  try {
    const parsed = analyzeRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: parsed.error.issues.map((i) => i.message).join(' '),
      });
    }

    const report = await analyzeUrl({
      rawUrl: parsed.data.url,
      contextText: parsed.data.contextText,
    });

    let savedScanId = null;
    if (parsed.data.saveToHistory) {
      const db = getAdminDb();
      if (!db) {
        return res.status(503).json({
          error: 'SERVICE_UNAVAILABLE',
          message: 'Firestore service is not configured on the server.',
        });
      }

      const scanRef = db
        .collection('users')
        .doc(req.user.uid)
        .collection('urlScans')
        .doc();

      await scanRef.set({
        id: scanRef.id,
        uid: req.user.uid,
        submittedUrl: report.submittedUrl,
        normalizedUrl: report.normalizedUrl,
        hostname: report.hostname,
        protocol: report.protocol,
        verdict: report.verdict,
        verdictLabel: report.verdictLabel,
        findings: report.findings,
        dnsSummary: report.dnsSummary,
        redirectChain: report.redirectChain,
        aiSummary: report.aiSummary,
        disclaimer: report.disclaimer,
        createdAt: FieldValue.serverTimestamp(),
      });

      savedScanId = scanRef.id;
    }

    return res.json({
      scanId: savedScanId,
      report,
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const db = getAdminDb();
    if (!db) {
      return res.status(503).json({
        error: 'SERVICE_UNAVAILABLE',
        message: 'Firestore service is not configured on the server.',
      });
    }

    const snapshot = await db
      .collection('users')
      .doc(req.user.uid)
      .collection('urlScans')
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get();

    const scans = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        createdAt: serializeFirestoreTimestamp(data.createdAt),
      };
    });

    return res.json({ scans });
  } catch (error) {
    return next(error);
  }
});

router.delete('/history/:scanId', requireAuth, async (req, res, next) => {
  try {
    const scanId = String(req.params.scanId || '').trim();
    if (!scanId || scanId.length > 128 || scanId.includes('/')) {
      return res.status(400).json({
        error: 'INVALID_SCAN_ID',
        message: 'Invalid scan identifier.',
      });
    }

    const db = getAdminDb();
    if (!db) {
      return res.status(503).json({
        error: 'SERVICE_UNAVAILABLE',
        message: 'Firestore service is not configured on the server.',
      });
    }

    const scanRef = db
      .collection('users')
      .doc(req.user.uid)
      .collection('urlScans')
      .doc(scanId);

    const existing = await scanRef.get();
    if (!existing.exists) {
      return res.status(404).json({
        error: 'NOT_FOUND',
        message: 'Scan record was not found for this account.',
      });
    }

    await scanRef.delete();
    return res.json({ deleted: true, scanId });
  } catch (error) {
    return next(error);
  }
});

export default router;
