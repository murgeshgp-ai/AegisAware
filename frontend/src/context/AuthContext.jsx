import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { firebaseAuth, isFirebaseConfigured } from '../config/firebase';
import { AuthContext } from './useAuth';

function formatAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email address or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Wait a moment before trying again.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Firebase Authentication.';
    default:
      return error?.message || 'Authentication request failed.';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured || !firebaseAuth) {
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  async function signUp(email, password, displayName) {
    if (!firebaseAuth) {
      throw new Error('Firebase Web SDK is not configured.');
    }

    try {
      const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
      if (displayName?.trim()) {
        await updateProfile(credential.user, { displayName: displayName.trim() });
      }
      return credential.user;
    } catch (error) {
      throw new Error(formatAuthError(error));
    }
  }

  async function signIn(email, password) {
    if (!firebaseAuth) {
      throw new Error('Firebase Web SDK is not configured.');
    }

    try {
      const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
      return credential.user;
    } catch (error) {
      throw new Error(formatAuthError(error));
    }
  }

  async function logout() {
    if (!firebaseAuth) {
      return;
    }
    await signOut(firebaseAuth);
  }

  const getIdToken = useCallback(async (forceRefresh = false) => {
    if (!firebaseAuth?.currentUser) {
      return null;
    }
    return firebaseAuth.currentUser.getIdToken(forceRefresh);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isConfigured: isFirebaseConfigured,
        signUp,
        signIn,
        logout,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
