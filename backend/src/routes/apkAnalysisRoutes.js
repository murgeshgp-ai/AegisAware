import path from 'node:path';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { FieldValue } from 'firebase-admin/firestore';
import multer from 'multer';
import { getAdminDb } from '../config/firebaseAdmin.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { analyzeApkBuffer } from '../services/apkAnalysisService.js';
import { isValidFirestoreDocId, serializeFirestoreTimestamp } from '../utils/firestoreHelpers.js';

const router = Router();

const MAX_APK_FILE_BYTES = 20 * 1024 * 1024; // 20 MB

const apkRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'APK_RATE_LIMITED',
    message: 'Too many APK inspection uploads. Please wait before uploading another file.',
  },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_APK_FILE_BYTES,
    files: 1,
  },
});

function sanitizeDisplayFileName(rawName) {
  const base = path.basename(String(rawName || 'uploaded.apk'));
  return base.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'uploaded.apk';
}

function handleApkUploadMiddleware(req, res, next) {
  upload.single('apk')(req, res, (err) => {
    if (!err) {
      return next();
    }
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          error: 'FILE_TOO_LARGE',
          message: 'APK file exceeds the 20 MB static inspection upload limit.',
        });
      }
      return res.status(400).json({
        error: 'UPLOAD_ERROR',
        message: err.message,
      });
    }
    return next(err);
  });
}

router.post(
  '/analyze',
  requireAuth,
  apkRateLimiter,
  handleApkUploadMiddleware,
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: 'MISSING_FILE',
          message: 'Attach an Android .apk file under the "apk" form field.',
        });
      }

      const sanitizedName = sanitizeDisplayFileName(req.file.originalname);
      if (!sanitizedName.toLowerCase().endsWith('.apk')) {
        return res.status(400).json({
          error: 'INVALID_FILE_EXTENSION',
          message: 'Only .apk files are accepted for Android package analysis.',
        });
      }

      const saveToHistory = String(req.body?.saveToHistory ?? 'true').toLowerCase() !== 'false';

      const report = analyzeApkBuffer({
        buffer: req.file.buffer,
        fileName: sanitizedName,
        fileSize: req.file.size,
      });

      let savedAnalysisId = null;
      if (saveToHistory) {
        const db = getAdminDb();
        if (!db) {
          return res.status(503).json({
            error: 'SERVICE_UNAVAILABLE',
            message: 'Firestore service is not configured on the server.',
          });
        }

        const docRef = db
          .collection('users')
          .doc(req.user.uid)
          .collection('apkAnalyses')
          .doc();

        await docRef.set({
          id: docRef.id,
          uid: req.user.uid,
          fileInfo: report.fileInfo,
          metadata: report.metadata,
          permissions: report.permissions,
          permissionSummary: report.permissionSummary,
          riskLevel: report.riskLevel,
          riskLabel: report.riskLabel,
          findings: report.findings,
          recommendedActions: report.recommendedActions,
          limitations: report.limitations,
          createdAt: FieldValue.serverTimestamp(),
        });

        savedAnalysisId = docRef.id;
      }

      return res.json({
        analysisId: savedAnalysisId,
        report,
      });
    } catch (error) {
      return next(error);
    }
  },
);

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
      .collection('apkAnalyses')
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get();

    const analyses = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        createdAt: serializeFirestoreTimestamp(data.createdAt),
      };
    });

    return res.json({ analyses });
  } catch (error) {
    return next(error);
  }
});

router.delete('/history/:analysisId', requireAuth, async (req, res, next) => {
  try {
    const analysisId = String(req.params.analysisId || '').trim();
    if (!isValidFirestoreDocId(analysisId)) {
      return res.status(400).json({
        error: 'INVALID_ANALYSIS_ID',
        message: 'Invalid analysis identifier.',
      });
    }

    const db = getAdminDb();
    if (!db) {
      return res.status(503).json({
        error: 'SERVICE_UNAVAILABLE',
        message: 'Firestore service is not configured on the server.',
      });
    }

    const docRef = db
      .collection('users')
      .doc(req.user.uid)
      .collection('apkAnalyses')
      .doc(analysisId);

    const existing = await docRef.get();
    if (!existing.exists) {
      return res.status(404).json({
        error: 'NOT_FOUND',
        message: 'APK analysis record was not found for this account.',
      });
    }

    await docRef.delete();
    return res.json({ deleted: true, analysisId });
  } catch (error) {
    return next(error);
  }
});

export default router;
