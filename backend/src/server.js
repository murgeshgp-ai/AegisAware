import app from './app.js';
import { env } from './config/env.js';
import { initFirebaseAdmin } from './config/firebaseAdmin.js';

const adminState = initFirebaseAdmin();

if (!adminState.initialized) {
  console.warn(`[AegisAware Backend] Warning: ${adminState.reason}`);
} else {
  console.log('[AegisAware Backend] Firebase Admin SDK initialized.');
}

app.listen(env.PORT, () => {
  console.log(`[AegisAware Backend] Listening on http://localhost:${env.PORT}`);
});
