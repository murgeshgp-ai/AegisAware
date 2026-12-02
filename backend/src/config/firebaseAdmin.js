import fs from 'node:fs';
import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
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

  const credPath = env.GOOGLE_APPLICATION_CREDENTIALS;

  if (isPlaceholderCredentialPath(credPath)) {
    adminState = {
      initialized: false,
      reason:
        'GOOGLE_APPLICATION_CREDENTIALS is not configured in backend/.env. Set it to the absolute path of your service account JSON outside the repository.',
    };
    return adminState;
  }

  if (!fs.existsSync(credPath)) {
    adminState = {
      initialized: false,
      reason:
        'The file referenced by GOOGLE_APPLICATION_CREDENTIALS was not found on disk. Verify the path in backend/.env.',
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
