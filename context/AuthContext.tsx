import React, { createContext, useContext, useEffect, useState } from 'react';
import { clearAuthSession, getAuthSession, saveAuthSession } from '../services/offlineStorage';
import { triggerHaptic } from '../services/nativeFeatures';
import { Usuario } from '../types';

interface AuthContextData {
  user: Usuario | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; message?: string }>;
  loginWithBiometrics: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const stored = await getAuthSession();
      if (stored) {
        setUser(stored);
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, pass: string) => {
    // Compatível com credenciais do site
    if (email === 'admin@barberpro.com.br' && pass === 'admin123') {
      const adminUser: Usuario = {
        id_usuario: 1,
        nome: 'Administrador',
        email: 'admin@barberpro.com.br',
        nivel: 'Admin',
        id_barbeiro: null,
      };
      await saveAuthSession(adminUser);
      setUser(adminUser);
      await triggerHaptic('success');
      return { success: true };
    }

    if (email === 'carlos@barberpro.com.br' && pass === '123456') {
      const barberUser: Usuario = {
        id_usuario: 2,
        nome: 'Carlos Mendes',
        email: 'carlos@barberpro.com.br',
        nivel: 'Barbeiro',
        id_barbeiro: 1,
      };
      await saveAuthSession(barberUser);
      setUser(barberUser);
      await triggerHaptic('success');
      return { success: true };
    }

    await triggerHaptic('error');
    return { success: false, message: 'E-mail ou senha incorretos.' };
  };

  const loginWithBiometrics = async (): Promise<boolean> => {
    // Ao validar biometria, loga o último usuário ativo ou o admin padrão
    const adminUser: Usuario = {
      id_usuario: 1,
      nome: 'Administrador',
      email: 'admin@barberpro.com.br',
      nivel: 'Admin',
      id_barbeiro: null,
    };
    await saveAuthSession(adminUser);
    setUser(adminUser);
    await triggerHaptic('success');
    return true;
  };

  const logout = async () => {
    await clearAuthSession();
    setUser(null);
    await triggerHaptic('light');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, loginWithBiometrics, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
