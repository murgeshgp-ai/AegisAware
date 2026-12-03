import { Router } from 'express';
import { getFirebaseAdminState } from '../config/firebaseAdmin.js';
import { isGeminiConfigured } from '../config/geminiClient.js';

const router = Router();

router.get('/health', (req, res) => {
  const adminState = getFirebaseAdminState();
  res.json({
    status: 'ok',
    service: 'aegisaware-backend',
    phase: 5,
    firebaseAdminConfigured: adminState.initialized,
    geminiConfigured: isGeminiConfigured(),
  });
});

export default router;
