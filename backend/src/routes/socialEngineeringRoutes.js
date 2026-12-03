import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';
import { getAdminDb } from '../config/firebaseAdmin.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { analyzeSocialEngineeringMessage } from '../services/socialEngineeringService.js';
import { isValidFirestoreDocId, serializeFirestoreTimestamp } from '../utils/firestoreHelpers.js';

const router = Router();

const analyzeRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'ANALYZE_RATE_LIMITED',
    message: 'Too many scam analysis requests. Please wait before submitting additional messages.',
  },
});

const analyzeRequestSchema = z.object({
  messageText: z
    .string()
    .trim()
    .min(10, 'Enter at least 10 characters of the suspicious message or call transcript.')
    .max(4000, 'Message text must not exceed 4000 characters.'),
  channel: z
    .enum(['whatsapp', 'sms', 'email', 'call_transcript', 'other'])
    .optional()
    .default('other'),
  saveToHistory: z.boolean().optional().default(true),
});

router.post('/analyze', requireAuth, analyzeRateLimiter, async (req, res, next) => {
  try {
    const parsed = analyzeRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: parsed.error.issues.map((i) => i.message).join(' '),
      });
    }

    const report = await analyzeSocialEngineeringMessage({
      messageText: parsed.data.messageText,
      channel: parsed.data.channel,
    });

    let savedAnalysisId = null;
    if (parsed.data.saveToHistory) {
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
        .collection('socialEngineeringAnalyses')
        .doc();

      await docRef.set({
        id: docRef.id,
        uid: req.user.uid,
        channel: report.channel,
        messagePreview: report.messagePreview,
        characterCount: report.characterCount,
        riskLevel: report.riskLevel,
        riskLabel: report.riskLabel,
        findings: report.findings,
        extractedUrls: report.extractedUrls,
        recommendedActions: report.recommendedActions,
        aiSummary: report.aiSummary,
        disclaimer: report.disclaimer,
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
      .collection('socialEngineeringAnalyses')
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
      .collection('socialEngineeringAnalyses')
      .doc(analysisId);

    const existing = await docRef.get();
    if (!existing.exists) {
      return res.status(404).json({
        error: 'NOT_FOUND',
        message: 'Analysis record was not found for this account.',
      });
    }

    await docRef.delete();
    return res.json({ deleted: true, analysisId });
  } catch (error) {
    return next(error);
  }
});

export default router;
