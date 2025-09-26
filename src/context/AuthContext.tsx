import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ApiService, toApiError, AUTH_LOGOUT_EVENT } from '../services/api';
import { LOCAL_STORAGE_KEYS, ROUTES } from '../utils/constants';
import type { AuthContextType, AuthSuccessPayload, User } from '../types';

interface AuthProviderProps {
  children: ReactNode;
}

const readStoredUser = (): User | null => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.USER_DATA);
    if (!raw) {
      return null;
    }

    return JSON.parse(raw) as User;
  } catch (error) {
    console.warn('Failed to parse stored user data', error);
    return null;
  }
};

const readStoredToken = (): string | null => {
  try {
    return localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN);
  } catch (error) {
    console.warn('Failed to access stored auth token', error);
    return null;
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(() => readStoredUser());
  const [token, setToken] = useState<string | null>(() => {
    const storedToken = readStoredToken();
    ApiService.setAuthToken(storedToken);
    return storedToken;
  });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    ApiService.setAuthToken(token);
  }, [token]);

  const persistUser = useCallback((nextUser: User | null) => {
    setUser(nextUser);

    if (nextUser) {
      localStorage.setItem(LOCAL_STORAGE_KEYS.USER_DATA, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEYS.USER_DATA);
    }
  }, []);

  const persistToken = useCallback((nextToken: string | null) => {
    setToken(nextToken);
    ApiService.setAuthToken(nextToken);

    if (nextToken) {
      localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, nextToken);
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN);
    }
  }, []);

  const clearAuthState = useCallback(() => {
    persistToken(null);
    persistUser(null);
  }, [persistToken, persistUser]);

  const redirectToLogin = useCallback(() => {
    if (window.location.pathname !== ROUTES.LOGIN) {
      window.location.replace(ROUTES.LOGIN);
    }
  }, []);

  const bootstrapSession = useCallback(async () => {
    if (!token) {
      persistUser(null);
      setLoading(false);
      return;
    }

    try {
      const currentUser = await ApiService.getCurrentUser();
      persistUser(currentUser);
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.status === 401) {
        clearAuthState();
        redirectToLogin();
      } else {
        console.error('Failed to bootstrap auth session', apiError);
      }
    } finally {
      setLoading(false);
    }
  }, [clearAuthState, persistUser, redirectToLogin, token]);

  useEffect(() => {
    bootstrapSession();
  }, [bootstrapSession]);

  useEffect(() => {
    const handleForcedLogout = () => {
      clearAuthState();
      redirectToLogin();
    };

    window.addEventListener(AUTH_LOGOUT_EVENT, handleForcedLogout);
    return () => {
      window.removeEventListener(AUTH_LOGOUT_EVENT, handleForcedLogout);
    };
  }, [clearAuthState, redirectToLogin]);

  const handleLoginSuccess = useCallback((payload: AuthSuccessPayload) => {
    persistToken(payload.token);
    persistUser(payload.user);
  }, [persistToken, persistUser]);

  const login = useCallback<AuthContextType['login']>(async (email, password) => {
    setLoading(true);

    try {
      const authPayload = await ApiService.login({ email, password });
      handleLoginSuccess(authPayload);
      return true;
    } catch (error) {
      const apiError = toApiError(error);
      throw apiError;
    } finally {
      setLoading(false);
    }
  }, [handleLoginSuccess]);

  const logout = useCallback<AuthContextType['logout']>(async () => {
    setLoading(true);

    try {
      await ApiService.logout();
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.status && apiError.status >= 500) {
        setLoading(false);
        throw apiError;
      }
    } finally {
      clearAuthState();
      setLoading(false);
      redirectToLogin();
    }
  }, [clearAuthState, redirectToLogin]);

  const contextValue = useMemo<AuthContextType>(() => ({
    user,
    token,
    login,
    logout,
    loading,
    isAuthenticated: Boolean(token),
  }), [user, token, login, logout, loading]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export { AuthContext };
