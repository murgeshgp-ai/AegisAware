import { getAdminAuth, getFirebaseAdminState } from '../config/firebaseAdmin.js';

export async function requireAuth(req, res, next) {
  const adminState = getFirebaseAdminState();
  const adminAuth = getAdminAuth();

  if (!adminState.initialized || !adminAuth) {
    return res.status(503).json({
      error: 'SERVICE_UNAVAILABLE',
      message: 'Authentication verification service is not configured on the server.',
    });
  }

  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Missing or malformed Bearer authorization header.',
    });
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Authorization token is empty.',
    });
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    req.user = {
      uid: decoded.uid,
      email: decoded.email || null,
      emailVerified: Boolean(decoded.email_verified),
      name: decoded.name || null,
    };
    return next();
  } catch (error) {
    const isExpired = error?.code === 'auth/id-token-expired';
    return res.status(401).json({
      error: isExpired ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN',
      message: isExpired
        ? 'Your session token has expired. Please sign in again.'
        : 'Unable to verify Firebase ID token.',
    });
  }
}
