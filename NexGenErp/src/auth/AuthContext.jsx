import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { isFirebaseConfigured } from '../firebaseConfig.js';

const AuthContext = createContext(null);
const validRoles = new Set(['student', 'teacher', 'admin']);

function requireFirebase() {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured. Add the required VITE_FIREBASE_* values.');
  }
}

async function loadFirebase() {
  requireFirebase();
  const [firebase, authSdk, firestoreSdk] = await Promise.all([
    import('../firebase.js'),
    import('firebase/auth'),
    import('firebase/firestore'),
  ]);
  return { ...firebase, authSdk, firestoreSdk };
}

async function getProfile(firebaseUser, db, firestoreSdk) {
  const profileSnapshot = await firestoreSdk.getDoc(
    firestoreSdk.doc(db, 'users', firebaseUser.uid),
  );
  if (!profileSnapshot.exists()) {
    return { uid: firebaseUser.uid, email: firebaseUser.email, role: null };
  }

  const profile = profileSnapshot.data();
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    name: profile.displayName || firebaseUser.displayName || firebaseUser.email,
    studentId: profile.studentId || '',
    role: validRoles.has(profile.role) ? profile.role : null,
  };
}

async function signInWithProfile(credential, firebase) {
  const profile = await getProfile(credential.user, firebase.db, firebase.firestoreSdk);
  if (!profile.role) {
    await firebase.authSdk.signOut(firebase.auth);
    throw new Error('This account has no assigned portal. Contact an administrator.');
  }
  return { user: profile, role: profile.role };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    let unsubscribe;

    loadFirebase().then((firebase) => {
      if (!active) return;
      unsubscribe = firebase.authSdk.onAuthStateChanged(firebase.auth, async (firebaseUser) => {
        setLoading(true);
        if (!firebaseUser) {
          setUser(null);
          setAuthError('');
          setLoading(false);
          return;
        }

        try {
          setUser(await getProfile(firebaseUser, firebase.db, firebase.firestoreSdk));
          setAuthError('');
        } catch {
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName || firebaseUser.email,
            role: null,
          });
          setAuthError('Could not load your profile. Check your connection and try again.');
        } finally {
          setLoading(false);
        }
      }, (error) => {
        setAuthError(error.message);
        setLoading(false);
      });
    }).catch((error) => {
      if (!active) return;
      setAuthError(error.message);
      setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    authError,
    login: async (email, password) => {
      const firebase = await loadFirebase();
      const credential = await firebase.authSdk.signInWithEmailAndPassword(
        firebase.auth,
        email,
        password,
      );
      return signInWithProfile(credential, firebase);
    },
    googleLogin: async () => {
      const firebase = await loadFirebase();
      const credential = await firebase.authSdk.signInWithPopup(
        firebase.auth,
        firebase.googleProvider,
      );
      return signInWithProfile(credential, firebase);
    },
    registerStudent: async ({ name, email, password, studentId, phone }) => {
      const firebase = await loadFirebase();
      const credential = await firebase.authSdk.createUserWithEmailAndPassword(
        firebase.auth,
        email,
        password,
      );
      try {
        await firebase.authSdk.updateProfile(credential.user, { displayName: name });
        await firebase.firestoreSdk.setDoc(
          firebase.firestoreSdk.doc(firebase.db, 'users', credential.user.uid),
          {
            email: credential.user.email,
            displayName: name,
            studentId,
            phone,
            role: 'student',
            createdAt: firebase.firestoreSdk.serverTimestamp(),
          },
        );
      } catch (error) {
        await firebase.authSdk.deleteUser(credential.user);
        throw error;
      }

      return {
        user: {
          uid: credential.user.uid,
          email: credential.user.email,
          name,
          studentId,
          role: 'student',
        },
        role: 'student',
      };
    },
    resetPassword: async (email) => {
      const firebase = await loadFirebase();
      await firebase.authSdk.sendPasswordResetEmail(firebase.auth, email);
    },
    logout: async () => {
      const firebase = await loadFirebase();
      await firebase.authSdk.signOut(firebase.auth);
    },
  }), [authError, loading, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
