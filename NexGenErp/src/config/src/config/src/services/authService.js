import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  getIdTokenResult,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth, microsoftProvider } from '../firebase';
import api from './api';

export async function getUserRole(user) {
  const tokenResult = await getIdTokenResult(user, true);
  return tokenResult.claims.role || null;
}

export const authService = {
  // Email/Password Login
  async login(email, password) {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    const role = await getUserRole(user);
    return { user, role };
  },

 
  async register({ name, email, password, role, extra = {} }) {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(user, { displayName: name });

    // Backend-এ role assign করার জন্য (custom claims set করার জন্য)
    const idToken = await user.getIdToken();
    await api.post(
      '/auth/assign-role',
      { role, ...extra },
      { headers: { Authorization: `Bearer ${idToken}` } }
    );

    // Force refresh token যাতে claims আসে
    await user.getIdToken(true);
    const assignedRole = await getUserRole(user);
    return { user, role: assignedRole };
  },

  // Microsoft Login
  async loginWithMicrosoft() {
    const { user } = await signInWithPopup(auth, microsoftProvider);
    const role = await getUserRole(user);
    return { user, role };
  },

  logout() {
    return signOut(auth);
  },

  resetPassword(email) {
    return sendPasswordResetEmail(auth, email);
  },
};