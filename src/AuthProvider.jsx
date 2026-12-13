import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getUser,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
} from "./api";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await getUser();
      const nextUser = data?.user || data || null;
      setUser(nextUser);
      return nextUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Login and register both return the user and set the session cookie.
  const applySession = useCallback(
    async (data) => {
      const nextUser = data?.user || (await refreshUser());
      setUser(nextUser || null);
      return nextUser;
    },
    [refreshUser]
  );

  const signIn = useCallback(
    async (email, password) => applySession(await loginRequest(email, password)),
    [applySession]
  );

  const signUp = useCallback(
    async (account) => applySession(await registerRequest(account)),
    [applySession]
  );

  const signOut = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      try {
        localStorage.removeItem("alignUserName");
        localStorage.removeItem("alignPartnerName");
      } catch {
        // Storage unavailable; nothing to clear.
      }
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      refreshUser,
      signIn,
      signUp,
      signOut,
    }),
    [isLoading, refreshUser, signIn, signOut, signUp, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
