// Estado global de sesion, hogares y hogar activo.
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getProfile, loginUser, registerUser } from '../api/authApi';
import { setAuthToken } from '../api/client';
import { createHogar, getHogares } from '../api/hogaresApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('hogar_token'));
  const [user, setUser] = useState(null);
  const [hogares, setHogares] = useState([]);
  const [selectedHogarId, setSelectedHogarId] = useState(() => localStorage.getItem('hogar_activo') || '');
  const [loading, setLoading] = useState(Boolean(token));

  async function refreshHogares(nextSelectedId) {
    const data = await getHogares();
    setHogares(data);

    const validSelected = data.some((hogar) => String(hogar.id) === String(nextSelectedId || selectedHogarId));
    const nextId = validSelected ? nextSelectedId || selectedHogarId : data[0]?.id || '';
    setSelectedHogarId(nextId ? String(nextId) : '');
    if (nextId) localStorage.setItem('hogar_activo', String(nextId));
    return data;
  }

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      if (!token) {
        setLoading(false);
        return;
      }

      setAuthToken(token);
      try {
        const profile = await getProfile();
        if (!active) return;
        setUser(profile);
        await refreshHogares();
      } catch {
        if (!active) return;
        logout();
      } finally {
        if (active) setLoading(false);
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, [token]);

  async function finishAuth(data) {
    localStorage.setItem('hogar_token', data.token);
    setAuthToken(data.token);
    setToken(data.token);
    setUser(data.user);
    await refreshHogares();
  }

  async function login(credentials) {
    const data = await loginUser(credentials);
    await finishAuth(data);
  }

  async function register(payload) {
    const data = await registerUser(payload);
    await finishAuth(data);
  }

  function logout() {
    localStorage.removeItem('hogar_token');
    localStorage.removeItem('hogar_activo');
    setAuthToken(null);
    setToken('');
    setUser(null);
    setHogares([]);
    setSelectedHogarId('');
  }

  function selectHogar(id) {
    setSelectedHogarId(String(id));
    localStorage.setItem('hogar_activo', String(id));
  }

  async function addHogar(payload) {
    const hogar = await createHogar(payload);
    await refreshHogares(hogar.id);
    return hogar;
  }

  const selectedHogar = useMemo(
    () => hogares.find((hogar) => String(hogar.id) === String(selectedHogarId)) || null,
    [hogares, selectedHogarId]
  );

  const value = {
    addHogar,
    hogares,
    loading,
    login,
    logout,
    register,
    refreshHogares,
    selectHogar,
    selectedHogar,
    selectedHogarId,
    token,
    user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
