import { Router } from 'express';
import { FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';
import { getAdminDb } from '../config/firebaseAdmin.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

const ALLOWED_ROLES = ['student', 'researcher', 'educator', 'community_member'];

const profileUpdateSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, 'Display name is required.')
    .max(80, 'Display name must be 80 characters or fewer.'),
  organization: z
    .string()
    .trim()
    .max(120, 'Organization must be 120 characters or fewer.')
    .optional()
    .default(''),
  role: z.enum(ALLOWED_ROLES, {
    errorMap: () => ({ message: 'Select a valid academic community role.' }),
  }),
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const db = getAdminDb();
    if (!db) {
      return res.status(503).json({
        error: 'SERVICE_UNAVAILABLE',
        message: 'Firestore service is not configured on the server.',
      });
    }

    const userRef = db.collection('users').doc(req.user.uid);
    const snapshot = await userRef.get();

    return res.json({
      user: req.user,
      profile: snapshot.exists ? snapshot.data() : null,
    });
  } catch (error) {
    return next(error);
  }
});

router.put('/profile', requireAuth, async (req, res, next) => {
  try {
    const parsed = profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: parsed.error.issues.map((i) => i.message).join(' '),
      });
    }

    const db = getAdminDb();
    if (!db) {
      return res.status(503).json({
        error: 'SERVICE_UNAVAILABLE',
        message: 'Firestore service is not configured on the server.',
      });
    }

    const userRef = db.collection('users').doc(req.user.uid);
    const existing = await userRef.get();

    const payload = {
      uid: req.user.uid,
      email: req.user.email || '',
      displayName: parsed.data.displayName,
      organization: parsed.data.organization,
      role: parsed.data.role,
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (!existing.exists) {
      payload.createdAt = FieldValue.serverTimestamp();
    }

    await userRef.set(payload, { merge: true });
    const updated = await userRef.get();

    return res.json({
      message: 'Profile saved successfully.',
      profile: updated.data(),
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
