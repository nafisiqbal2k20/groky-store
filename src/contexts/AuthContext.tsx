import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { checkIsAdmin } from '../services/authService';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminChecking: boolean;
  refreshAdminStatus: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  authReady: false,
  isAdmin: false,
  adminChecking: true,
  refreshAdminStatus: async () => false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(true);

  const verifyUser = useCallback(async (currentUser: User | null): Promise<boolean> => {
    setAdminChecking(true);
    try {
      const adminOk = await checkIsAdmin(currentUser);
      setIsAdmin(adminOk);
      return adminOk;
    } finally {
      setAdminChecking(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      await verifyUser(nextUser);
    });
    return unsubscribe;
  }, [verifyUser]);

  const refreshAdminStatus = useCallback(async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
    }
    return verifyUser(auth.currentUser);
  }, [verifyUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        adminChecking,
        refreshAdminStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
