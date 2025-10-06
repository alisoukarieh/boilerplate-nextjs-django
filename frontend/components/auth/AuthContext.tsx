'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import {
  fetchCurrentUser,
  loginWithGoogle,
  refreshAccessToken,
  type AuthUser,
  type LoginResponse,
} from '@/lib/auth/client';

interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  login: (credential: string) => Promise<LoginResponse>;
  logout: () => void;
  refresh: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const ACCESS_TOKEN_STORAGE_KEY = 'timeview_access_token';
const REFRESH_TOKEN_STORAGE_KEY = 'timeview_refresh_token';

function persistCookie(name: string, value: string | null, maxAgeSeconds?: number) {
  if (typeof document === 'undefined') {
    return;
  }

  if (value) {
    const encodedValue = encodeURIComponent(value);
    const maxAge = maxAgeSeconds ?? 60 * 60;
    document.cookie = `${name}=${encodedValue}; path=/; max-age=${maxAge}; samesite=lax`;
    return;
  }

  document.cookie = `${name}=; path=/; max-age=0; samesite=lax`;
}

function persistTokens(access: string, refresh: string) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, access);
  window.localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refresh);
}

function removeTokens() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
}

export function AuthProvider({ children }: PropsWithChildren<unknown>) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const clearAuthState = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    setLoading(false);
    removeTokens();
    persistCookie('accessToken', null);
    persistCookie('refreshToken', null);
  }, []);

  const applyTokens = useCallback((access: string, refresh: string) => {
    setAccessToken(access);
    setRefreshToken(refresh);
    persistTokens(access, refresh);
    persistCookie('accessToken', access, 60 * 60);
    persistCookie('refreshToken', refresh, 60 * 60 * 24 * 7);
  }, []);

  const fetchUserProfile = useCallback(async (token: string) => {
    const profile = await fetchCurrentUser(token);
    setUser(profile);
    return profile;
  }, []);

  const refreshWithToken = useCallback(
    async (token: string) => {
      try {
        const { access } = await refreshAccessToken(token);
        applyTokens(access, token);
        return access;
      } catch {
        clearAuthState();
        return null;
      }
    },
    [applyTokens, clearAuthState],
  );

  const initialize = useCallback(async () => {
    if (typeof window === 'undefined') {
      return;
    }

    const storedAccess = window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
    const storedRefresh = window.localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);

    if (!storedAccess || !storedRefresh) {
      clearAuthState();
      setLoading(false);
      return;
    }

    applyTokens(storedAccess, storedRefresh);

    const loadProfile = async (token: string) => {
      try {
        await fetchUserProfile(token);
        return true;
      } catch {
        return false;
      }
    };

    let hasProfile = await loadProfile(storedAccess);
    if (!hasProfile) {
      const refreshedAccess = await refreshWithToken(storedRefresh);
      if (refreshedAccess) {
        hasProfile = await loadProfile(refreshedAccess);
      }
    }

    if (!hasProfile) {
      clearAuthState();
    }

    setLoading(false);
  }, [
    applyTokens,
    clearAuthState,
    fetchUserProfile,
    refreshWithToken,
  ]);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  const login = useCallback(
    async (credential: string) => {
      setLoading(true);
      try {
        const response = await loginWithGoogle(credential);
        applyTokens(response.access, response.refresh);
        setUser(response.user);
        return response;
      } catch (error) {
        clearAuthState();
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [applyTokens, clearAuthState],
  );

  const logout = useCallback(() => {
    clearAuthState();
  }, [clearAuthState]);

  const refresh = useCallback(async () => {
    if (!refreshToken) {
      return null;
    }

    const newAccess = await refreshWithToken(refreshToken);
    if (!newAccess) {
      return null;
    }

    if (!user) {
      try {
        await fetchUserProfile(newAccess);
      } catch {
        clearAuthState();
        return null;
      }
    }

    return newAccess;
  }, [refreshToken, refreshWithToken, user, fetchUserProfile, clearAuthState]);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      refreshToken,
      loading,
      login,
      logout,
      refresh,
    }),
    [user, accessToken, refreshToken, loading, login, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }

  return context;
}
