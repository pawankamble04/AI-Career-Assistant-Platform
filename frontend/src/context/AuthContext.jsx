import { createContext, useContext, useEffect, useRef, useState } from "react";
import { AUTH_UNAUTHORIZED_EVENT, authApi } from "../services/api.js";
import { clearSession, readSession, saveSession } from "../utils/storage.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const initialSessionRef = useRef(null);

  if (!initialSessionRef.current) {
    initialSessionRef.current = readSession();
  }

  const initialSession = initialSessionRef.current;
  const shouldValidateStoredSessionRef = useRef(Boolean(initialSession.token));
  const [token, setToken] = useState(initialSession.token);
  const [user, setUser] = useState(initialSession.user);
  const [authLoading, setAuthLoading] = useState(Boolean(initialSession.token));

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const handleUnauthorized = () => {
      clearSession();
      setToken("");
      setUser(null);
      setAuthLoading(false);
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);

    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, []);

  useEffect(() => {
    if (!token) {
      setAuthLoading(false);
      return undefined;
    }

    const needsStoredSessionValidation = shouldValidateStoredSessionRef.current;
    const needsUserHydration = !user?.role;

    if (!needsStoredSessionValidation && !needsUserHydration) {
      saveSession({ token, user });
      setAuthLoading(false);
      return undefined;
    }

    let ignore = false;

    shouldValidateStoredSessionRef.current = false;
    setAuthLoading(true);
    authApi
      .me(token)
      .then((payload) => {
        if (ignore) {
          return;
        }

        setUser(payload.user);
        saveSession({ token, user: payload.user });
      })
      .catch(() => {
        if (ignore) {
          return;
        }

        clearSession();
        setToken("");
        setUser(null);
      })
      .finally(() => {
        if (!ignore) {
          setAuthLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [token, user]);

  const login = async (credentials) => {
    const payload = await authApi.login(credentials);
    setToken(payload.token);
    setUser(payload.user);
    saveSession(payload);
    return payload;
  };

  const register = async (formData, options = {}) => {
    const payload = await authApi.register(formData);

    if (options.autoLogin) {
      setToken(payload.token);
      setUser(payload.user);
      saveSession(payload);
    }

    return payload;
  };

  const logout = () => {
    shouldValidateStoredSessionRef.current = false;
    clearSession();
    setToken("");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token),
        authLoading,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
