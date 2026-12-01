import { createContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { authService, getUserRole } from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { uid, email, name, role }
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        let role = null;
        try {
          role = await getUserRole(fbUser);
        } catch (e) {
          console.error('Role fetch failed', e);
        }
        setUser({
          uid: fbUser.uid,
          email: fbUser.email,
          name: fbUser.displayName || fbUser.email,
          role,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    const { user: fbUser, role } = await authService.login(email, password);
    return { fbUser, role };
  };

  const register = async (payload) => {
    return authService.register(payload);
  };

  const microsoftLogin = async () => {
    const { user: fbUser, role } = await authService.loginWithMicrosoft();
    return { fbUser, role };
  };

  const logout = () => authService.logout();

  return (
    <AuthContext.Provider value={{ user, loading, login, register, microsoftLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}