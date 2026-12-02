import fs from 'node:fs';
import { applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { env } from './env.js';

let adminState = {
  initialized: false,
  reason: 'Firebase Admin SDK has not been initialized yet.',
};

function isPlaceholderCredentialPath(credPath) {
  return !credPath || credPath.includes('path/outside/project');
}

export function initFirebaseAdmin() {
  if (getApps().length > 0) {
    adminState = { initialized: true, reason: null };
    return adminState;
  }

  if (env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      const serviceAccount = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON);
      initializeApp({
        credential: cert(serviceAccount),
        projectId: env.FIREBASE_PROJECT_ID,
      });
      adminState = { initialized: true, reason: null };
      return adminState;
    } catch {
      adminState = {
        initialized: false,
        reason:
          'FIREBASE_SERVICE_ACCOUNT_JSON is set but could not be parsed as valid service account JSON.',
      };
      return adminState;
    }
  }

  const credPath = env.GOOGLE_APPLICATION_CREDENTIALS;

  if (isPlaceholderCredentialPath(credPath)) {
    adminState = {
      initialized: false,
      reason:
        'Firebase Admin credentials are not configured. Set GOOGLE_APPLICATION_CREDENTIALS (file path) or FIREBASE_SERVICE_ACCOUNT_JSON.',
    };
    return adminState;
  }

  if (!fs.existsSync(credPath)) {
    adminState = {
      initialized: false,
      reason:
        'The file referenced by GOOGLE_APPLICATION_CREDENTIALS was not found on disk. Verify the path in environment configuration.',
    };
    return adminState;
  }

  initializeApp({
    credential: applicationDefault(),
    projectId: env.FIREBASE_PROJECT_ID,
  });

  adminState = { initialized: true, reason: null };
  return adminState;
}

export function getFirebaseAdminState() {
  return adminState;
}

export function getAdminAuth() {
  if (!adminState.initialized) {
    return null;
  }
  return getAuth();
}

export function getAdminDb() {
  if (!adminState.initialized) {
    return null;
  }
  return getFirestore();
}
